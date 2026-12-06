import { FileContextProvider } from "@/context/file.context";
import { UserContextProvider } from "@/context/user.context";

export const Provider = ({ children }: { children: React.ReactElement }) => {
  return (
    <FileContextProvider>
      <UserContextProvider>{children}</UserContextProvider>
    </FileContextProvider>
  );
};
