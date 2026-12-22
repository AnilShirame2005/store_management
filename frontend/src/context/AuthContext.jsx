
import { createContext, useContext, useState } from "react";
import { apiClient } from "../services/businessApi";

const AuthContext = createContext(null);
const TOKEN_KEY = "lonkar_owner_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY)
  );

  const login = async (email, password) => {
    const response = await apiClient.post("/auth/login", {
      email,
      password,
    });

    const result = response.data?.data ?? response.data;
    const newToken = result.token;

    if (!newToken) {
      throw new Error("Login token was not returned by server.");
    }

    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    return result.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
