export interface TranscriptMessageInputPayload {
  mimetype: string;
  videoId: string;
  audioId: string;
  s3Key: string;
  size?: number;
}

export interface SqsPayload {
  queueUrl: string;
}

export interface DeleteMessageSqsPayload extends SqsPayload {
  receiptHandler: string;
}
