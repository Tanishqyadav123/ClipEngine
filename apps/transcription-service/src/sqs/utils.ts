import { DeleteMessageCommand, SendMessageCommand } from "@aws-sdk/client-sqs";
import {
  TranscriptMessageInputPayload,
  DeleteMessageSqsPayload,
} from "../types/kafka.worker.types.js";
import { sqsClient } from "./config.js";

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
  messageBody: TranscriptMessageInputPayload;
  queueUrl: string;
}) => {
  const sendMsgCmd = new SendMessageCommand({
    MessageBody: JSON.stringify(messageBody),
    QueueUrl: queueUrl,
  });

  await sqsClient.send(sendMsgCmd);
};
