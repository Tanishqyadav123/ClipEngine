export enum UploadStatusEnum {
  initialized = "initialized",
  uploading = "uploading",
  uploaded = "uploaded",
  failed = "failed",
  pending = "pending",
  processing = "processing",
  completed = "completed",
}

export enum KafkaTopic {
  VIDEO_UPLOAD_EVENT = "video-upload-event",
  AUDIO_EXTRACTED_EVENT = "audio-extracted",
  TRANSCRIPTION_DONE = "transcription-done",
}

export interface SendEventKafkaTopicInterface {
  topic: string;
  key: string;
  data: Record<string, any>;
}
