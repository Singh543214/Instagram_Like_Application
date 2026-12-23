"use client";

export function PageLoader({ message = "Loading snapspace..." }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA] px-4">
      <div className="mb-3 flex flex-col items-center">
        <span className="text-3xl font-bold tracking-tight text-[#262626]">snapspace</span>
        <span className="mt-1 text-[10px] font-bold tracking-[0.2em] text-[#8A8A8A]">SOCIAL</span>
      </div>
      <div className="mt-4 h-6 w-6 animate-spin rounded-full border-2 border-[#E7E7E7] border-t-[#0095F6]" />
      <p className="mt-3 text-xs text-[#8A8A8A]">{message}</p>
    </div>
  );
}

export function UserListSkeleton({ count = 5 }) {
  return (
    <div className="space-y-3" aria-label="Loading users">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex items-center justify-between rounded-xl border border-[#E8E8E8] bg-white px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 animate-pulse rounded-full bg-[#EFEFEF]" />
            <div className="space-y-2">
              <div className="h-3.5 w-28 animate-pulse rounded bg-[#EFEFEF]" />
              <div className="h-3 w-40 animate-pulse rounded bg-[#F3F4F6]" />
            </div>
          </div>
          <div className="h-8 w-20 animate-pulse rounded-lg bg-[#F1F2F4]" />
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[935px] px-4 py-6 sm:px-6 lg:py-8" aria-label="Loading profile">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-12">
        <div className="h-[88px] w-[88px] animate-pulse rounded-full bg-[#EFEFEF] sm:h-[140px] sm:w-[140px]" />
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="h-7 w-40 animate-pulse rounded bg-[#EFEFEF]" />
            <div className="h-8 w-24 animate-pulse rounded-lg bg-[#F1F2F4]" />
            <div className="h-8 w-28 animate-pulse rounded-lg bg-[#F1F2F4]" />
          </div>
          <div className="flex gap-6">
            <div className="h-4 w-20 animate-pulse rounded bg-[#F1F2F4]" />
            <div className="h-4 w-24 animate-pulse rounded bg-[#F1F2F4]" />
            <div className="h-4 w-24 animate-pulse rounded bg-[#F1F2F4]" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-36 animate-pulse rounded bg-[#EFEFEF]" />
            <div className="h-3.5 w-64 animate-pulse rounded bg-[#F3F4F6]" />
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-[#E7E7E7] pt-6">
        <div className="grid grid-cols-3 gap-1 sm:gap-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="aspect-square animate-pulse bg-[#EFEFEF] sm:rounded-md" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function PostCardSkeleton({ count = 2 }) {
  return (
    <div className="space-y-6" aria-label="Loading posts">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-[#E8E8E8] bg-white"
        >
          <div className="flex items-center justify-between px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 animate-pulse rounded-full bg-[#EFEFEF]" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-28 animate-pulse rounded bg-[#EFEFEF]" />
                <div className="h-2.5 w-20 animate-pulse rounded bg-[#F3F4F6]" />
              </div>
            </div>
            <div className="h-4 w-6 animate-pulse rounded bg-[#F1F2F4]" />
          </div>
          <div className="aspect-square w-full animate-pulse bg-[#EFEFEF] sm:aspect-[4/3]" />
          <div className="space-y-2.5 px-4 py-4">
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-[#EFEFEF]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#F3F4F6]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PostGridSkeleton({ count = 8, variant = "explore" }) {
  if (variant === "profile") {
    return (
      <div className="grid grid-cols-3 gap-1 sm:gap-5" aria-label="Loading posts grid">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="aspect-square animate-pulse bg-[#EFEFEF] sm:rounded-md"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4"
      aria-label="Loading explore grid"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="aspect-square animate-pulse rounded-md bg-[#EFEFEF]"
        />
      ))}
    </div>
  );
}

export default function LoadingSkeleton({ variant = "page", count = 5 }) {
  if (variant === "users") return <UserListSkeleton count={count} />;
  if (variant === "profile") return <ProfileSkeleton />;
  if (variant === "posts") return <PostCardSkeleton count={count} />;
  if (variant === "grid") return <PostGridSkeleton count={count} />;
  return <PageLoader />;
}

