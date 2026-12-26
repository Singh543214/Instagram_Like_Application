"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "@/services/api";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!user?._id) {
      setUnreadCount(0);
      return 0;
    }

    try {
      const response = await api.get("/notifications", {
        params: { page: 1, limit: 1 }
      });
      const count = Number(response?.data?.data?.unreadCount) || 0;
      setUnreadCount(count);
      return count;
    } catch {
      return 0;
    }
  }, [user?._id]);

  useEffect(() => {
    if (authLoading) return;
    if (!user?._id) {
      setUnreadCount(0);
      return;
    }
    refreshUnreadCount();
  }, [user?._id, authLoading, refreshUnreadCount]);

  const decrementUnread = useCallback(() => {
    setUnreadCount((prev) => Math.max(prev - 1, 0));
  }, []);

  const clearUnread = useCallback(() => {
    setUnreadCount(0);
  }, []);

  const value = useMemo(
    () => ({
      unreadCount,
      setUnreadCount,
      decrementUnread,
      clearUnread,
      refreshUnreadCount
    }),
    [unreadCount, decrementUnread, clearUnread, refreshUnreadCount]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
