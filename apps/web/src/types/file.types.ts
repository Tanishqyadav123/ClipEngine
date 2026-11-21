export type PartsPreSignedUrlDataType = {
  partNumber: number;
  presignedUrl: string;
}[];

export interface InitializeUploadType {
  uploadId: string;
  key: string;
  chunks: PartsPreSignedUrlDataType;
  chunkSize: number;
}
