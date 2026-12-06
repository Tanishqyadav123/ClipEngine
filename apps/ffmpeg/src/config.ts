import "dotenv/config";

export const AWS_SQS_REGION = process.env.AWS_SQS_REGION!;

export const AWS_S3_ACCESS_KEY = process.env.AWS_S3_ACCESS_KEY!;
export const AWS_S3_SECRET_KEY = process.env.AWS_S3_SECRET_KEY!;
export const AWS_SQS_AUDIO_EXT_QUEUE = process.env.AWS_SQS_AUDIO_EXT_QUEUE!;
export const AWS_SQS_AUDIO_EXT_URL = process.env.AWS_SQS_AUDIO_EXT_URL!;
