import { ConvertToAudioFileSQSInput } from "../types/worker.types.js";
import { getFileObjectFromS3, putFileToS3 } from "@repo/aws";
import { createWriteStream } from "fs";
import { spawn } from "child_process";
import { mkdir } from "fs/promises";
import path from "path";
import { pipeline } from "stream/promises";
import { checkIfFolderExist } from "./checkFolderExist.js";
import { unlinkFile } from "./deleteFile.js";
import { saveAudioFile } from "../repo/file.repo.js";
import { sendEventToAudioExtracted } from "../kafka/producer.js";
import { KafkaTopic } from "@repo/validation";
import { deleteMessageSQS } from "../sqs/sqs.utils.js";

export const convertVideoToAudioFile = async ({
  s3key,
  videoId,
  localVideoPath,
  localAudioPath,
  receiptHandler,
}: ConvertToAudioFileSQSInput) => {
  let videoFolder = path.join(localVideoPath, `${videoId}`);
  let audioFolder = path.join(localAudioPath, `${videoId}`);

  // File path for video or audio :-
  const videoFilePath = path.join(videoFolder, "video.mp4");
  const audioFilePath = path.join(audioFolder, "audio.mp3");

  try {
    console.log(
      { s3key, videoId, localAudioPath, localVideoPath },
      " sometihng ",
    );
    // Step - 1 :- Get the object from S3 :-
    const streamableFile = await getFileObjectFromS3(s3key);

    if (!streamableFile) {
      throw new Error("Got undefined file stream from s3");
    }

    // Step - 2 :- Pipeline the read video file stream into write stream into the localFile System :-

    checkIfFolderExist(audioFolder) === false &&
      (await mkdir(audioFolder, { recursive: true }));

    checkIfFolderExist(videoFolder) === false &&
      (await mkdir(videoFolder, { recursive: true }));

    console.log("Step - 2 Video folder Path", videoFolder);
    const writeStream = createWriteStream(videoFilePath);
    await pipeline(streamableFile as NodeJS.ReadableStream, writeStream);

    console.log("After Pipeline ", Date.now());
    console.log("Please check the file", videoFilePath);
    // I think streaming should work here  :-

    // Step - 3 :- Spawn the ffmpeg function whih required parameters :-

    const returnFilePath = await spawnConversion({
      audioFilePath,
      videoFilePath,
    });

    // Check the promise got resolved for not
    if (returnFilePath === audioFilePath) {
      console.log("Conversion completed successFully");
    }
    console.log(returnFilePath);

    const audioFileKey = `audio/${videoId}_audio.mp3`;
    // Step - 5 :- Push back the audio file to S3 :-
    const audioFileResponse = await putFileToS3({
      filePath: audioFilePath,
      key: audioFileKey,
    });

    // Step  5.5 :- Store the audio file details in the audioExtracted table :-

    const audioSavedResponse = await saveAudioFile({
      mimetype: "audio/mp3",
      s3Key: audioFileKey,
      videoId,
      size: audioFileResponse.Size,
    });
    // Step - 6 :- Publish the event for AUDIO_FILE_GENERATED file to Kafka :-
    console.log("Going to do Event sending");
    await sendEventToAudioExtracted({
      data: {
        mimetype: "audio/mp3",
        s3Key: audioFileKey,
        videoId,
        size: audioFileResponse.Size,
        audioId: audioSavedResponse.id,
      },
      key: audioSavedResponse.id,
      topic: KafkaTopic.AUDIO_EXTRACTED_EVENT,
    });

    console.log("Sent the event to Kafka Channel");

    // Step - 6.5 :- Delete Message from SQS :-

    await deleteMessageSQS({
      queueUrl: process.env.AWS_SQS_AUDIO_EXT_URL!,
      receiptHandler: receiptHandler,
    });
  } catch (error) {
    console.log(error);
    throw error;
  } finally {
    // Step - 7 :- Delete the video or audio files from local file system :-
    await unlinkFile(audioFilePath);
    await unlinkFile(videoFilePath);
  }
};

export const spawnConversion = async ({
  audioFilePath,
  videoFilePath,
}: {
  videoFilePath: string;
  audioFilePath: string;
}) => {
  console.log({ audioFilePath, videoFilePath }, " line 82");
  return new Promise((resolve, reject) => {
    let args = [
      "-i",
      videoFilePath,
      "-vn",
      "-c:a",
      "libmp3lame",
      "-q:a",
      "5",
      "-y",
      audioFilePath,
    ];

    const ffmpegAudioExt = spawn("ffmpeg", args, {
      stdio: ["ignore", "ignore", "pipe"],
    });

    let stderr = "";
    ffmpegAudioExt.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    ffmpegAudioExt.on("error", (err) => {
      reject(err);
    });

    ffmpegAudioExt.on("close", (code) => {
      if (code === 0) {
        resolve(audioFilePath);
      } else {
        reject(new Error(`FFmpeg exited with code ${code}\n${stderr}`));
      }
    });
  });
};
