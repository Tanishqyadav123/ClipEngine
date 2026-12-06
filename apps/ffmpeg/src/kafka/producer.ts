import { Partitioners } from "kafkajs";
import { kafkaClient } from "./client.js";
import { SendEventKafkaTopicInterface } from "@repo/validation";

const kafkaProducer = kafkaClient.producer({
  allowAutoTopicCreation: true,
  createPartitioner: Partitioners.DefaultPartitioner,
});

let isConnected = false;
export const sendEventToAudioExtracted = async ({
  data,
  key,
  topic,
}: SendEventKafkaTopicInterface) => {
  try {
    await connectProducer();

    await kafkaProducer.send({
      topic,
      messages: [
        {
          key,
          value: JSON.stringify(data),
        },
      ],
    });
  } catch (error) {
    throw new Error(
      `Error while posting data on kafka Topic ${topic} : ${error}`,
    );
  } finally {
    await disConnectProducer();
  }
};

const connectProducer = async () => {
  if (!isConnected) {
    await kafkaProducer.connect();
    isConnected = true;
  }
};
const disConnectProducer = async () => {
  if (isConnected) {
    await kafkaProducer.disconnect();
    isConnected = false;
  }
};
