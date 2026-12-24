"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import api from "@/services/api";
import { getApiErrorMessage } from "@/utils/apiError";

export default function FollowButton({
  userId,
  initialIsFollowing = false,
  variant = "primary",
  onToggle,
  onError,
  className = ""
}) {
  const [isFollowing, setIsFollowing] = useState(Boolean(initialIsFollowing));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setIsFollowing(Boolean(initialIsFollowing));
  }, [initialIsFollowing, userId]);

  if (!userId) return null;

  const handleClick = async () => {
    if (busy) return;
    const previous = isFollowing;
    const next = !previous;

    setBusy(true);
    setIsFollowing(next);
    onError?.("");

    try {
      const response = next
        ? await api.post(`/users/${encodeURIComponent(userId)}/follow`)
        : await api.delete(`/users/${encodeURIComponent(userId)}/follow`);

      const data = response?.data?.data || {};
      const confirmed =
        typeof data.isFollowing === "boolean" ? data.isFollowing : next;
      setIsFollowing(confirmed);
      onToggle?.(confirmed, data);
    } catch (err) {
      setIsFollowing(previous);
      onError?.(getApiErrorMessage(err, "Could not update follow status."));
    } finally {
      setBusy(false);
    }
  };

  if (variant === "text") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className={`shrink-0 text-[11px] font-bold transition disabled:opacity-60 ${
          isFollowing
            ? "text-[#777777] hover:text-[#262626]"
            : "text-[#0095F6] hover:text-[#1877F2]"
        } ${className}`}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : isFollowing ? (
          "Following"
        ) : (
          "Follow"
        )}
      </button>
    );
  }

  const sizeClass =
    variant === "compact"
      ? "h-8 px-3.5 text-xs"
      : "h-[34px] px-5 text-[13px]";

  const styleClass = isFollowing
    ? "bg-[#EFEFEF] text-[#262626] hover:bg-[#E4E4E4]"
    : "bg-[#0095F6] text-white hover:bg-[#1877F2]";

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-semibold transition disabled:opacity-60 ${sizeClass} ${styleClass} ${className}`}
    >
      {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {isFollowing ? "Following" : "Follow"}
    </button>
  );
}
