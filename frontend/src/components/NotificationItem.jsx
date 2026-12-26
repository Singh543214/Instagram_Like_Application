"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Loader2, MessageCircle, Trash2, UserPlus } from "lucide-react";
import { formatRelativeTime } from "@/utils/formatDate";
import Avatar from "./Avatar";

const TYPE_ICON_MAP = {
  like: { Icon: Heart, bg: "bg-[#ED4956]", fill: true },
  comment: { Icon: MessageCircle, bg: "bg-[#0095F6]", fill: false },
  follow: { Icon: UserPlus, bg: "bg-[#262626]", fill: false }
};

export default function NotificationItem({
  notification,
  onRead,
  onDelete,
  deleting = false
}) {
  if (!notification) return null;

  const sender =
    notification.senderId && typeof notification.senderId === "object"
      ? notification.senderId
      : notification.sender && typeof notification.sender === "object"
        ? notification.sender
        : null;

  const post =
    notification.postId && typeof notification.postId === "object"
      ? notification.postId
      : notification.post && typeof notification.post === "object"
        ? notification.post
        : null;

  const postId =
    post?._id || (typeof notification.postId === "string" ? notification.postId : null);

  const targetHref =
    notification.type === "follow"
      ? sender?.username
        ? `/profile/${sender.username}`
        : "#"
      : postId
        ? `/post/${postId}`
        : "#";

  const senderName = sender?.username || "Someone";
  const isUnread = !notification.isRead;
  const typeMeta = TYPE_ICON_MAP[notification.type] || TYPE_ICON_MAP.like;
  const TypeIcon = typeMeta.Icon;

  const handleClick = () => {
    if (isUnread) {
      onRead?.(notification._id);
    }
  };

  const handleDeleteClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!deleting) {
      onDelete?.(notification._id);
    }
  };

  return (
    <Link
      href={targetHref}
      onClick={handleClick}
      className={`group flex items-center justify-between gap-3.5 rounded-xl border px-4 py-3 transition ${
        isUnread
          ? "border-[#D6EBFF] bg-[#F4F9FF] hover:bg-[#EAF4FF]"
          : "border-[#E8E8E8] bg-white hover:border-[#DBDBDB]"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* Avatar + Type Badge */}
        <div className="relative shrink-0">
          <Avatar
            src={sender?.profileImage}
            name={sender?.fullName || senderName}
            username={senderName}
            size="md"
          />
          <span
            className={`absolute -right-0.5 -bottom-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-white text-white ${typeMeta.bg}`}
          >
            <TypeIcon
              className={`h-2.5 w-2.5 ${typeMeta.fill ? "fill-white" : ""}`}
              strokeWidth={2.4}
            />
          </span>
        </div>

        {/* Message */}
        <div className="min-w-0 flex-1">
          <p className="text-[13px] leading-snug text-[#262626]">
            <span className="font-bold">{senderName}</span>{" "}
            <span className="text-[#555555]">
              {notification.message ||
                (notification.type === "follow"
                  ? "started following you"
                  : notification.type === "comment"
                    ? "commented on your post"
                    : "liked your post")}
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-[#8A8A8A]">
            {formatRelativeTime(notification.createdAt)}
          </p>
        </div>
      </div>

      {/* Right side: Unread dot + optional post thumbnail */}
      <div className="flex shrink-0 items-center gap-3">
        {isUnread && (
          <span
            aria-label="Unread notification"
            className="h-2 w-2 rounded-full bg-[#0095F6]"
          />
        )}

        {post?.image && (
          <div className="relative h-11 w-11 overflow-hidden rounded-md bg-[#E8E2DC]">
            <Image
              src={post.image}
              alt="Post thumbnail"
              fill
              sizes="44px"
              className="object-cover"
            />
          </div>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={handleDeleteClick}
            disabled={deleting}
            aria-label="Delete notification"
            title="Delete notification"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#8A8A8A] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>
    </Link>
  );
}
