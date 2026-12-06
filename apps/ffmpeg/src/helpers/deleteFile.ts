import fs from "fs/promises";

export const unlinkFile = async (filePath: string) => {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    console.log(`Error while unlinking the file : ${filePath}`, error);
  }
};
