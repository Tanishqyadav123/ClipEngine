import { KafkaTopic } from "@repo/validation";
import { kafkaClient } from "./kafka/client.js";
import "dotenv/config";
import { sendMessageSQS } from "./sqs/utils.js";
import { AWS_SQS_TRANSCRIPT_URL } from "./config.js";

console.log("Transcription Service Kafka GroupId ", process.env.KAFKA_GROUP_ID);
const transcriptConsumer = kafkaClient.consumer({
  groupId: process.env.KAFKA_GROUP_ID!,
  sessionTimeout: 180_000,
  heartbeatInterval: 15_000,
});

const spinTranscriptConsumer = async () => {
  await transcriptConsumer.connect();

  try {
    transcriptConsumer.subscribe({
      topic: KafkaTopic.AUDIO_EXTRACTED_EVENT,
    });

    // Create the run :-

    transcriptConsumer.run({
      eachMessage: async ({ message, topic }) => {
        const { key, value } = message;

        console.log("For Topic ", topic);
        if (value) {
          const parsedMsgVal = JSON.parse(value.toString());

          //           {
          //   mimetype: 'audio/mp3',
          //   s3Key: 'audio/33ca0b88-dd9d-42b8-ab2b-cf78ed3aac56_audio.mp3',
          //   videoId: '33ca0b88-dd9d-42b8-ab2b-cf78ed3aac56',
          //   audioId: 'ab286d6a-23f0-42d5-b9ca-f292dfd2af89'
          // }
          console.log(
            "Parsed VaLE IN THE KAFKA WORKER TRANSRIPT",
            parsedMsgVal,
          );
          // Send to Transcript SQS QUEUE :-
          await sendMessageSQS({
            messageBody: {
              mimetype: parsedMsgVal.mimeType,
              s3Key: parsedMsgVal.s3Key,
              videoId: parsedMsgVal.videoId,
              audioId: parsedMsgVal.audioId,
            },
            queueUrl: AWS_SQS_TRANSCRIPT_URL,
          });
        } else {
          console.log(`Value is not in the Kafka Message for key : ${key} `);
        }
      },
    });
  } catch (error) {
    console.log("Error in transcript consumer : ", error);
  }
};

spinTranscriptConsumer();
