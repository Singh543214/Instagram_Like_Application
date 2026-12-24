"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import api from "@/services/api";
import { getApiErrorMessage } from "@/utils/apiError";
import Avatar from "./Avatar";
import FollowButton from "./FollowButton";

export default function SuggestedUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const fetchSuggestions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/users/suggestions", {
        params: { limit: 5 }
      });
      const data = response?.data?.data || {};
      setUsers(data.users || data.suggestions || []);
    } catch (err) {
      setUsers([]);
      setError(getApiErrorMessage(err, "Unable to load suggestions."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuggestions();
  }, [fetchSuggestions]);

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-bold text-[#777777]">Suggested for you</h3>
        <Link href="/search" className="text-[11px] font-semibold text-[#262626] hover:underline">
          See all
        </Link>
      </div>

      {actionError && <p className="mt-2 text-[11px] text-red-600">{actionError}</p>}

      {loading && (
        <div className="mt-4 space-y-3.5" aria-label="Loading suggestions">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-full bg-[#EFEFEF]" />
                <div className="space-y-1.5">
                  <div className="h-3 w-24 animate-pulse rounded bg-[#EFEFEF]" />
                  <div className="h-2.5 w-16 animate-pulse rounded bg-[#F3F4F6]" />
                </div>
              </div>
              <div className="h-3 w-10 animate-pulse rounded bg-[#EFEFEF]" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mt-3 rounded-xl border border-[#E8E8E8] bg-white px-4 py-4 text-xs text-[#8A8A8A]">
          <p>{error}</p>
          <button
            type="button"
            onClick={fetchSuggestions}
            className="mt-2 font-semibold text-[#0095F6] hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && users.length === 0 && (
        <p className="mt-3 text-xs text-[#8A8A8A]">
          No suggestions right now. Try{" "}
          <Link href="/search" className="font-semibold text-[#0095F6] hover:underline">
            searching for people
          </Link>
          .
        </p>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="mt-4 space-y-3.5">
          {users.map((item) => (
            <div key={item._id} className="flex items-center justify-between gap-3">
              <Link
                href={`/profile/${item.username}`}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <Avatar
                  src={item.profileImage}
                  name={item.fullName}
                  username={item.username}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-semibold text-[#262626]">
                    {item.username}
                  </p>
                  <p className="truncate text-[11px] text-[#8A8A8A]">{item.fullName}</p>
                </div>
              </Link>

              <FollowButton
                userId={item._id}
                initialIsFollowing={Boolean(item.isFollowing)}
                variant="text"
                onError={setActionError}
                onToggle={(nextState) => {
                  setUsers((prev) =>
                    prev.map((u) =>
                      u._id === item._id ? { ...u, isFollowing: nextState } : u
                    )
                  );
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
