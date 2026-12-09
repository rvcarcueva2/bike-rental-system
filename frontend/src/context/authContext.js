import {createContext, useContext} from "react";

// { user, status, error, login, logout, changePassword, retry } from AuthProvider.
// status: "checking" | "signedIn" | "signedOut" | "unreachable"
export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);
