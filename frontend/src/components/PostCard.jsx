"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Edit3,
  Link2,
  Loader2,
  MoreHorizontal,
  Trash2
} from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatRelativeTime } from "@/utils/formatDate";
import { LIMITS } from "@/utils/validators";
import { getPostAuthor, isPostOwner, parseCaptionTokens } from "@/utils/postHelpers";
import Avatar from "./Avatar";
import EditPostModal from "./EditPostModal";
import PostActions from "./PostActions";

export default function PostCard({ post, onPostUpdated, onPostDeleted }) {
  const { user } = useAuth();
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null); // "edit" | "delete" | null
  const [quickComment, setQuickComment] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [commentCount, setCommentCount] = useState(Number(post.commentCount) || 0);

  useEffect(() => {
    setCommentCount(Number(post.commentCount) || 0);
  }, [post._id, post.commentCount]);

  const author = getPostAuthor(post);
  const owner = isPostOwner(post, user);
  const username = author?.username || "snapspace";
  const fullName = author?.fullName || username;
  const profileHref = author?.username ? `/profile/${author.username}` : "#";
  const postHref = `/post/${post._id}`;
  const relativeTime = formatRelativeTime(post.createdAt);
  const captionTokens = parseCaptionTokens(post.caption);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}${postHref}`;
      await navigator.clipboard.writeText(url);
      setMenuOpen(false);
    } catch {
      setMenuOpen(false);
    }
  };

  const handleQuickComment = async (event) => {
    event.preventDefault();
    const trimmed = quickComment.trim();
    if (!trimmed || commentBusy) return;
    if (trimmed.length > LIMITS.commentMax) {
      setCommentError(`Comment must not exceed ${LIMITS.commentMax.toLocaleString()} characters.`);
      return;
    }

    setCommentBusy(true);
    setCommentError("");
    try {
      await api.post(`/posts/${encodeURIComponent(post._id)}/comments`, {
        text: trimmed
      });
      const nextCount = commentCount + 1;
      setCommentCount(nextCount);
      setQuickComment("");
      onPostUpdated?.({ ...post, commentCount: nextCount });
    } catch (err) {
      setCommentError(getApiErrorMessage(err, "Could not post comment."));
    } finally {
      setCommentBusy(false);
    }
  };

  return (
    <article className="overflow-hidden border-y border-[#E7E7E7] bg-white sm:rounded-xl sm:border sm:border-[#E8E8E8]">
      {/* Post Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <Link href={profileHref} className="flex min-w-0 items-center gap-3">
          <Avatar
            src={author?.profileImage}
            name={fullName}
            username={username}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-[#262626]">{username}</p>
            {(post.location || relativeTime) && (
              <p className="truncate text-[11px] text-[#8A8A8A]">
                {[post.location, relativeTime].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </Link>

        {/* Options menu */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Post options"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#555555] transition hover:bg-[#F3F4F6] hover:text-[#262626]"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-9 z-20 w-44 overflow-hidden rounded-xl border border-[#E4E4E4] bg-white py-1 shadow-lg">
              {owner && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setModalMode("edit");
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#262626] transition hover:bg-[#F7F8FA]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setModalMode("delete");
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete post
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#262626] transition hover:bg-[#F7F8FA]"
              >
                <Link2 className="h-3.5 w-3.5" />
                Copy link
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Post Image */}
      <Link
        href={postHref}
        className="flex w-full items-center justify-center overflow-hidden bg-[#F4F6F8]"
      >
        <Image
          src={post.image}
          alt={post.altText || post.caption || `Post by ${username}`}
          width={1200}
          height={1200}
          sizes="(max-width: 640px) 100vw, 620px"
          className="h-auto max-h-[680px] w-full object-contain"
        />
      </Link>

      {/* Action Row */}
      <div className="px-4 pt-3 pb-4">
        <PostActions
          post={post}
          onPostUpdated={onPostUpdated}
          commentHref={postHref}
        />

        {/* Caption with clickable #hashtags */}
        {post.caption && (
          <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-[#262626]">
            <Link href={profileHref} className="mr-1.5 font-bold hover:underline">
              {username}
            </Link>
            {captionTokens.map((token) =>
              token.type === "hashtag" ? (
                <Link
                  key={token.key}
                  href={`/explore?filter=tags&q=${encodeURIComponent(token.tag)}`}
                  className="font-medium text-[#0077CC] hover:underline"
                >
                  {token.value}
                </Link>
              ) : (
                <span key={token.key}>{token.value}</span>
              )
            )}
          </p>
        )}

        {/* View post details / comments link */}
        <Link
          href={postHref}
          className="mt-2 block text-xs text-[#8A8A8A] transition hover:text-[#555555]"
        >
          {commentCount > 0
            ? `View all ${commentCount} ${commentCount === 1 ? "comment" : "comments"}`
            : "View post details"}
        </Link>

        {/* Quick inline comment input */}
        <form onSubmit={handleQuickComment} className="mt-2.5 flex items-center gap-2 border-t border-[#F1F2F4] pt-2.5">
          <input
            type="text"
            value={quickComment}
            onChange={(e) => setQuickComment(e.target.value)}
            maxLength={LIMITS.commentMax}
            disabled={commentBusy}
            placeholder="Add a comment…"
            aria-label="Add a comment"
            className="min-w-0 flex-1 bg-transparent text-xs text-[#262626] placeholder:text-[#A0A0A0] outline-none"
          />
          {quickComment.trim().length > 0 && (
            <button
              type="submit"
              disabled={commentBusy}
              className="shrink-0 text-xs font-bold text-[#0095F6] transition hover:text-[#1877F2] disabled:opacity-60"
            >
              {commentBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Post"}
            </button>
          )}
        </form>
        {commentError && <p className="mt-1 text-[11px] text-red-600">{commentError}</p>}
      </div>

      {owner && (
        <EditPostModal
          isOpen={Boolean(modalMode)}
          initialMode={modalMode || "edit"}
          onClose={() => setModalMode(null)}
          post={post}
          onPostUpdated={onPostUpdated}
          onPostDeleted={onPostDeleted}
        />
      )}
    </article>
  );
}
