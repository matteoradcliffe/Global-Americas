import { Role } from "../types/Role.ts";
import { Context, createContext, useContext } from "react";

interface AuthContextProps {
  role: Role;
}

export const AuthContext: Context<AuthContextProps> = createContext(
  {} as AuthContextProps,
);

export const useAuthentication = () => {
  return useContext(AuthContext);
};
