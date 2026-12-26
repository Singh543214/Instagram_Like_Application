"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import api from "@/services/api";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);

const POLL_INTERVAL_MS = 15000; // 4 req/min — safely under the 300 req/15min rate limit

export function NotificationProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const pathname = usePathname();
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

  // Refresh on auth ready and on every route change
  useEffect(() => {
    if (authLoading) return;
    if (!user?._id) {
      setUnreadCount(0);
      return;
    }
    refreshUnreadCount();
  }, [user?._id, authLoading, pathname, refreshUnreadCount]);

  // Auto-poll while tab is visible + refresh instantly on tab focus
  useEffect(() => {
    if (authLoading || !user?._id) return undefined;

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        refreshUnreadCount();
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        refreshUnreadCount();
      }
    }, POLL_INTERVAL_MS);

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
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
