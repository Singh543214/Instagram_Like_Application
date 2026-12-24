"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Bookmark, Camera, Heart, Loader2, PlusSquare } from "lucide-react";
import api from "@/services/api";
import AppShell from "@/components/AppShell";
import ProfileHeader from "@/components/ProfileHeader";
import ProfileTabs from "@/components/ProfileTabs";
import PostGrid from "@/components/PostGrid";
import EditProfileModal from "@/components/EditProfileModal";
import UserListModal from "@/components/UserListModal";
import ErrorMessage from "@/components/ErrorMessage";
import { PostGridSkeleton, ProfileSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";

function normalizePostCollection(rawList = []) {
  return rawList
    .map((item) => {
      if (!item) return null;
      if (item.postId && typeof item.postId === "object") return item.postId;
      if (item.post && typeof item.post === "object") return item.post;
      return item;
    })
    .filter((post) => post?._id && post?.image);
}

function ProfileContent() {
  const params = useParams();
  const usernameParam = Array.isArray(params?.username)
    ? params.username[0]
    : params?.username || "";

  const { user: currentUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("posts");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [listModalMode, setListModalMode] = useState(null); // "followers" | "following" | null

  // Per-tab post collections
  const [tabData, setTabData] = useState({
    posts: { items: [], pagination: null, loading: false, loadingMore: false, error: "", loaded: false },
    saved: { items: [], pagination: null, loading: false, loadingMore: false, error: "", loaded: false },
    liked: { items: [], pagination: null, loading: false, loadingMore: false, error: "", loaded: false }
  });

  const isOwnProfile = Boolean(
    currentUser &&
      profile &&
      (currentUser._id === profile._id ||
        currentUser.username?.toLowerCase() === profile.username?.toLowerCase())
  );

  const fetchTabPosts = useCallback(async (tab, userId, page = 1, append = false) => {
    if (!userId && tab === "posts") return;

    setTabData((prev) => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        loading: !append,
        loadingMore: append,
        error: ""
      }
    }));

    const endpoint =
      tab === "posts"
        ? `/posts/user/${encodeURIComponent(userId)}`
        : tab === "saved"
          ? "/users/me/saved-posts"
          : "/users/me/liked-posts";

    try {
      const response = await api.get(endpoint, {
        params: { page, limit: 12 }
      });
      const data = response?.data?.data || {};
      const rawItems = data.posts || data.savedPosts || data.likedPosts || [];
      const normalized = normalizePostCollection(rawItems);

      setTabData((prev) => ({
        ...prev,
        [tab]: {
          items: append ? [...prev[tab].items, ...normalized] : normalized,
          pagination: data.pagination || null,
          loading: false,
          loadingMore: false,
          error: "",
          loaded: true
        }
      }));

      if (tab === "posts" && typeof data.pagination?.total === "number") {
        setProfile((prev) =>
          prev && prev._id === userId ? { ...prev, postsCount: data.pagination.total } : prev
        );
      }
    } catch (err) {
      setTabData((prev) => ({
        ...prev,
        [tab]: {
          ...prev[tab],
          items: append ? prev[tab].items : [],
          loading: false,
          loadingMore: false,
          error: getApiErrorMessage(err, `Unable to load ${tab} posts right now.`),
          loaded: false
        }
      }));
    }
  }, []);

  const fetchProfile = useCallback(async () => {
    if (!usernameParam) return;
    setLoading(true);
    setError("");
    setTabData({
      posts: { items: [], pagination: null, loading: false, loadingMore: false, error: "", loaded: false },
      saved: { items: [], pagination: null, loading: false, loadingMore: false, error: "", loaded: false },
      liked: { items: [], pagination: null, loading: false, loadingMore: false, error: "", loaded: false }
    });

    try {
      const response = await api.get(`/users/username/${encodeURIComponent(usernameParam)}`);
      const fetched = response?.data?.data?.user ?? null;
      let enriched = fetched;

      // Fallback follow-status check if not embedded in profile response
      if (
        fetched?._id &&
        currentUser?._id &&
        String(fetched._id) !== String(currentUser._id) &&
        typeof fetched.isFollowing !== "boolean"
      ) {
        try {
          const statusRes = await api.get(
            `/users/${encodeURIComponent(fetched._id)}/follow-status`
          );
          if (typeof statusRes?.data?.data?.isFollowing === "boolean") {
            enriched = { ...fetched, isFollowing: statusRes.data.data.isFollowing };
          }
        } catch {
          // Non-fatal fallback; keep profile loaded
        }
      }

      setProfile(enriched);
      setActiveTab("posts");
      if (enriched?._id) {
        fetchTabPosts("posts", enriched._id, 1, false);
      }
    } catch (err) {
      setProfile(null);
      setError(getApiErrorMessage(err, "Unable to load this profile."));
    } finally {
      setLoading(false);
    }
  }, [usernameParam, currentUser?._id, fetchTabPosts]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    if (!tabData[nextTab]?.loaded && !tabData[nextTab]?.loading && profile?._id) {
      fetchTabPosts(nextTab, profile._id, 1, false);
    }
  };

  const handleFollowToggle = (isFollowing, data) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const nextFollowers =
        typeof data?.followersCount === "number"
          ? data.followersCount
          : Math.max((prev.followersCount ?? 0) + (isFollowing ? 1 : -1), 0);
      return {
        ...prev,
        isFollowing,
        followersCount: nextFollowers
      };
    });
  };

  const handleLoadMore = () => {
    const current = tabData[activeTab];
    if (!profile?._id || !current?.pagination?.hasMore || current.loadingMore) return;
    fetchTabPosts(activeTab, profile._id, (current.pagination.page || 1) + 1, true);
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error || !profile) {
    return (
      <div className="mx-auto w-full max-w-[600px] px-4 py-12">
        <ErrorMessage
          variant="card"
          title="Profile unavailable"
          message={error || "This user does not exist."}
          onRetry={fetchProfile}
        />
      </div>
    );
  }

  const currentTabState = tabData[activeTab] || tabData.posts;

  const emptyConfig = {
    posts: {
      icon: Camera,
      title: "No posts yet",
      description: isOwnProfile
        ? "When you share photos, they will appear on your profile."
        : `When @${profile.username} shares photos, they will appear here.`,
      showCta: isOwnProfile
    },
    saved: {
      icon: Bookmark,
      title: "No saved posts",
      description: "Only you can see posts you've bookmarked. Save posts you want to revisit.",
      showCta: false
    },
    liked: {
      icon: Heart,
      title: "No liked posts",
      description: "Posts you like will be collected here for easy access.",
      showCta: false
    }
  };

  const activeEmpty = emptyConfig[activeTab] || emptyConfig.posts;
  const EmptyIcon = activeEmpty.icon;

  return (
    <div className="mx-auto w-full max-w-[935px] bg-white px-4 py-6 sm:bg-transparent sm:px-6 lg:px-10 lg:py-8">
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        onEditClick={() => setIsEditOpen(true)}
        onFollowToggle={handleFollowToggle}
        onOpenUserList={(mode) => setListModalMode(mode)}
      />

      <ProfileTabs
        activeTab={activeTab}
        onChange={handleTabChange}
        isOwnProfile={isOwnProfile}
      />

      {currentTabState.loading && <PostGridSkeleton count={6} variant="profile" />}

      {!currentTabState.loading && currentTabState.error && (
        <ErrorMessage
          variant="card"
          title={`Could not load ${activeTab} posts`}
          message={currentTabState.error}
          onRetry={() => fetchTabPosts(activeTab, profile._id, 1, false)}
        />
      )}

      {!currentTabState.loading &&
        !currentTabState.error &&
        currentTabState.items.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-16 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#E7E7E7] text-[#8A8A8A]">
              <EmptyIcon className="h-6 w-6" strokeWidth={1.6} />
            </div>
            <h3 className="text-base font-bold text-[#262626]">{activeEmpty.title}</h3>
            <p className="mt-1 max-w-sm text-xs text-[#8A8A8A]">{activeEmpty.description}</p>
            {activeEmpty.showCta && (
              <Link
                href="/create"
                className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0095F6] px-4 text-xs font-semibold text-white transition hover:bg-[#1877F2]"
              >
                <PlusSquare className="h-4 w-4" />
                Share your first photo
              </Link>
            )}
          </div>
        )}

      {!currentTabState.loading &&
        !currentTabState.error &&
        currentTabState.items.length > 0 && (
          <div className="space-y-6">
            <PostGrid posts={currentTabState.items} variant="profile" />
            {currentTabState.pagination?.hasMore && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={currentTabState.loadingMore}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EFEFEF] px-6 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4] disabled:opacity-60"
                >
                  {currentTabState.loadingMore && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {currentTabState.loadingMore ? "Loading..." : "Load more posts"}
                </button>
              </div>
            )}
          </div>
        )}

      {isOwnProfile && (
        <EditProfileModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          profile={profile}
          onProfileUpdated={(updated) =>
            setProfile((prev) => ({ ...prev, ...updated }))
          }
        />
      )}

      <UserListModal
        isOpen={Boolean(listModalMode)}
        onClose={() => setListModalMode(null)}
        mode={listModalMode || "followers"}
        targetId={profile._id}
      />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AppShell title="Profile" showMobileLogout>
      <ProfileContent />
    </AppShell>
  );
}
