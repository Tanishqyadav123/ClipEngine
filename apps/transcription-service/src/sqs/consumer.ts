import { ReceiveMessageCommand } from "@aws-sdk/client-sqs";
import { AWS_SQS_TRANSCRIPT_URL } from "../config.js";
import { sqsClient } from "./config.js";
import { extractTrancriptFromAudioFile } from "../helpers/extractTranscript.js";
import { TranscriptMessageInputPayload } from "../types/kafka.worker.types.js";
import path from "node:path";
import { deleteMessageSQS } from "./utils.js";

async function transcriptSQSConsumer() {
  console.log("SQS Consumer for Transcripting is running !!!");
  while (true) {
    try {
      const receiveMsgCmd = new ReceiveMessageCommand({
        QueueUrl: AWS_SQS_TRANSCRIPT_URL,
        MaxNumberOfMessages: 1,
        VisibilityTimeout: 1800,
        WaitTimeSeconds: 10,
      });

      // Send to SQS client :-
      const sqsMessage = await sqsClient.send(receiveMsgCmd);

      if (sqsMessage && sqsMessage.Messages?.length) {
        for (const message of sqsMessage.Messages) {
          // process each message :-
          if (message && message.Body) {
            // Have some payload in it :-
            const parsedValue: TranscriptMessageInputPayload = JSON.parse(
              message.Body.toString(),
            );

            console.log("Parsed Transcript Value ", parsedValue);
            // call the function for extracting the transcript :-

            // File Path to Drop file into from s3 :-
            const folderPath = path.join(
              path.resolve(),
              "src",
              "audioFile",
              parsedValue.audioId + "." + parsedValue.s3Key.split(".")[1],
            );

            console.log("Folder Path is ", folderPath);

            await extractTrancriptFromAudioFile({
              payload: parsedValue,
              folderPath,
            });

            console.log("about to delete the SQS Message")
            // Delete the message from SQS :-
            await deleteMessageSQS({
              queueUrl: AWS_SQS_TRANSCRIPT_URL,
              receiptHandler: message.ReceiptHandle!,
            });
          }
        }
      }
    } catch (error) {
      console.log("Error in the Transcript SQS consumer ", error);
    }
  }
}

transcriptSQSConsumer();
