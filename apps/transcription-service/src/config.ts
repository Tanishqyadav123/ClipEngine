import "dotenv/config";

export const AWS_ACCESS_KEY = process.env.AWS_S3_ACCESS_KEY!;
export const AWS_SECRET_KEY = process.env.AWS_S3_SECRET_KEY!;
export const AWS_REGION = process.env.AWS_SQS_REGION!;
export const AWS_SQS_TRANSCRIPT_QUEUE = process.env.AWS_SQS_TRANSCRIPT_QUEUE!;
export const AWS_SQS_TRANSCRIPT_URL = process.env.AWS_SQS_TRANSCRIPT_URL!;
