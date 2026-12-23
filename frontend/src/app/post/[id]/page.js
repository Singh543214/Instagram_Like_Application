"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Edit3,
  Heart,
  Link2,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Send,
  Trash2
} from "lucide-react";
import api from "@/services/api";
import AppShell from "@/components/AppShell";
import Avatar from "@/components/Avatar";
import EditPostModal from "@/components/EditPostModal";
import ErrorMessage from "@/components/ErrorMessage";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatRelativeTime } from "@/utils/formatDate";
import { getPostAuthor, isPostOwner, parseCaptionTokens } from "@/utils/postHelpers";

function PostDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const menuRef = useRef(null);

  const postId = Array.isArray(params?.id) ? params.id[0] : params?.id || "";

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null); // "edit" | "delete" | null
  const [copied, setCopied] = useState(false);

  const fetchPost = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/posts/${encodeURIComponent(postId)}`);
      const fetched = response?.data?.data?.post ?? null;
      setPost(fetched);
    } catch (err) {
      setPost(null);
      setError(getApiErrorMessage(err, "Unable to load this post."));
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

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
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setMenuOpen(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-6 md:px-6 lg:px-10">
        <div className="grid overflow-hidden rounded-xl border border-[#E8E8E8] bg-white lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="aspect-square animate-pulse bg-[#EFEFEF]" />
          <div className="space-y-4 p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-full bg-[#EFEFEF]" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-28 animate-pulse rounded bg-[#EFEFEF]" />
                <div className="h-2.5 w-20 animate-pulse rounded bg-[#F3F4F6]" />
              </div>
            </div>
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#EFEFEF]" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-[#F3F4F6]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto w-full max-w-[600px] px-4 py-12">
        <ErrorMessage
          variant="card"
          title="Post unavailable"
          message={error || "This post could not be found."}
          onRetry={fetchPost}
        />
      </div>
    );
  }

  const author = getPostAuthor(post);
  const owner = isPostOwner(post, user);
  const username = author?.username || "snapspace";
  const fullName = author?.fullName || username;
  const profileHref = author?.username ? `/profile/${author.username}` : "#";
  const captionTokens = parseCaptionTokens(post.caption);
  const relativeTime = formatRelativeTime(post.createdAt);

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 py-4 md:px-6 lg:px-10 lg:py-6">
      {/* Back button */}
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#555555] transition hover:text-[#262626]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-[#E8E8E8] bg-white lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left: Full Image */}
        <div className="relative aspect-square w-full bg-[#111111] lg:min-h-[540px]">
          <Image
            src={post.image}
            alt={post.altText || post.caption || `Post by ${username}`}
            fill
            sizes="(max-width: 1024px) 100vw, 600px"
            className="object-contain"
            priority
          />
        </div>

        {/* Right: Metadata, Actions & Comments slot */}
        <div className="flex flex-col border-t border-[#E7E7E7] lg:border-l lg:border-t-0">
          {/* Author header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#E7E7E7] px-4 py-3.5">
            <Link href={profileHref} className="flex min-w-0 items-center gap-3">
              <Avatar
                src={author?.profileImage}
                name={fullName}
                username={username}
                size="sm"
              />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#262626]">{username}</p>
                {post.location && (
                  <p className="inline-flex max-w-full items-center gap-1 truncate text-[11px] text-[#8A8A8A]">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{post.location}</span>
                  </p>
                )}
              </div>
            </Link>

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

          {/* Caption & Comments placeholder area */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {post.caption && (
              <div className="flex items-start gap-3">
                <Link href={profileHref} className="shrink-0">
                  <Avatar
                    src={author?.profileImage}
                    name={fullName}
                    username={username}
                    size="xs"
                  />
                </Link>
                <div className="min-w-0">
                  <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[#262626]">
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
                  {relativeTime && (
                    <p className="mt-1.5 text-[11px] text-[#8A8A8A]">{relativeTime}</p>
                  )}
                </div>
              </div>
            )}

            {post.altText && (
              <div className="rounded-lg bg-[#F7F8FA] px-3 py-2 text-[11px] text-[#777777]">
                <span className="font-semibold text-[#555555]">Alt text:</span> {post.altText}
              </div>
            )}

            {/* Part 3 comments mount area */}
            <div className="rounded-xl border border-dashed border-[#E4E4E4] bg-[#FAFAFA] px-4 py-6 text-center text-xs text-[#8A8A8A]">
              Comments CRUD connects here in <strong>Part 3</strong>.
            </div>
          </div>

          {/* Actions footer */}
          <div className="border-t border-[#E7E7E7] px-4 py-3">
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
                <button
                  type="button"
                  disabled
                  title="Comments connect in Part 3"
                  aria-label="Comment (coming in Part 3)"
                  className="cursor-not-allowed text-[#262626]/70"
                >
                  <MessageCircle className="h-[22px] w-[22px]" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  aria-label="Copy post link"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#262626] transition hover:text-[#555555]"
                >
                  {copied ? (
                    <>
                      <Check className="h-[18px] w-[18px] text-emerald-600" strokeWidth={2.2} />
                      <span className="text-emerald-600">Copied!</span>
                    </>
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

            {typeof post.likeCount === "number" && (
              <p className="mt-2.5 text-xs font-bold text-[#262626]">
                {post.likeCount} {post.likeCount === 1 ? "like" : "likes"}
              </p>
            )}
            {relativeTime && (
              <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-[#8A8A8A]">
                {relativeTime}
              </p>
            )}
          </div>
        </div>
      </div>

      {owner && (
        <EditPostModal
          isOpen={Boolean(modalMode)}
          initialMode={modalMode || "edit"}
          onClose={() => setModalMode(null)}
          post={post}
          onPostUpdated={(updated) => setPost((prev) => ({ ...prev, ...updated }))}
          onPostDeleted={() => router.replace(profileHref)}
        />
      )}
    </div>
  );
}

export default function PostDetailPage() {
  return (
    <AppShell title="Post">
      <PostDetailContent />
    </AppShell>
  );
}
