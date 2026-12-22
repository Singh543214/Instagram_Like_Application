"use client";

import { useState } from "react";
import { Check, Link2, Settings } from "lucide-react";
import Avatar from "./Avatar";
import { formatCount } from "@/utils/formatDate";

export default function ProfileHeader({
  profile,
  isOwnProfile,
  onEditClick
}) {
  const [copied, setCopied] = useState(false);

  const handleShareProfile = async () => {
    try {
      const profileUrl = `${window.location.origin}/profile/${profile.username}`;
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const postsCount = profile.postsCount ?? 0;
  const followersCount = profile.followersCount ?? 0;
  const followingCount = profile.followingCount ?? 0;

  return (
    <section className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-12">
      {/* Avatar */}
      <div className="flex items-center gap-5 sm:block sm:shrink-0">
        <div className="sm:hidden">
          <Avatar
            src={profile.profileImage}
            name={profile.fullName}
            username={profile.username}
            size="xl"
          />
        </div>
        <div className="hidden sm:block">
          <Avatar
            src={profile.profileImage}
            name={profile.fullName}
            username={profile.username}
            size="2xl"
          />
        </div>

        {/* Mobile Username & Stats */}
        <div className="min-w-0 flex-1 sm:hidden">
          <h2 className="truncate text-[17px] font-bold text-[#262626]">{profile.username}</h2>
          <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-[#555555]">
            <p>
              <span className="font-bold text-[#262626]">{formatCount(postsCount)}</span> posts
            </p>
            <p>
              <span className="font-bold text-[#262626]">{formatCount(followersCount)}</span>{" "}
              followers
            </p>
            <p>
              <span className="font-bold text-[#262626]">{formatCount(followingCount)}</span>{" "}
              following
            </p>
          </div>
        </div>
      </div>

      {/* Desktop / Details */}
      <div className="min-w-0 flex-1">
        {/* Desktop Username + Actions Row */}
        <div className="hidden flex-wrap items-center gap-3 sm:flex">
          <h2 className="mr-2 text-[23px] font-semibold tracking-tight text-[#262626]">
            {profile.username}
          </h2>

          {isOwnProfile ? (
            <>
              <button
                type="button"
                onClick={onEditClick}
                className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-[#EFEFEF] px-4 text-[13px] font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
              >
                <Settings className="h-3.5 w-3.5" />
                Edit profile
              </button>
              <button
                type="button"
                onClick={handleShareProfile}
                className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-[#EFEFEF] px-4 text-[13px] font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    Share profile
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled
                title="Follow functionality connects in Part 3"
                className="inline-flex h-[34px] cursor-not-allowed items-center rounded-lg bg-[#B2DFFC] px-5 text-[13px] font-semibold text-white"
              >
                Follow
              </button>
              <button
                type="button"
                onClick={handleShareProfile}
                className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-[#EFEFEF] px-4 text-[13px] font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  "Share profile"
                )}
              </button>
            </>
          )}
        </div>

        {/* Desktop Stats */}
        <div className="mt-5 hidden items-center gap-8 text-sm text-[#262626] sm:flex">
          <p>
            <span className="font-bold">{formatCount(postsCount)}</span>{" "}
            <span className="text-[#555555]">posts</span>
          </p>
          <p>
            <span className="font-bold">{formatCount(followersCount)}</span>{" "}
            <span className="text-[#555555]">followers</span>
          </p>
          <p>
            <span className="font-bold">{formatCount(followingCount)}</span>{" "}
            <span className="text-[#555555]">following</span>
          </p>
        </div>

        {/* Name & Bio */}
        <div className="sm:mt-5">
          <p className="text-sm font-bold text-[#262626]">{profile.fullName}</p>
          {profile.bio ? (
            <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-[#555555]">
              {profile.bio}
            </p>
          ) : isOwnProfile ? (
            <p className="mt-1 text-[13px] text-[#8A8A8A]">
              Add a bio to tell people a bit about yourself.
            </p>
          ) : null}
        </div>

        {/* Mobile Actions Row */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:hidden">
          {isOwnProfile ? (
            <>
              <button
                type="button"
                onClick={onEditClick}
                className="flex h-8 items-center justify-center rounded-lg bg-[#EFEFEF] text-[13px] font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
              >
                Edit profile
              </button>
              <button
                type="button"
                onClick={handleShareProfile}
                className="flex h-8 items-center justify-center gap-1 rounded-lg bg-[#EFEFEF] text-[13px] font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
              >
                {copied ? "Copied!" : "Share profile"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled
                title="Follow functionality connects in Part 3"
                className="flex h-8 cursor-not-allowed items-center justify-center rounded-lg bg-[#B2DFFC] text-[13px] font-semibold text-white"
              >
                Follow
              </button>
              <button
                type="button"
                onClick={handleShareProfile}
                className="flex h-8 items-center justify-center rounded-lg bg-[#EFEFEF] text-[13px] font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
              >
                {copied ? "Copied!" : "Share profile"}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

