import { useEffect, useState } from "react";
import { apiRequest, authRequest } from "../services/api.js";
import AuthContext from "./authContext.js";

const TOKEN_KEY = "scholarmatch_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await authRequest("/auth/me", token);
        if (active) setUser(response.data);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCurrentUser();

    return () => {
      active = false;
    };
  }, [token]);

  async function login(credentials) {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    const nextToken = response.data.token;
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(response.data.user);
    return response.data.user;
  }

  async function register(credentials) {
    const response = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    const nextToken = response.data.token;
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(response.data.user);
    return response.data.user;
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
