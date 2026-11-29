import { createContext } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string | null;
}

export interface AuthContextValue {
  user: User | null;
  loading: boolean; // true while we check a saved token on first load
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<string>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
