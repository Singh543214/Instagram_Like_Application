"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "@/services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get("/auth/me");
      const currentUser = response?.data?.data?.user ?? null;
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      if (error?.response?.status === 401) {
        setUser(null);
        return null;
      }
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async ({ identifier, password }) => {
    const response = await api.post("/auth/login", { identifier, password });
    const loggedInUser = response?.data?.data?.user ?? null;
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async ({ fullName, username, email, password }) => {
    const response = await api.post("/auth/register", {
      fullName,
      username,
      email,
      password
    });
    const registeredUser = response?.data?.data?.user ?? null;
    setUser(registeredUser);
    return registeredUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      loading,
      login,
      register,
      logout,
      refreshUser
    }),
    [user, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

