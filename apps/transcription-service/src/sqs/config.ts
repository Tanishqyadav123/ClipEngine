import { SQSClient } from "@aws-sdk/client-sqs";
import { AWS_ACCESS_KEY, AWS_REGION, AWS_SECRET_KEY } from "../config.js";

export const sqsClient = new SQSClient({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY,
    secretAccessKey: AWS_SECRET_KEY,
  },
});
