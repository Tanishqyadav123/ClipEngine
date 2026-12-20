import { Kafka } from "kafkajs";
import "dotenv/config";
console.log(
  "Transcript service config : ",
  process.env.KAFKA_CLIENT_ID,
  process.env.KAFKA_BROKER,
);
export const kafkaClient = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID!,
  brokers: [process.env.KAFKA_BROKER!],
});
