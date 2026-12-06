import {
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { dbClient } from "@repo/db/client";
import { AWS_S3_BUCKET, client } from "./configuration.s3.js";
import { readFile } from "node:fs/promises";

export const initilizeUpload = async ({
  fileName,
  fileType,
  key,
}: {
  fileName: string;
  fileType: string;
  key: string;
}) => {
  const initilizedCmd = new CreateMultipartUploadCommand({
    Bucket: AWS_S3_BUCKET,
    Key: key,
  });

  const response = await client.send(initilizedCmd);

  console.log("Initialized Response ", response);
  return response;
};

export const generatePreSignedUrl = async (partData: {
  uploadId: string;
  key: string;
  partNumber: number;
}) => {
  const { uploadId, key, partNumber } = partData;

  const uploadPartCmd = new UploadPartCommand({
    Bucket: AWS_S3_BUCKET,
    Key: key,
    PartNumber: partNumber,
    UploadId: uploadId,
  });

  // Generating the pre-signed url for this upload part cmd :-
  const preSignedUrl = await getSignedUrl(client, uploadPartCmd, {
    expiresIn: 3600,
  });

  return preSignedUrl;
};

// Function for marking the upload to complete :-

export const completeFileUploadToS3 = async ({
  uploadId,
  key,
}: {
  uploadId: string;
  key: string;
}) => {
  // Figureout the Uploaded Part from UploadId :-
  const videoParts = await dbClient.videoPart.findMany({
    where: {
      uploadId,
    },
    select: {
      id: true,
      partNumber: true,
      etag: true,
    },
  });

  console.log({ videoParts });

  const parts = videoParts
    .filter((partDetails) => partDetails.etag && partDetails.partNumber)
    .sort((a, b) => a.partNumber - b.partNumber)
    .map((partDetails) => ({
      ETag: String(partDetails.etag.trim()),
      PartNumber: Number(partDetails.partNumber),
    }));

  // Logging the parts :-
  console.log("Parts after processing ", parts);

  console.log("Data for send ", AWS_S3_BUCKET, key, uploadId, parts);
  const completeUploadCmd = new CompleteMultipartUploadCommand({
    Bucket: AWS_S3_BUCKET,
    Key: key,
    UploadId: uploadId,
    MultipartUpload: {
      Parts: parts,
    },
  });

  const response = await client.send(completeUploadCmd);

  console.log("Complete upload response ", response);

  return response;
};

// Function for get Object from S3 :-
export const getFileObjectFromS3 = async (s3Key: string) => {
  console.log("Before GetObject Command ", Date.now());
  const getObjectCmd = new GetObjectCommand({
    Bucket: AWS_S3_BUCKET!,
    Key: s3Key,
  });

  console.log("After GetObject Command ", Date.now());
  const response = await client.send(getObjectCmd);
  return response.Body;
};

export const putFileToS3 = async ({
  filePath,
  key,
}: {
  filePath: string;
  key: string;
}) => {
  const file = await readFile(filePath);
  const putObjectCmd = new PutObjectCommand({
    Bucket: AWS_S3_BUCKET,
    Body: file,
    Key: key,
  });

  const response = await client.send(putObjectCmd);
  console.log(response, "Put Object to s3");
  return response;
};
