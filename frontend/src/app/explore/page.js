"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Compass, Loader2, Search, Users, X } from "lucide-react";
import api from "@/services/api";
import AppShell from "@/components/AppShell";
import Avatar from "@/components/Avatar";
import PostGrid from "@/components/PostGrid";
import ErrorMessage from "@/components/ErrorMessage";
import { PostGridSkeleton, UserListSkeleton } from "@/components/LoadingSkeleton";
import { useDebounce } from "@/hooks/useDebounce";
import { getApiErrorMessage } from "@/utils/apiError";

const FILTER_CHIPS = [
  { id: "for-you", label: "For you" },
  { id: "people", label: "People" },
  { id: "places", label: "Places" },
  { id: "tags", label: "Tags" }
];

const VALID_FILTERS = new Set(FILTER_CHIPS.map((c) => c.id));

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramFilter = searchParams.get("filter") || "for-you";
  const initialFilter = VALID_FILTERS.has(paramFilter) ? paramFilter : "for-you";
  const initialQuery = searchParams.get("q") || "";

  const [filter, setFilter] = useState(initialFilter);
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query.trim(), 350);

  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const updateUrl = useCallback(
    (nextFilter, nextQuery) => {
      const params = new URLSearchParams();
      if (nextFilter && nextFilter !== "for-you") params.set("filter", nextFilter);
      if (nextQuery?.trim()) params.set("q", nextQuery.trim());
      const qs = params.toString();
      router.replace(qs ? `/explore?${qs}` : "/explore", { scroll: false });
    },
    [router]
  );

  const fetchExplore = useCallback(async (activeFilter, searchTerm, page = 1, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError("");

    try {
      const response = await api.get("/posts/explore", {
        params: {
          filter: activeFilter,
          q: searchTerm,
          page,
          limit: 12
        }
      });

      const data = response?.data?.data || {};
      const fetchedPosts = data.posts || [];
      const fetchedUsers = data.users || [];

      setPosts((prev) => (append ? [...prev, ...fetchedPosts] : fetchedPosts));
      setUsers((prev) => (append ? [...prev, ...fetchedUsers] : fetchedUsers));
      setPagination(data.pagination || null);
    } catch (err) {
      if (!append) {
        setPosts([]);
        setUsers([]);
      }
      setError(getApiErrorMessage(err, "Unable to load explore results right now."));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchExplore(filter, debouncedQuery, 1, false);
  }, [filter, debouncedQuery, fetchExplore]);

  const handleChipClick = (chipId) => {
    setFilter(chipId);
    updateUrl(chipId, query);
  };

  const handleQueryChange = (value) => {
    setQuery(value);
  };

  useEffect(() => {
    const trimmedQuery = query.trim();
    const urlQuery = searchParams.get("q") || "";
    if (debouncedQuery === trimmedQuery && debouncedQuery !== urlQuery) {
      updateUrl(filter, debouncedQuery);
    }
  }, [debouncedQuery, query, filter, searchParams, updateUrl]);

  const handleLoadMore = () => {
    if (!pagination?.hasMore || loadingMore) return;
    fetchExplore(filter, debouncedQuery, (pagination.page || 1) + 1, true);
  };

  const hasResults = filter === "people" ? users.length > 0 || posts.length > 0 : posts.length > 0;

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 py-4 md:px-6 lg:px-10">
      {/* Search bar matching 02_Desktop_Explore.svg & 06_Mobile_Explore.svg */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888888]"
          strokeWidth={1.8}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          maxLength={50}
          placeholder="Search posts, people, places and tags"
          aria-label="Search posts, people, places and tags"
          className="h-[40px] w-full rounded-[9px] bg-[#F2F3F5] pl-10 pr-10 text-[13px] text-[#262626] placeholder:text-[#888888] outline-none transition focus:bg-white focus:ring-1 focus:ring-[#DBDBDB] md:h-[44px] md:rounded-[10px] md:border md:border-[#E4E4E4] md:bg-white md:placeholder:text-[#999999]"
        />
        {query && (
          <button
            type="button"
            onClick={() => handleQueryChange("")}
            aria-label="Clear explore search"
            className="absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-[#DBDBDB] text-[#555555] transition hover:bg-[#C7C7C7]"
          >
            <X className="h-3 w-3" strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* 4 Filter Chips */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2.5 md:mt-5">
        {FILTER_CHIPS.map((chip) => {
          const isActive = filter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => handleChipClick(chip.id)}
              className={`h-[28px] rounded-full px-4 text-[11px] font-semibold transition ${
                isActive
                  ? "bg-[#E9F4FF] text-[#0077CC]"
                  : "bg-[#F3F4F6] text-[#525252] hover:bg-[#E7E9ED]"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="mt-5 md:mt-6">
        {loading &&
          (filter === "people" ? (
            <UserListSkeleton count={5} />
          ) : (
            <PostGridSkeleton count={8} variant="explore" />
          ))}

        {!loading && error && (
          <ErrorMessage
            variant="card"
            title="Explore unavailable"
            message={error}
            onRetry={() => fetchExplore(filter, debouncedQuery, 1, false)}
          />
        )}

        {!loading && !error && !hasResults && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F2F4] text-[#8A8A8A]">
              {filter === "people" ? (
                <Users className="h-5 w-5" strokeWidth={1.8} />
              ) : (
                <Compass className="h-5 w-5" strokeWidth={1.8} />
              )}
            </div>
            <h2 className="text-sm font-semibold text-[#262626]">No results found</h2>
            <p className="mt-1 max-w-xs text-xs text-[#8A8A8A]">
              {debouncedQuery
                ? `Nothing matched "${debouncedQuery}" in ${FILTER_CHIPS.find((c) => c.id === filter)?.label}.`
                : "Posts shared across snapspace will appear here."}
            </p>
          </div>
        )}

        {!loading && !error && hasResults && (
          <div className="space-y-6">
            {/* Render matching user cards when People filter returns users */}
            {filter === "people" && users.length > 0 && (
              <div className="space-y-3">
                {users.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#E8E8E8] bg-white px-4 py-3"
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
                    <Link
                      href={`/profile/${item.username}`}
                      className="shrink-0 rounded-lg bg-[#EFEFEF] px-3.5 py-1.5 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
                    >
                      View profile
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {/* Render post masonry grid */}
            {posts.length > 0 && <PostGrid posts={posts} variant="explore" />}

            {pagination?.hasMore && (
              <div className="pt-2 text-center">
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
    </div>
  );
}

export default function ExplorePage() {
  return (
    <AppShell title="Explore">
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1040px] px-4 py-6 md:px-6 lg:px-10">
            <PostGridSkeleton count={8} variant="explore" />
          </div>
        }
      >
        <ExploreContent />
      </Suspense>
    </AppShell>
  );
}
