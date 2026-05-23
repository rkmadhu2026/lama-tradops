import { useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContextInternal";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("argus-auth") === "true";
  });

  const login = (pass: string) => {
    // simple mock auth
    if (pass === "admin123" || pass === "password") {
      setIsAuthenticated(true);
      localStorage.setItem("argus-auth", "true");
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("argus-auth");
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
