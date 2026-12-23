"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Compass, Loader2, PlusSquare } from "lucide-react";
import api from "@/services/api";
import AppShell from "@/components/AppShell";
import Avatar from "@/components/Avatar";
import PostCard from "@/components/PostCard";
import ErrorMessage from "@/components/ErrorMessage";
import { PostCardSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";

function HomeContent() {
  const { user } = useAuth();
  const profileHref = user?.username ? `/profile/${user.username}` : "/";

  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const fetchFeed = useCallback(async (page = 1, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError("");

    try {
      const response = await api.get("/posts/feed", {
        params: { page, limit: 10 }
      });
      const data = response?.data?.data;
      const fetchedPosts = data?.posts || [];
      setPosts((prev) => (append ? [...prev, ...fetchedPosts] : fetchedPosts));
      setPagination(data?.pagination || null);
    } catch (err) {
      if (!append) setPosts([]);
      setError(getApiErrorMessage(err, "Unable to load your home feed right now."));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed(1, false);
  }, [fetchFeed]);

  const handleLoadMore = () => {
    if (!pagination?.hasMore || loadingMore) return;
    fetchFeed((pagination.page || 1) + 1, true);
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) =>
      prev.map((item) => (item._id === updatedPost._id ? { ...item, ...updatedPost } : item))
    );
  };

  const handlePostDeleted = (deletedPostId) => {
    setPosts((prev) => prev.filter((item) => item._id !== deletedPostId));
  };

  return (
    <div className="mx-auto flex w-full max-w-[1040px] gap-10 px-0 py-4 sm:px-4 md:px-6 md:py-6 lg:px-10">
      {/* Main Feed Column */}
      <div className="min-w-0 flex-1 max-w-[620px]">
        {loading && (
          <div className="px-4 sm:px-0">
            <PostCardSkeleton count={2} />
          </div>
        )}

        {!loading && error && (
          <div className="px-4 sm:px-0">
            <ErrorMessage
              variant="card"
              title="Feed unavailable"
              message={error}
              onRetry={() => fetchFeed(1, false)}
            />
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="mx-4 flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-14 text-center sm:mx-0">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E9F4FF] text-[#0077CC]">
              <PlusSquare className="h-7 w-7" strokeWidth={1.8} />
            </div>
            <h2 className="text-lg font-bold text-[#262626]">Your feed is quiet</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#777777]">
              Share your first photo or explore what others are posting across snapspace.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/create"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0095F6] px-5 text-sm font-semibold text-white transition hover:bg-[#1877F2]"
              >
                <PlusSquare className="h-4 w-4" />
                Create post
              </Link>
              <Link
                href="/explore"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EFEFEF] px-5 text-sm font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
              >
                <Compass className="h-4 w-4" />
                Explore
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <div className="space-y-5 sm:space-y-6">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onPostUpdated={handlePostUpdated}
                onPostDeleted={handlePostDeleted}
              />
            ))}

            {pagination?.hasMore && (
              <div className="px-4 pt-2 text-center sm:px-0">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EFEFEF] px-6 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4] disabled:opacity-60"
                >
                  {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {loadingMore ? "Loading..." : "Load more posts"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Column (Desktop) */}
      <aside className="hidden w-[300px] shrink-0 lg:block">
        {user && (
          <div className="flex items-center justify-between gap-3">
            <Link href={profileHref} className="flex min-w-0 items-center gap-3.5">
              <Avatar
                src={user.profileImage}
                name={user.fullName}
                username={user.username}
                size="lg"
              />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#262626]">
                  {user.fullName}
                </p>
                <p className="truncate text-[11px] text-[#8A8A8A]">
                  @{user.username} · Your account
                </p>
              </div>
            </Link>
          </div>
        )}

        <div className="mt-8">
          <h3 className="text-[13px] font-bold text-[#777777]">Suggested for you</h3>
          <div className="mt-3 rounded-xl border border-[#E8E8E8] bg-white px-4 py-5 text-xs leading-relaxed text-[#8A8A8A]">
            Follow suggestions connect once the Follow module lands in <strong>Part 3</strong>.
            In the meantime, you can{" "}
            <Link href="/search" className="font-semibold text-[#0095F6] hover:underline">
              search users
            </Link>{" "}
            or{" "}
            <Link href="/explore" className="font-semibold text-[#0095F6] hover:underline">
              explore posts
            </Link>
            .
          </div>
        </div>

        <p className="mt-8 text-[10px] font-medium tracking-wider text-[#B0B0B0]">
          © 2026 SNAPSPACE
        </p>
      </aside>
    </div>
  );
}

export default function HomePage() {
  return (
    <AppShell title="Home" showSearch>
      <HomeContent />
    </AppShell>
  );
}
