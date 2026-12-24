"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Users, X } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";
import Avatar from "./Avatar";
import FollowButton from "./FollowButton";
import ErrorMessage from "./ErrorMessage";
import { UserListSkeleton } from "./LoadingSkeleton";

function normalizeUserItem(item, mode) {
  if (!item) return null;

  let userObj = item;
  if (mode === "followers" && item.followerId && typeof item.followerId === "object") {
    userObj = item.followerId;
  } else if (mode === "following" && item.followingId && typeof item.followingId === "object") {
    userObj = item.followingId;
  } else if (mode === "likers" && item.userId && typeof item.userId === "object") {
    userObj = item.userId;
  } else if (item.user && typeof item.user === "object") {
    userObj = item.user;
  }

  if (!userObj?._id) return null;

  return {
    _id: userObj._id,
    username: userObj.username || "snapspace",
    fullName: userObj.fullName || userObj.username || "User",
    profileImage: userObj.profileImage || "",
    isFollowing:
      typeof item.isFollowing === "boolean"
        ? item.isFollowing
        : Boolean(userObj.isFollowing)
  };
}

const TITLE_MAP = {
  followers: "Followers",
  following: "Following",
  likers: "Likes"
};

export default function UserListModal({ isOpen, onClose, mode = "followers", targetId }) {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const fetchList = useCallback(
    async (page = 1, append = false) => {
      if (!targetId) return;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError("");
      setActionError("");

      const endpoint =
        mode === "followers"
          ? `/users/${encodeURIComponent(targetId)}/followers`
          : mode === "following"
            ? `/users/${encodeURIComponent(targetId)}/following`
            : `/posts/${encodeURIComponent(targetId)}/likes`;

      try {
        const response = await api.get(endpoint, {
          params: { page, limit: 20 }
        });

        const data = response?.data?.data || {};
        const rawList =
          data.users || data.followers || data.following || data.likes || [];
        const normalized = rawList
          .map((item) => normalizeUserItem(item, mode))
          .filter(Boolean);

        setUsers((prev) => (append ? [...prev, ...normalized] : normalized));
        setPagination(data.pagination || null);
      } catch (err) {
        if (!append) setUsers([]);
        setError(getApiErrorMessage(err, "Unable to load this list."));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [mode, targetId]
  );

  useEffect(() => {
    if (isOpen && targetId) {
      fetchList(1, false);
    }
  }, [isOpen, targetId, mode, fetchList]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const title = TITLE_MAP[mode] || "Users";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-list-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[80vh] w-full max-w-[420px] flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7E7E7] px-5 py-3.5">
          <h2 id="user-list-modal-title" className="text-base font-bold text-[#262626]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#555555] transition hover:bg-[#F3F4F6] hover:text-[#262626]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-4 py-4">
          {actionError && <ErrorMessage message={actionError} className="mb-3" />}

          {loading && <UserListSkeleton count={4} />}

          {!loading && error && (
            <ErrorMessage
              variant="card"
              title={`Could not load ${title.toLowerCase()}`}
              message={error}
              onRetry={() => fetchList(1, false)}
            />
          )}

          {!loading && !error && users.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F2F4] text-[#8A8A8A]">
                <Users className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <p className="text-sm font-semibold text-[#262626]">No {title.toLowerCase()} yet</p>
              <p className="mt-1 text-xs text-[#8A8A8A]">
                {mode === "likers"
                  ? "Be the first to like this post."
                  : `Users will appear here once available.`}
              </p>
            </div>
          )}

          {!loading && !error && users.length > 0 && (
            <div className="space-y-3">
              {users.map((item) => {
                const isSelf = currentUser?._id && String(currentUser._id) === String(item._id);
                return (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-3 py-1"
                  >
                    <Link
                      href={`/profile/${item.username}`}
                      onClick={onClose}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      <Avatar
                        src={item.profileImage}
                        name={item.fullName}
                        username={item.username}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#262626]">
                          {item.username}
                        </p>
                        <p className="truncate text-xs text-[#8A8A8A]">{item.fullName}</p>
                      </div>
                    </Link>

                    {!isSelf && (
                      <FollowButton
                        userId={item._id}
                        initialIsFollowing={item.isFollowing}
                        variant="compact"
                        onError={setActionError}
                        onToggle={(nextState) => {
                          setUsers((prev) =>
                            prev.map((u) =>
                              u._id === item._id ? { ...u, isFollowing: nextState } : u
                            )
                          );
                        }}
                      />
                    )}
                  </div>
                );
              })}

              {pagination?.hasMore && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => fetchList((pagination.page || 1) + 1, true)}
                    disabled={loadingMore}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#EFEFEF] px-4 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4] disabled:opacity-60"
                  >
                    {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {loadingMore ? "Loading..." : "Load more"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
