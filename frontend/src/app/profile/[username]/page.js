"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Bookmark, Camera, Heart } from "lucide-react";
import api from "@/services/api";
import AppShell from "@/components/AppShell";
import ProfileHeader from "@/components/ProfileHeader";
import ProfileTabs from "@/components/ProfileTabs";
import EditProfileModal from "@/components/EditProfileModal";
import ErrorMessage from "@/components/ErrorMessage";
import { ProfileSkeleton } from "@/components/LoadingSkeleton";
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

  const isOwnProfile = Boolean(
    currentUser &&
      profile &&
      (currentUser._id === profile._id ||
        currentUser.username?.toLowerCase() === profile.username?.toLowerCase())
  );

  const fetchProfile = useCallback(async () => {
    if (!usernameParam) return;
    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/users/username/${encodeURIComponent(usernameParam)}`);
      const fetched = response?.data?.data?.user ?? null;
      setProfile(fetched);
      setActiveTab("posts");
    } catch (err) {
      setProfile(null);
      setError(getApiErrorMessage(err, "Unable to load this profile."));
    } finally {
      setLoading(false);
    }
  }, [usernameParam]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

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

  const emptyStateByTab = {
    posts: {
      icon: Camera,
      title: "No posts yet",
      description: isOwnProfile
        ? "Photos you share will appear here once posting is added in Part 2."
        : `When @${profile.username} shares photos, they will appear here.`
    },
    saved: {
      icon: Bookmark,
      title: "No saved posts",
      description: "Bookmark posts you love to revisit them here (coming in Part 3)."
    },
    liked: {
      icon: Heart,
      title: "No liked posts",
      description: "Posts you like will be collected here (coming in Part 3)."
    }
  };

  const activeEmpty = emptyStateByTab[activeTab] || emptyStateByTab.posts;
  const EmptyIcon = activeEmpty.icon;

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

      <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-16 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#E7E7E7] text-[#8A8A8A]">
          <EmptyIcon className="h-6 w-6" strokeWidth={1.6} />
        </div>
        <h3 className="text-base font-bold text-[#262626]">{activeEmpty.title}</h3>
        <p className="mt-1 max-w-sm text-xs text-[#8A8A8A]">{activeEmpty.description}</p>
      </div>

      {isOwnProfile && (
        <EditProfileModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          profile={profile}
          onProfileUpdated={(updated) => setProfile(updated)}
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

