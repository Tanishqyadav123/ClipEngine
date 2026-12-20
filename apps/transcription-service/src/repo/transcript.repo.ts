import { dbClient } from "@repo/db/client";

export const storeTranscriptInDB = async ({
  transcript,
  videoId,
}: {
  transcript: Record<string, any>;
  videoId: string;
}) => {
  await dbClient.uploadVideo.update({
    where: {
      id: videoId,
    },
    data: {
      transcript,
    },
  });
};
