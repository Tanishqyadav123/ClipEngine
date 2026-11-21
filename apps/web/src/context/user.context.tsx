import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import z from "zod";
import { signUpUserSchema, signInUserSchema } from "@repo/validation";
import { axiosInstance } from "@/utls/axios.instance";
import axios from "axios";
export interface UserContextType {
  handleSignUpUser: (data: z.infer<typeof signUpUserSchema>) => Promise<void>;
  handleSignInUser: (data: z.infer<typeof signInUserSchema>) => Promise<void>;
  handleLogout: () => void;
  isAuthenticated: boolean;
  setIsAuthenticated: Dispatch<SetStateAction<boolean>>;
}
export const UserContext = createContext<UserContextType | null>(null);

export const UserContextProvider = ({
  children,
}: {
  children: React.ReactElement;
}) => {
  // State to track user Logined Or not :-
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const handleSignUpUser = async (data: z.infer<typeof signUpUserSchema>) => {
    try {
      const response = await axiosInstance({
        url: "/user/signup",
        method: "POST",
        data,
      });

      if (response && response.data) {
        console.log(response.data);
      }
      return;
    } catch (error) {
      console.log(error);
    }
  };
  const handleSignInUser = async (data: z.infer<typeof signInUserSchema>) => {
    try {
      const response = await axiosInstance({
        url: "/user/signin",
        method: "POST",
        data,
      });

      if (response && response.data) {
        console.log(response.data);
        localStorage.setItem("token", response.data.data.token);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.log(error, " asdsdd");
      throw error; 
    }
  };

  const handleLogout = () => {
    // Revoke the token and set IsAuthenticated to false and navigate to login screen :-
    localStorage.removeItem("token");
    setIsAuthenticated(false);
  };

  return (
    <UserContext
      value={{
        handleSignUpUser,
        handleSignInUser,
        handleLogout,
        isAuthenticated,
        setIsAuthenticated,
      }}
    >
      {children}
    </UserContext>
  );
};

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("Error in AuthContext");
  }
  return context;
};
