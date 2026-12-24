"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Check, Heart, MessageCircle, Send } from "lucide-react";
import api from "@/services/api";
import { getApiErrorMessage } from "@/utils/apiError";
import UserListModal from "./UserListModal";

export default function PostActions({
  post,
  onPostUpdated,
  commentHref,
  onCommentClick,
  showCopiedLabel = false
}) {
  const [isLiked, setIsLiked] = useState(Boolean(post?.isLiked));
  const [likeCount, setLikeCount] = useState(Number(post?.likeCount) || 0);
  const [isSaved, setIsSaved] = useState(Boolean(post?.isSaved));
  const [likedByPreview, setLikedByPreview] = useState(post?.likedByPreview || "");

  const [likeBusy, setLikeBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState("");
  const [likersOpen, setLikersOpen] = useState(false);

  useEffect(() => {
    setIsLiked(Boolean(post?.isLiked));
    setLikeCount(Number(post?.likeCount) || 0);
    setIsSaved(Boolean(post?.isSaved));
    setLikedByPreview(post?.likedByPreview || "");
  }, [post?._id, post?.isLiked, post?.likeCount, post?.isSaved, post?.likedByPreview]);

  if (!post?._id) return null;

  const handleToggleLike = async () => {
    if (likeBusy) return;
    const prevLiked = isLiked;
    const prevCount = likeCount;
    const nextLiked = !prevLiked;
    const optimisticCount = Math.max(prevCount + (nextLiked ? 1 : -1), 0);

    setLikeBusy(true);
    setActionError("");
    setIsLiked(nextLiked);
    setLikeCount(optimisticCount);

    try {
      const response = nextLiked
        ? await api.post(`/posts/${encodeURIComponent(post._id)}/like`)
        : await api.delete(`/posts/${encodeURIComponent(post._id)}/like`);

      const data = response?.data?.data || {};
      const confirmedLiked =
        typeof data.isLiked === "boolean" ? data.isLiked : nextLiked;
      const confirmedCount =
        typeof data.likeCount === "number" ? data.likeCount : optimisticCount;
      const confirmedPreview =
        data.likedByPreview !== undefined ? data.likedByPreview : likedByPreview;

      setIsLiked(confirmedLiked);
      setLikeCount(confirmedCount);
      setLikedByPreview(confirmedPreview || "");
      onPostUpdated?.({
        ...post,
        isLiked: confirmedLiked,
        likeCount: confirmedCount,
        likedByPreview: confirmedPreview || ""
      });
    } catch (err) {
      setIsLiked(prevLiked);
      setLikeCount(prevCount);
      setActionError(getApiErrorMessage(err, "Could not update like."));
    } finally {
      setLikeBusy(false);
    }
  };

  const handleToggleSave = async () => {
    if (saveBusy) return;
    const prevSaved = isSaved;
    const nextSaved = !prevSaved;

    setSaveBusy(true);
    setActionError("");
    setIsSaved(nextSaved);

    try {
      const response = nextSaved
        ? await api.post(`/posts/${encodeURIComponent(post._id)}/save`)
        : await api.delete(`/posts/${encodeURIComponent(post._id)}/save`);

      const data = response?.data?.data || {};
      const confirmedSaved =
        typeof data.isSaved === "boolean" ? data.isSaved : nextSaved;

      setIsSaved(confirmedSaved);
      onPostUpdated?.({ ...post, isSaved: confirmedSaved });
    } catch (err) {
      setIsSaved(prevSaved);
      setActionError(getApiErrorMessage(err, "Could not update bookmark."));
    } finally {
      setSaveBusy(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}/post/${post._id}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      {/* Icons Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-[#262626]">
          <button
            type="button"
            onClick={handleToggleLike}
            disabled={likeBusy}
            aria-label={isLiked ? "Unlike post" : "Like post"}
            aria-pressed={isLiked}
            className="transition active:scale-90 disabled:opacity-70"
          >
            <Heart
              className={`h-[22px] w-[22px] transition ${
                isLiked ? "fill-[#ED4956] text-[#ED4956]" : "text-[#262626] hover:text-[#555555]"
              }`}
              strokeWidth={1.8}
            />
          </button>

          {onCommentClick ? (
            <button
              type="button"
              onClick={onCommentClick}
              aria-label="Comment on post"
              className="text-[#262626] transition hover:text-[#555555]"
            >
              <MessageCircle className="h-[22px] w-[22px]" strokeWidth={1.8} />
            </button>
          ) : (
            <Link
              href={commentHref || `/post/${post._id}`}
              aria-label="View post comments"
              className="text-[#262626] transition hover:text-[#555555]"
            >
              <MessageCircle className="h-[22px] w-[22px]" strokeWidth={1.8} />
            </Link>
          )}

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Copy post link"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#262626] transition hover:text-[#555555]"
          >
            {copied ? (
              <>
                <Check className="h-[19px] w-[19px] text-emerald-600" strokeWidth={2.2} />
                {showCopiedLabel && <span className="text-emerald-600">Copied!</span>}
              </>
            ) : (
              <Send className="h-[20px] w-[20px]" strokeWidth={1.8} />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleSave}
          disabled={saveBusy}
          aria-label={isSaved ? "Remove bookmark" : "Save post"}
          aria-pressed={isSaved}
          className="text-[#262626] transition active:scale-90 disabled:opacity-70"
        >
          <Bookmark
            className={`h-[22px] w-[22px] transition ${
              isSaved ? "fill-[#262626] text-[#262626]" : "text-[#262626] hover:text-[#555555]"
            }`}
            strokeWidth={1.8}
          />
        </button>
      </div>

      {/* Inline error */}
      {actionError && <p className="mt-1.5 text-[11px] text-red-600">{actionError}</p>}

      {/* Likes Summary */}
      {likeCount > 0 && (
        <button
          type="button"
          onClick={() => setLikersOpen(true)}
          className="mt-2.5 block text-left text-xs font-bold text-[#262626] hover:underline"
        >
          {likedByPreview && likeCount > 1
            ? `Liked by ${likedByPreview} and ${likeCount - 1} ${
                likeCount - 1 === 1 ? "other" : "others"
              }`
            : `${likeCount} ${likeCount === 1 ? "like" : "likes"}`}
        </button>
      )}

      <UserListModal
        isOpen={likersOpen}
        onClose={() => setLikersOpen(false)}
        mode="likers"
        targetId={post._id}
      />
    </div>
  );
}
