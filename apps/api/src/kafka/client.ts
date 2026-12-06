import { Kafka } from "kafkajs";

console.log(process.env.KAFKA_CLIENT_ID, process.env.KAFKA_BROKER);

export const kafkaClient = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || "api-gateway",
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
});
