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
import ErrorMessage from "@/components/ErrorMessage";
import { PostGridSkeleton, ProfileSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";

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

  // User posts state (Part 2)
  const [posts, setPosts] = useState([]);
  const [postsPagination, setPostsPagination] = useState(null);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsLoadingMore, setPostsLoadingMore] = useState(false);
  const [postsError, setPostsError] = useState("");

  const isOwnProfile = Boolean(
    currentUser &&
      profile &&
      (currentUser._id === profile._id ||
        currentUser.username?.toLowerCase() === profile.username?.toLowerCase())
  );

  const fetchUserPosts = useCallback(async (userId, page = 1, append = false) => {
    if (!userId) return;
    if (append) {
      setPostsLoadingMore(true);
    } else {
      setPostsLoading(true);
    }
    setPostsError("");

    try {
      const response = await api.get(`/posts/user/${encodeURIComponent(userId)}`, {
        params: { page, limit: 12 }
      });
      const data = response?.data?.data || {};
      const fetchedPosts = data.posts || [];
      setPosts((prev) => (append ? [...prev, ...fetchedPosts] : fetchedPosts));
      setPostsPagination(data.pagination || null);

      if (typeof data.pagination?.total === "number") {
        setProfile((prev) =>
          prev && prev._id === userId ? { ...prev, postsCount: data.pagination.total } : prev
        );
      }
    } catch (err) {
      if (!append) setPosts([]);
      setPostsError(getApiErrorMessage(err, "Unable to load posts right now."));
    } finally {
      setPostsLoading(false);
      setPostsLoadingMore(false);
    }
  }, []);

  const fetchProfile = useCallback(async () => {
    if (!usernameParam) return;
    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/users/username/${encodeURIComponent(usernameParam)}`);
      const fetched = response?.data?.data?.user ?? null;
      setProfile(fetched);
      setActiveTab("posts");
      if (fetched?._id) {
        fetchUserPosts(fetched._id, 1, false);
      }
    } catch (err) {
      setProfile(null);
      setError(getApiErrorMessage(err, "Unable to load this profile."));
    } finally {
      setLoading(false);
    }
  }, [usernameParam, fetchUserPosts]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleLoadMorePosts = () => {
    if (!profile?._id || !postsPagination?.hasMore || postsLoadingMore) return;
    fetchUserPosts(profile._id, (postsPagination.page || 1) + 1, true);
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

  const renderTabContent = () => {
    if (activeTab === "posts") {
      if (postsLoading) {
        return <PostGridSkeleton count={6} variant="profile" />;
      }

      if (postsError) {
        return (
          <ErrorMessage
            variant="card"
            title="Could not load posts"
            message={postsError}
            onRetry={() => fetchUserPosts(profile._id, 1, false)}
          />
        );
      }

      if (posts.length === 0) {
        return (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-16 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#E7E7E7] text-[#8A8A8A]">
              <Camera className="h-6 w-6" strokeWidth={1.6} />
            </div>
            <h3 className="text-base font-bold text-[#262626]">No posts yet</h3>
            <p className="mt-1 max-w-sm text-xs text-[#8A8A8A]">
              {isOwnProfile
                ? "When you share photos, they will appear on your profile."
                : `When @${profile.username} shares photos, they will appear here.`}
            </p>
            {isOwnProfile && (
              <Link
                href="/create"
                className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0095F6] px-4 text-xs font-semibold text-white transition hover:bg-[#1877F2]"
              >
                <PlusSquare className="h-4 w-4" />
                Share your first photo
              </Link>
            )}
          </div>
        );
      }

      return (
        <div className="space-y-6">
          <PostGrid posts={posts} variant="profile" />
          {postsPagination?.hasMore && (
            <div className="text-center">
              <button
                type="button"
                onClick={handleLoadMorePosts}
                disabled={postsLoadingMore}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EFEFEF] px-6 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4] disabled:opacity-60"
              >
                {postsLoadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {postsLoadingMore ? "Loading..." : "Load more posts"}
              </button>
            </div>
          )}
        </div>
      );
    }

    const placeholder =
      activeTab === "saved"
        ? {
            icon: Bookmark,
            title: "No saved posts",
            description: "Bookmark posts you love to revisit them here (coming in Part 3)."
          }
        : {
            icon: Heart,
            title: "No liked posts",
            description: "Posts you like will be collected here (coming in Part 3)."
          };

    const PlaceholderIcon = placeholder.icon;

    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-16 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#E7E7E7] text-[#8A8A8A]">
          <PlaceholderIcon className="h-6 w-6" strokeWidth={1.6} />
        </div>
        <h3 className="text-base font-bold text-[#262626]">{placeholder.title}</h3>
        <p className="mt-1 max-w-sm text-xs text-[#8A8A8A]">{placeholder.description}</p>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[935px] bg-white px-4 py-6 sm:bg-transparent sm:px-6 lg:px-10 lg:py-8">
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        onEditClick={() => setIsEditOpen(true)}
      />

      <ProfileTabs
        activeTab={activeTab}
        onChange={setActiveTab}
        isOwnProfile={isOwnProfile}
      />

      {renderTabContent()}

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
