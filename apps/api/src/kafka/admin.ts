import { CreateKafkaTopicInterface } from "../types/kafka.types.js";
import { kafkaClient } from "./client.js";
// function for creating the partition :-

console.log("Parititon data", process.argv);

async function createKafkaTopic({
  partitions,
  replications,
  topic,
}: CreateKafkaTopicInterface) {
  const admin = kafkaClient.admin();

  await admin.connect();

  try {
    const topicDetails = await admin.createTopics({
      validateOnly: false,
      waitForLeaders: true,
      topics: [
        {
          topic,
          numPartitions: partitions,
          replicationFactor: replications,
        },
      ],
    });

    return topicDetails;
  } catch (e) {
    console.log("Error file adding the topic ", e);
  } finally {
    await admin.disconnect();
  }
}

if (process.argv[1] === import.meta.filename) {
  // means executed through terminal :-
  const topic = process.argv[2];
  const partitions = Number(process.argv[3]) || 2;
  const replications = Number(process.argv[4]) || 1;

  if (topic && partitions > 0 && replications > 0) {
    // call the function to create topic
    await createKafkaTopic({ partitions, replications, topic });
  }
}
