import { kafkaClient } from "./kafka/client.js";
import { KafkaTopic } from "@repo/validation";
import { mkdir } from "fs/promises";
import path from "path";
import { checkIfFolderExist } from "./helpers/checkFolderExist.js";
import { sendMessageSQS } from "./sqs/sqs.utils.js";
import { AWS_SQS_AUDIO_EXT_URL } from "./config.js";
// Its a consumer which polls for message corresponding to the groupId :-

const consumer = kafkaClient.consumer({
  groupId: process.env.KAFKA_GROUP_ID || "ffmpeg-worker-group",
  sessionTimeout: 180_000,
  heartbeatInterval: 15_000,
});

const ffmPegConsumer = async () => {
  console.log("FFMpeg consumer is running");
  await consumer.connect();

  // Create the folder for storing the local file :-
  let videoFolderPath = path.join(path.resolve(), "src", "files", "video");
  let audioFolderPath = path.join(path.resolve(), "src", "files", "audio");

  checkIfFolderExist(videoFolderPath) === false &&
    (await mkdir(videoFolderPath, { recursive: true }));
  checkIfFolderExist(audioFolderPath) === false &&
    (await mkdir(audioFolderPath, { recursive: true }));

  try {
    consumer.subscribe({
      topics: [KafkaTopic.VIDEO_UPLOAD_EVENT],
    });

    consumer.run({
      eachMessage: async ({ topic, message, partition }) => {
        console.log(
          `Message Received in FFMPeg Worker from topic ${topic} : ${message.value} on partition ${partition}`,
        );

        if (topic === KafkaTopic.VIDEO_UPLOAD_EVENT) {
          if (message.value) {
            // Mark the video file status to Processing :-

            const obj = JSON.parse(message.value.toString());

            // Send Message to SQS :-

            await sendMessageSQS({
              messageBody: {
                localAudioPath: audioFolderPath,
                localVideoPath: videoFolderPath,
                s3key: obj.s3Key,
                videoId: obj.videoId,
              },
              queueUrl: AWS_SQS_AUDIO_EXT_URL,
            });

            // await convertVideoToAudioFile({
            //   s3key: obj.s3Key as string,
            //   videoId: obj.videoId as string,
            //   localAudioPath: audioFolderPath,
            //   localVideoPath: videoFolderPath,
            // });
          }
        }
      },
    });
  } catch (error) {
    throw new Error(`Error in FFMPeg Consumer ${error}`);
  }
};

ffmPegConsumer();
