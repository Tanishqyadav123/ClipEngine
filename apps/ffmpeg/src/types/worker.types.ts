export interface ConvertToAudioFileInput {
  s3key: string;
  videoId: string;
  localVideoPath: string;
  localAudioPath: string;
}

export interface ConvertToAudioFileSQSInput extends ConvertToAudioFileInput {
  receiptHandler: string;
}

export interface SaveAudioFileInterface {
  s3Key: string;
  mimetype: string;
  videoId: string;
  size?: number;
}

export interface VideoUploadedPayloadInterface {
  videoId: string;
  s3Key: string;
  userId: string;
  mimeType: string;
}

export interface SqsPayload {
  queueUrl: string;
}

export interface DeleteMessageSqsPayload extends SqsPayload {
  receiptHandler: string;
}

export interface SendMessageSqsPayload extends SqsPayload {
   
}