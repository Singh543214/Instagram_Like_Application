"use client";

import Link from "next/link";
import { Search, Sparkles, UserCheck } from "lucide-react";
import AppShell from "@/components/AppShell";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/context/AuthContext";

function HomeContent() {
  const { user } = useAuth();
  const profileHref = user?.username ? `/profile/${user.username}` : "/";

  return (
    <div className="mx-auto flex w-full max-w-[1040px] gap-10 px-4 py-6 md:px-6 lg:px-10">
      {/* Main Feed Column */}
      <div className="min-w-0 flex-1 max-w-[620px]">
        <div className="rounded-xl border border-[#E8E8E8] bg-white p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E9F4FF] text-[#0077CC]">
            <Sparkles className="h-7 w-7" strokeWidth={1.8} />
          </div>
          <h2 className="text-lg font-bold text-[#262626]">
            Welcome to snapspace, {user?.fullName?.split(" ")[0] || "there"}!
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#777777]">
            Your account, session, and navigation shell are all set up. Posts, the Home Feed,
            and Explore arrive in <strong>Part 2</strong>, followed by social interactions in{" "}
            <strong>Part 3</strong> and 24-hour stories &amp; notifications in{" "}
            <strong>Part 4</strong>.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/search"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0095F6] px-5 text-sm font-semibold text-white transition hover:bg-[#1877F2]"
            >
              <Search className="h-4 w-4" />
              Find people
            </Link>
            <Link
              href={profileHref}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EFEFEF] px-5 text-sm font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
            >
              <UserCheck className="h-4 w-4" />
              View profile
            </Link>
          </div>
        </div>
      </div>

      {/* Right Column (Desktop) */}
      <aside className="hidden w-[300px] shrink-0 lg:block">
        {user && (
          <div className="flex items-center justify-between gap-3">
            <Link href={profileHref} className="flex min-w-0 items-center gap-3.5">
              <Avatar
                src={user.profileImage}
                name={user.fullName}
                username={user.username}
                size="lg"
              />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#262626]">
                  {user.fullName}
                </p>
                <p className="truncate text-[11px] text-[#8A8A8A]">
                  @{user.username} · Your account
                </p>
              </div>
            </Link>
          </div>
        )}

        <div className="mt-8">
          <h3 className="text-[13px] font-bold text-[#777777]">Suggested for you</h3>
          <div className="mt-3 rounded-xl border border-[#E8E8E8] bg-white px-4 py-5 text-xs leading-relaxed text-[#8A8A8A]">
            Follow suggestions connect once the Follow module lands in <strong>Part 3</strong>.
            In the meantime, you can{" "}
            <Link href="/search" className="font-semibold text-[#0095F6] hover:underline">
              search users
            </Link>{" "}
            right now.
          </div>
        </div>

        <p className="mt-8 text-[10px] font-medium tracking-wider text-[#B0B0B0]">
          © 2026 SNAPSPACE
        </p>
      </aside>
    </div>
  );
}

export default function HomePage() {
  return (
    <AppShell title="Home" showSearch>
      <HomeContent />
    </AppShell>
  );
}

