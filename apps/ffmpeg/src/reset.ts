import { kafkaClient } from "./kafka/client.js"; // adjust path to your kafkaClient export

async function clearPartition() {
  const admin = kafkaClient.admin();
  await admin.connect();

  try {
    await admin.fetchTopicMetadata({ topics: ["video-upload-event"] });
    await admin.deleteTopicRecords({
      topic: "video-upload-event",
      partitions: [{ partition: 0, offset: "-1" }],
    });
    console.log("Cleared records on video-upload-event partition 0");
  } finally {
    await admin.disconnect();
  }
}

clearPartition().catch((err) => {
  console.error("Failed to clear partition:", err);
  process.exit(1);
});
