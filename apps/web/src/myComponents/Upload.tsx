import { useFileContext } from "@/context/file.context";
import { axiosInstance } from "@/utls/axios.instance";
import React from "react";

function Upload() {
  const {
    handleInitializeUpload,
    handleCompleteVideoUpload,
    setProgress,
    setStatus,
  } = useFileContext();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!e.target.files || e.target.files.length === 0) {
        // No file upload by user :-
        throw new Error("Please upload file");
      }

      const file = e.target.files[0];
      // Use the filename , filetype and fileSize to initilize the file upload :-
      const initializeResponse = await handleInitializeUpload({
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      });

      setStatus("Initialized");

      console.log("File Details line 24", file.name, file.size, file.type);
      console.log(
        "Line 25 , initlized File upload response ",
        initializeResponse.uploadId,
        initializeResponse.chunkSize,
        initializeResponse.chunks.length,
      );

      if (initializeResponse.chunks && initializeResponse.chunks.length) {
        // start chunking the files and upload to s3 pre-signed URL :-
        const totalChunks = initializeResponse.chunks.length;

        let completeUploadPayload: {
          uploadId: string;
          chunks: {
            partNumber: number;
            eTag: string;
          }[];
        } = {
          uploadId: initializeResponse.uploadId,
          chunks: [],
        };

        const chunkSize = initializeResponse.chunkSize;
        for (let i = 0; i < totalChunks; i++) {
          const fileSlice = file.slice(
            i * Number(chunkSize),
            (i + 1) * Number(chunkSize),
          );

          console.log(
            "Current Chunk number and its size ",
            i + 1,
            i * Number(chunkSize),
            (i + 1) * Number(chunkSize),
          );

          // chunk pre-signed url and part number :-
          const { partNumber, presignedUrl } = initializeResponse.chunks[i];

          // upload to s3 :-
          const preSignedResponse: any = await axiosInstance({
            url: presignedUrl,
            method: "PUT",
            data: fileSlice,
          });

          //   if (!preSignedResponse || !preSignedResponse?.headers || preSignedResponse.headers.get?('ETag')) {
          //     return;
          //   }
          const ETag = preSignedResponse?.headers
            ?.get("ETag")
            ?.replace(/"/g, "");

          completeUploadPayload.chunks.push({
            eTag: ETag,
            partNumber,
          });

          setProgress(
            Math.ceil((partNumber / initializeResponse.chunks.length) * 100),
          );
          setStatus("Uploading...");
        }

        // Finally Stitch the file together :-
        const completeUploadResponse = await handleCompleteVideoUpload(
          completeUploadPayload,
        );

        console.log(completeUploadResponse, " line 79");

        setStatus("Uploaded");
      }
    } catch (e) {
      console.log(e, "Linen 83 , upload failed");
    }
  };
  return (
    <div>
      {" "}
      <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-xl p-6">
        <label className="flex flex-col items-center justify-center w-full h-52 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl cursor-pointer bg-zinc-50/50 dark:bg-zinc-900/50 hover:bg-zinc-100 dark:hover:bg-zinc-850 transition-all">
          <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center">
            <div className="p-3 mb-3 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500">
              ☁️
            </div>
            <p className="mb-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Click to browse video files
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              MP4, MOV, or WebM (Up to 4GB)
            </p>
          </div>
          <input
            type="file"
            className="hidden"
            accept="video/*"
            onChange={handleFileUpload}
          />
        </label>
      </div>{" "}
    </div>
  );
}

export default Upload;
