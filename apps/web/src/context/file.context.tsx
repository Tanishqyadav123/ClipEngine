import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  initializeVideoUpload,
  completeVideoUploadSchema,
} from "@repo/validation";
import { axiosInstance } from "@/utls/axios.instance";
import type z from "zod";
import type { InitializeUploadType } from "@/types/file.types";

export interface FileContextType {
  progress: number;
  setProgress: Dispatch<SetStateAction<number>>;
  status: string;
  setStatus: Dispatch<SetStateAction<string>>;
  handleInitializeUpload: (
    paylaod: z.infer<typeof initializeVideoUpload>,
  ) => Promise<InitializeUploadType>;
  handleCompleteVideoUpload: (
    paylaod: z.infer<typeof completeVideoUploadSchema>,
  ) => Promise<string>;
}
export const FileContext = createContext<FileContextType | null>(null);

export const FileContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  // Creating some states for managing the progressing tracking of how much file is processed :-

  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("File Required");

  // API Calling for file Uploadation :-
  const handleInitializeUpload = async (
    paylaod: z.infer<typeof initializeVideoUpload>,
  ) => {
    try {
      const response = await axiosInstance({
        url: "/video/initialize",
        method: "POST",
        data: paylaod,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      console.log("Response from Initilized API ", response.data);

      return response.data.data as InitializeUploadType;
    } catch (error) {
      throw error;
    }
  };

  const handleCompleteVideoUpload = async (
    paylaod: z.infer<typeof completeVideoUploadSchema>,
  ) => {
    try {
      const response = await axiosInstance({
        url: "/video/complete-upload",
        method: "POST",
        data: paylaod,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      console.log("Response from Complete file upload API ", response.data);

      return response.data?.message as string;
    } catch (error) {
      throw error;
    }
  };

  return (
    <FileContext.Provider
      value={{
        progress,
        setProgress,
        status,
        setStatus,
        handleCompleteVideoUpload,
        handleInitializeUpload,
      }}
    >
      {children}
    </FileContext.Provider>
  );
};

export const useFileContext = () => {
  const context = useContext(FileContext);

  if (!context) {
    throw new Error("File Context could not iniialized!!!");
  }
  return context;
};
