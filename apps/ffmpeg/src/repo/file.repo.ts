import { dbClient } from "@repo/db/client";
import { UploadStatusEnum } from "@repo/validation";
import { SaveAudioFileInterface } from "../types/worker.types.js";

export const updateVideoFileStatus = async ({
  status,
  videoId,
}: {
  videoId: string;
  status: string;
}) => {
  // NOTE :-  Try to wrap this in the transaction somehow
  await dbClient.uploadVideo.update({
    where: {
      id: videoId,
    },
    data: {
      status: status as UploadStatusEnum,
    },
  });
};

// Repo function for Storing the audio file metadata in the audioExtraction Table :-
export const saveAudioFile = async ({
  mimetype,
  s3Key,
  videoId,
  size,
}: SaveAudioFileInterface) => {
  return await dbClient.extractedAudio.upsert({
    create: {
      videoId,
      mimetype,
      s3Key,
      fileSize: size,
    },
    update: {
      videoId,
      mimetype,
      s3Key,
      fileSize: size,
    },
    where: {
      videoId: videoId,
    },
  });
};
