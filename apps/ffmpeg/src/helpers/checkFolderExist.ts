import fs from "fs";

export const checkIfFolderExist = (path: string) => {
  try {
    return fs.existsSync(path);
  } catch (e) {
    console.log(e);
  }
};
