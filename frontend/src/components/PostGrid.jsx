"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import { getPostAuthor } from "@/utils/postHelpers";

function PostTile({ post, tall = false, rounded = true }) {
  const author = getPostAuthor(post);
  const alt = post.altText || post.caption || `Post by ${author?.username || "snapspace"}`;

  return (
    <Link
      href={`/post/${post._id}`}
      className={`group relative block w-full overflow-hidden bg-[#E8E2DC] ${
        rounded ? "rounded-md" : "sm:rounded-md"
      } ${tall ? "aspect-[1/2.08]" : "aspect-square"}`}
    >
      <Image
        src={post.image}
        alt={alt}
        fill
        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 260px"
        className="object-cover transition duration-300 group-hover:scale-[1.03]"
      />

      {/* Hover overlay */}
      <div className="absolute inset-0 flex items-center justify-center gap-5 bg-black/0 text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
        {typeof post.likeCount === "number" && (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold">
            <Heart className="h-4 w-4 fill-white" />
            {post.likeCount}
          </span>
        )}
        {typeof post.commentCount === "number" && (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold">
            <MessageCircle className="h-4 w-4 fill-white" />
            {post.commentCount}
          </span>
        )}
        {typeof post.likeCount !== "number" && typeof post.commentCount !== "number" && (
          <span className="max-w-[80%] truncate px-3 text-xs font-semibold">
            {author?.username ? `@${author.username}` : "View post"}
          </span>
        )}
      </div>
    </Link>
  );
}

/**
 * Matches 02_Desktop_Explore.svg (4-column non-overlapping masonry:
 * col 2 first tile tall, col 3 second tile tall) on desktop,
 * and 2-column grid on mobile (06_Mobile_Explore.svg).
 * In "profile" mode, renders a 3-column square grid (03/07 Profile SVGs).
 */
export default function PostGrid({ posts = [], variant = "profile" }) {
  if (!posts.length) return null;

  if (variant === "profile") {
    return (
      <div className="grid grid-cols-3 gap-1 sm:gap-5">
        {posts.map((post) => (
          <PostTile key={post._id} post={post} rounded={false} />
        ))}
      </div>
    );
  }

  // Distribute posts across 4 explicit flex columns on desktop for zero overlap
  const columns = [[], [], [], []];
  posts.forEach((post, index) => {
    columns[index % 4].push({ post, globalIndex: index });
  });

  const isTallTile = (colIdx, rowIdx) =>
    (colIdx === 1 && rowIdx === 0) || (colIdx === 2 && rowIdx === 1);

  return (
    <>
      {/* Mobile & Tablet: clean 2-column square grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:hidden">
        {posts.map((post) => (
          <PostTile key={post._id} post={post} rounded />
        ))}
      </div>

      {/* Desktop: 4-column non-overlapping masonry */}
      <div className="hidden gap-5 lg:grid lg:grid-cols-4 lg:items-start">
        {columns.map((colItems, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-5">
            {colItems.map(({ post }, rowIdx) => (
              <PostTile
                key={post._id}
                post={post}
                tall={isTallTile(colIdx, rowIdx)}
                rounded
              />
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
