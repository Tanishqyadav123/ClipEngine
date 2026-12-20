import { TranscriptMessageInputPayload } from "../types/kafka.worker.types.js";
import { getFileObjectFromS3 } from "@repo/aws";
import { createReadStream, createWriteStream } from "fs";
import { pipeline } from "stream/promises";
import FormData from "form-data";
import axios from "axios";
import "dotenv/config";
import fs from "fs/promises";
import { storeTranscriptInDB } from "../repo/transcript.repo.js";
export const extractTrancriptFromAudioFile = async ({
  folderPath,
  payload,
}: {
  payload: TranscriptMessageInputPayload;
  folderPath: string;
}) => {
  // We have a switch in env that tells the current code is running in which NODE_ENV :-
  if (
    (process.env.NODE_ENV === "production" ||
      process.env.NODE_ENV === "prod") &&
    process.env.OPENAI_API_KEY
  ) {
  } else {
    // Run on local whisper openai docker container :-
    console.log("In Local ", process.env.LOCAL_ENDPOINT);

    const streamResponse = await getFileObjectFromS3(payload.s3Key);

    if (!streamResponse) {
      throw new Error(
        "Got undefined file stream for transcript extraction from s3",
      );
    }

    const writeStream = createWriteStream(folderPath);

    await pipeline(streamResponse as NodeJS.ReadableStream, writeStream);

    // Till here we got the file on the audiofile Folder :-

    // Call the Model to extract :-
    const transcriptJson = await callForLocalModel(folderPath);

    await storeTranscriptInDB({
      transcript: transcriptJson,
      videoId: payload.videoId,
    });

    console.log("Transcript also stored in db!!!");
  }
};

async function callForLocalModel(folderPath: string) {
  try {
    // It needs a formdata :- using Package form-data
    const formData = new FormData();

    formData.append("file", createReadStream(folderPath));
    formData.append("model", "base");
    formData.append("language", "en");
    formData.append("response_format", "verbose_json");
    formData.append("chunking_strategy", "auto");
    const response = await axios.post(
      `${process.env.LOCAL_ENDPOINT}`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
        },
        timeout: 0,
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      },
    );

    console.log(response.data, "Finally from the CallFromLocalModel");

    await fs.unlink(folderPath);

    return response.data;
  } catch (error) {
    console.log("Error while whisper model calling ", error);
  }
}
