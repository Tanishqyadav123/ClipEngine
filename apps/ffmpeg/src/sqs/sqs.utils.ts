import { DeleteMessageCommand, SendMessageCommand } from "@aws-sdk/client-sqs";
import {
  ConvertToAudioFileInput,
  DeleteMessageSqsPayload,
} from "../types/worker.types.js";
import { sqsClient } from "./client.js";

export const deleteMessageSQS = async ({
  queueUrl,
  receiptHandler,
}: DeleteMessageSqsPayload) => {
  const deleteMsgCmd = new DeleteMessageCommand({
    QueueUrl: queueUrl,
    ReceiptHandle: receiptHandler,
  });

  await sqsClient.send(deleteMsgCmd);
};

export const sendMessageSQS = async ({
  messageBody,
  queueUrl,
}: {
  messageBody: ConvertToAudioFileInput;
  queueUrl: string;
}) => {
  const sendMsgCmd = new SendMessageCommand({
    MessageBody: JSON.stringify(messageBody),
    QueueUrl: queueUrl,
  });

  await sqsClient.send(sendMsgCmd);
};
