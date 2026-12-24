"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, Users } from "lucide-react";
import api from "@/services/api";
import AppShell from "@/components/AppShell";
import Avatar from "@/components/Avatar";
import FollowButton from "@/components/FollowButton";
import SearchBar from "@/components/SearchBar";
import ErrorMessage from "@/components/ErrorMessage";
import { UserListSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/context/AuthContext";
import { useDebounce } from "@/hooks/useDebounce";
import { getApiErrorMessage } from "@/utils/apiError";

function SearchContent() {
  const { user: currentUser } = useAuth();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query.trim(), 350);

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const fetchUsers = useCallback(async (searchTerm, page = 1, append = false) => {
    if (!searchTerm) {
      setUsers([]);
      setPagination(null);
      setError("");
      setHasSearched(false);
      return;
    }

    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError("");

    try {
      const response = await api.get("/users/search", {
        params: { q: searchTerm, page, limit: 20 }
      });

      const data = response?.data?.data;
      const fetchedUsers = data?.users || [];
      setUsers((prev) => (append ? [...prev, ...fetchedUsers] : fetchedUsers));
      setPagination(data?.pagination || null);
      setHasSearched(true);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to search users right now."));
      if (!append) setUsers([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    fetchUsers(debouncedQuery, 1, false);
  }, [debouncedQuery, fetchUsers]);

  const handleLoadMore = () => {
    if (!pagination?.hasMore || loadingMore) return;
    fetchUsers(debouncedQuery, (pagination.page || 1) + 1, true);
  };

  return (
    <div className="mx-auto w-full max-w-[680px] px-4 py-6 md:px-6 lg:px-10">
      <div className="mb-6">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by username or full name"
          autoFocus
        />
      </div>

      {error && (
        <ErrorMessage
          message={error}
          variant="card"
          title="Search failed"
          onRetry={() => fetchUsers(debouncedQuery, 1, false)}
        />
      )}

      {!error && loading && <UserListSkeleton count={5} />}

      {!error && !loading && !hasSearched && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F2F4] text-[#8A8A8A]">
            <Search className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <h2 className="text-sm font-semibold text-[#262626]">Search for people</h2>
          <p className="mt-1 max-w-xs text-xs text-[#8A8A8A]">
            Type a username or full name above to find friends and creators on snapspace.
          </p>
        </div>
      )}

      {!error && !loading && hasSearched && users.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F2F4] text-[#8A8A8A]">
            <Users className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <h2 className="text-sm font-semibold text-[#262626]">No users found</h2>
          <p className="mt-1 max-w-xs text-xs text-[#8A8A8A]">
            We couldn&apos;t find anyone matching &ldquo;{debouncedQuery}&rdquo;. Try another
            name or username.
          </p>
        </div>
      )}

      {!error && !loading && users.length > 0 && (
        <div className="space-y-3">
          {actionError && <ErrorMessage message={actionError} />}

          {users.map((item) => {
            const isSelf = currentUser?._id && String(currentUser._id) === String(item._id);
            return (
              <div
                key={item._id}
                className="flex items-center justify-between gap-4 rounded-xl border border-[#E8E8E8] bg-white px-4 py-3 transition hover:border-[#DBDBDB]"
              >
                <Link
                  href={`/profile/${item.username}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <Avatar
                    src={item.profileImage}
                    name={item.fullName}
                    username={item.username}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#262626]">
                      {item.username}
                    </p>
                    <p className="truncate text-xs text-[#8A8A8A]">{item.fullName}</p>
                  </div>
                </Link>

                {!isSelf && (
                  <FollowButton
                    userId={item._id}
                    initialIsFollowing={Boolean(item.isFollowing)}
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
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="rounded-lg bg-[#EFEFEF] px-5 py-2 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4] disabled:opacity-60"
              >
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <AppShell title="Search">
      <Suspense fallback={<div className="mx-auto max-w-[680px] px-4 py-6"><UserListSkeleton count={4} /></div>}>
        <SearchContent />
      </Suspense>
    </AppShell>
  );
}

