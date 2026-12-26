"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { apiRequest } from "@/lib/api";
import type { User } from "@/types";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const TOKEN_KEY = "coursespace_token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const savedToken = token || window.localStorage.getItem(TOKEN_KEY);
    if (!savedToken) {
      setUser(null);
      return;
    }
    const response = await apiRequest<{ user: User }>("/auth/me", { token: savedToken });
    setUser(response.user);
  }, [token]);

  useEffect(() => {
    let active = true;
    const savedToken = window.localStorage.getItem(TOKEN_KEY);
    if (!savedToken) {
      setIsLoading(false);
      return () => { active = false; };
    }

    setToken(savedToken);
    apiRequest<{ user: User }>("/auth/me", { token: savedToken })
      .then((response) => {
        if (active) setUser(response.user);
      })
      .catch(() => {
        if (active) {
          window.localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiRequest<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    window.localStorage.setItem(TOKEN_KEY, response.token);
    setToken(response.token);
    setUser(response.user);
  }, []);

  const logout = useCallback(async () => {
    const activeToken = token || window.localStorage.getItem(TOKEN_KEY);
    try {
      if (activeToken) {
        await apiRequest("/auth/logout", { method: "POST", token: activeToken });
      }
    } catch {
      // The local session must still be cleared if the server token has already expired.
    } finally {
      clearSession();
    }
  }, [clearSession, token]);

  const value = useMemo(() => ({
    user,
    token,
    isLoading,
    login,
    logout,
    refreshUser,
  }), [user, token, isLoading, login, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
