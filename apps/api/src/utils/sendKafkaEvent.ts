import { Partitioners } from "kafkajs";
import { kafkaClient } from "../kafka/client.js";
import { SendEventKafkaTopicInterface } from "@repo/validation";

// Connect the Producer :-
const producer = kafkaClient.producer({
  createPartitioner: Partitioners.DefaultPartitioner,
});
let isConnected = false; // For the first time :-
export async function sendEventToTopic({
  data,
  topic,
  key,
}: SendEventKafkaTopicInterface) {
  console.log("Line 16 data is ", data, JSON.stringify(data));
  await connectProducer();
  try {
    await producer.send({
      topic,
      messages: [
        {
          key,
          value: JSON.stringify(data),
        },
      ],
    });
  } catch (e) {
    throw new Error(`Error while posting data on kafka Topic : ${e}`);
  } finally {
    await disConnectProducer();
  }
}

async function connectProducer() {
  if (!isConnected) {
    await producer.connect();
    isConnected = true;
  }
}
async function disConnectProducer() {
  if (isConnected) {
    await producer.disconnect();
    isConnected = false;
  }
}
