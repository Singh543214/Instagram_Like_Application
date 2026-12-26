"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck, Loader2, Trash2 } from "lucide-react";
import api from "@/services/api";
import AppShell from "@/components/AppShell";
import NotificationItem from "@/components/NotificationItem";
import ErrorMessage from "@/components/ErrorMessage";
import { UserListSkeleton } from "@/components/LoadingSkeleton";
import { useNotifications } from "@/context/NotificationContext";
import { getApiErrorMessage } from "@/utils/apiError";

function NotificationsContent() {
  const { unreadCount, setUnreadCount, decrementUnread, clearUnread } =
    useNotifications();

  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [clearingAll, setClearingAll] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const fetchNotifications = useCallback(
    async (page = 1, append = false, silent = false) => {
      if (!silent) {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }
        setError("");
        setActionError("");
      }

      try {
        const response = await api.get("/notifications", {
          params: { page, limit: 20 }
        });
        const data = response?.data?.data || {};
        const fetched = data.notifications || [];
        setNotifications((prev) => {
          if (append) return [...prev, ...fetched];
          if (silent && prev.length > fetched.length) {
            // Preserve already loaded older pages while prepending any new items
            const fetchedIds = new Set(fetched.map((n) => n._id));
            return [...fetched, ...prev.filter((n) => !fetchedIds.has(n._id))];
          }
          return fetched;
        });
        if (!silent) {
          setPagination(data.pagination || null);
        }
        if (typeof data.unreadCount === "number") {
          setUnreadCount(data.unreadCount);
        }
      } catch (err) {
        if (!silent) {
          if (!append) setNotifications([]);
          setError(getApiErrorMessage(err, "Unable to load notifications right now."));
        }
      } finally {
        if (!silent) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [setUnreadCount]
  );

  useEffect(() => {
    fetchNotifications(1, false);
  }, [fetchNotifications]);

  // Keep the list live without needing a manual browser refresh
  useEffect(() => {
    const syncList = () => {
      if (document.visibilityState === "visible") {
        fetchNotifications(1, false, true);
      }
    };

    const intervalId = window.setInterval(syncList, 15000);
    window.addEventListener("focus", syncList);
    document.addEventListener("visibilitychange", syncList);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", syncList);
      document.removeEventListener("visibilitychange", syncList);
    };
  }, [fetchNotifications]);

  const handleMarkRead = async (notificationId) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item._id === notificationId ? { ...item, isRead: true } : item
      )
    );
    decrementUnread();

    try {
      await api.patch(`/notifications/${encodeURIComponent(notificationId)}/read`);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not mark notification as read."));
      fetchNotifications(1, false);
    }
  };

  const handleMarkAllRead = async () => {
    if (markingAll || unreadCount === 0) return;
    setMarkingAll(true);
    setActionError("");

    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
      clearUnread();
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not mark all notifications as read."));
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDeleteOne = async (notificationId) => {
    if (deletingId || clearingAll) return;
    const previousList = notifications;
    const target = notifications.find((item) => item._id === notificationId);

    setDeletingId(notificationId);
    setActionError("");
    setNotifications((prev) => prev.filter((item) => item._id !== notificationId));
    if (target && !target.isRead) {
      decrementUnread();
    }

    try {
      const response = await api.delete(`/notifications/${encodeURIComponent(notificationId)}`);
      const serverUnread = response?.data?.data?.unreadCount;
      if (typeof serverUnread === "number") {
        setUnreadCount(serverUnread);
      }
    } catch (err) {
      setNotifications(previousList);
      setActionError(getApiErrorMessage(err, "Could not delete notification."));
      fetchNotifications(1, false, true);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteAll = async () => {
    if (clearingAll || notifications.length === 0) return;
    setClearingAll(true);
    setActionError("");

    try {
      await api.delete("/notifications");
      setNotifications([]);
      setPagination(null);
      clearUnread();
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not clear notifications."));
    } finally {
      setClearingAll(false);
    }
  };

  const handleLoadMore = () => {
    if (!pagination?.hasMore || loadingMore) return;
    fetchNotifications((pagination.page || 1) + 1, true);
  };

  return (
    <div className="mx-auto w-full max-w-[680px] px-4 py-6 md:px-6 lg:px-10">
      {/* Summary Header */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#8A8A8A]">
            {unreadCount > 0
              ? `${unreadCount} unread ${unreadCount === 1 ? "notification" : "notifications"}`
              : "You're all caught up"}
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markingAll || clearingAll}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E9F4FF] px-3 py-1.5 text-xs font-semibold text-[#0077CC] transition hover:bg-[#D8ECFF] disabled:opacity-60"
              >
                {markingAll ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCheck className="h-3.5 w-3.5" />
                )}
                Mark all as read
              </button>
            )}

            <button
              type="button"
              onClick={handleDeleteAll}
              disabled={clearingAll || markingAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
            >
              {clearingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Delete all
            </button>
          </div>
        )}
      </div>

      {actionError && <ErrorMessage message={actionError} className="mb-4" />}

      {loading && <UserListSkeleton count={5} />}

      {!loading && error && (
        <ErrorMessage
          variant="card"
          title="Notifications unavailable"
          message={error}
          onRetry={() => fetchNotifications(1, false)}
        />
      )}

      {!loading && !error && notifications.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F2F4] text-[#8A8A8A]">
            <Bell className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <h2 className="text-sm font-semibold text-[#262626]">No notifications yet</h2>
          <p className="mt-1 max-w-xs text-xs text-[#8A8A8A]">
            When someone follows you, likes your post, or leaves a comment, you&apos;ll see it
            here.
          </p>
        </div>
      )}

      {!loading && !error && notifications.length > 0 && (
        <div className="space-y-2.5">
          {notifications.map((item) => (
            <NotificationItem
              key={item._id}
              notification={item}
              onRead={handleMarkRead}
              onDelete={handleDeleteOne}
              deleting={deletingId === item._id}
            />
          ))}

          {pagination?.hasMore && (
            <div className="pt-3 text-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EFEFEF] px-6 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4] disabled:opacity-60"
              >
                {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <AppShell title="Notifications">
      <NotificationsContent />
    </AppShell>
  );
}
