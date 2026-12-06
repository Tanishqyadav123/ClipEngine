import {
  ReceiveMessageCommand,
} from "@aws-sdk/client-sqs";
import { sqsClient } from "./client.js";
import { ConvertToAudioFileSQSInput } from "../types/worker.types.js";
import { convertVideoToAudioFile } from "../helpers/convertToAudioFile.js";
import { updateVideoFileStatus } from "../repo/file.repo.js";
import { UploadStatusEnum } from "@repo/validation";
import { AWS_SQS_AUDIO_EXT_URL } from "../config.js";

const QUEUE_URL = AWS_SQS_AUDIO_EXT_URL;

async function pollMessage() {
  console.log("SQS Polling Started!!!");
  while (true) {
    try {
      const receiveMsgCmd = new ReceiveMessageCommand({
        QueueUrl: QUEUE_URL,
        MaxNumberOfMessages: 1,
        WaitTimeSeconds: 20,
      });

      const { Messages: messages } = await sqsClient.send(receiveMsgCmd);

      if (!messages || messages.length === 0) {
        continue;
      }

      for (const message of messages) {
        if (!message.Body || !message.ReceiptHandle) continue;

        const messagePayload: ConvertToAudioFileSQSInput = {
          ...JSON.parse(message.Body),
          receiptHandler: message.ReceiptHandle,
        };

        await updateVideoFileStatus({
          videoId: messagePayload.videoId,
          status: UploadStatusEnum.processing,
        });
        await convertVideoToAudioFile(messagePayload);


        // Publish an Kafka event on Topic (AUDIO_EXTRACTED) for transcription service :-
        // Pending...
      }
    } catch (error) {
      console.error("[SQS Consumer] Error in poll/process loop:", error);
      // Brief pause on unexpected errors so a broken config/network doesn't tight-spin
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

pollMessage();
