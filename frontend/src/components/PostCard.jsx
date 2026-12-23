"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Bookmark,
  Check,
  Edit3,
  Heart,
  Link2,
  MessageCircle,
  MoreHorizontal,
  Send,
  Trash2
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatRelativeTime } from "@/utils/formatDate";
import { getPostAuthor, isPostOwner, parseCaptionTokens } from "@/utils/postHelpers";
import Avatar from "./Avatar";
import EditPostModal from "./EditPostModal";

export default function PostCard({ post, onPostUpdated, onPostDeleted }) {
  const { user } = useAuth();
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null); // "edit" | "delete" | null
  const [copied, setCopied] = useState(false);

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
      setCopied(true);
      setMenuOpen(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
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
        className="relative block aspect-square w-full overflow-hidden bg-[#E8E2DC] sm:aspect-[4/3]"
      >
        <Image
          src={post.image}
          alt={post.altText || post.caption || `Post by ${username}`}
          fill
          sizes="(max-width: 640px) 100vw, 620px"
          className="object-cover"
        />
      </Link>

      {/* Action Row (Like/Save/Comment mutate in Part 3; Share copy-link active now) */}
      <div className="px-4 pt-3 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-[#262626]">
            <button
              type="button"
              disabled
              title="Likes connect in Part 3"
              aria-label="Like (coming in Part 3)"
              className="cursor-not-allowed text-[#262626]/70"
            >
              <Heart className="h-[22px] w-[22px]" strokeWidth={1.8} />
            </button>
            <Link
              href={postHref}
              aria-label="View post comments"
              className="text-[#262626] transition hover:text-[#555555]"
            >
              <MessageCircle className="h-[22px] w-[22px]" strokeWidth={1.8} />
            </Link>
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Copy post link"
              className="inline-flex items-center gap-1 text-[#262626] transition hover:text-[#555555]"
            >
              {copied ? (
                <Check className="h-[20px] w-[20px] text-emerald-600" strokeWidth={2.2} />
              ) : (
                <Send className="h-[20px] w-[20px]" strokeWidth={1.8} />
              )}
            </button>
          </div>

          <button
            type="button"
            disabled
            title="Bookmarks connect in Part 3"
            aria-label="Save (coming in Part 3)"
            className="cursor-not-allowed text-[#262626]/70"
          >
            <Bookmark className="h-[22px] w-[22px]" strokeWidth={1.8} />
          </button>
        </div>

        {/* Likes summary if provided by backend */}
        {typeof post.likeCount === "number" && post.likeCount > 0 && (
          <p className="mt-2.5 text-xs font-bold text-[#262626]">
            {post.likedByPreview
              ? `Liked by ${post.likedByPreview} and ${Math.max(post.likeCount - 1, 0)} others`
              : `${post.likeCount} ${post.likeCount === 1 ? "like" : "likes"}`}
          </p>
        )}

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
          {typeof post.commentCount === "number" && post.commentCount > 0
            ? `View all ${post.commentCount} comments`
            : "View post details"}
        </Link>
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
