import { SQSClient } from "@aws-sdk/client-sqs";
import {
  AWS_S3_ACCESS_KEY,
  AWS_S3_SECRET_KEY,
  AWS_SQS_REGION,
} from "../config.js";

export const sqsClient = new SQSClient({
  region: AWS_SQS_REGION,
  credentials: {
    accessKeyId: AWS_S3_ACCESS_KEY,
    secretAccessKey: AWS_S3_SECRET_KEY,
  },
});
