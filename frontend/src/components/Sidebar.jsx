"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Heart,
  Home,
  LogOut,
  PlusSquare,
  Search,
  User
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import Avatar from "./Avatar";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();

  const profileHref = user?.username ? `/profile/${user.username}` : "/";

  const navItems = [
    { label: "Home", href: "/", icon: Home, match: (p) => p === "/" },
    { label: "Search", href: "/search", icon: Search, match: (p) => p.startsWith("/search") },
    { label: "Explore", href: "/explore", icon: Compass, match: (p) => p.startsWith("/explore") },
    {
      label: "Notifications",
      href: "/notifications",
      icon: Heart,
      match: (p) => p.startsWith("/notifications")
    },
    { label: "Create", href: "/create", icon: PlusSquare, match: (p) => p.startsWith("/create") },
    {
      label: "Profile",
      href: profileHref,
      icon: User,
      match: (p) => p.startsWith("/profile/")
    }
  ];

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden border-r border-[#E7E7E7] bg-white md:flex md:w-[76px] md:flex-col lg:w-[244px]">
      <div className="flex h-full flex-col px-3 py-6 lg:px-3.5">
        {/* Brand */}
        <Link
          href="/"
          className="mb-8 flex flex-col px-2 lg:px-4"
          aria-label="snapspace home"
        >
          <span className="hidden text-[27px] font-bold leading-none tracking-tight text-[#262626] lg:block">
            snapspace
          </span>
          <span className="hidden pt-1.5 text-[9px] font-bold tracking-[0.18em] text-[#8A8A8A] lg:block">
            SOCIAL
          </span>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#262626] text-lg font-bold text-white lg:hidden">
            S
          </span>
        </Link>

        {/* Primary nav */}
        <nav className="flex flex-1 flex-col gap-1.5" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.match(pathname);
            const showBadge = item.label === "Notifications" && unreadCount > 0;

            return (
              <Link
                key={item.label}
                href={item.href}
                title={item.label}
                className={`group flex h-12 items-center justify-center gap-4 rounded-[10px] px-3 text-[15px] transition lg:justify-start lg:px-4 ${
                  isActive
                    ? "bg-[#F4F6F8] font-bold text-[#262626]"
                    : "font-medium text-[#262626] hover:bg-[#F7F8FA]"
                }`}
              >
                <span className="relative shrink-0">
                  <Icon
                    className="h-[22px] w-[22px] transition group-hover:scale-105"
                    strokeWidth={isActive ? 2.4 : 1.8}
                  />
                  {showBadge && (
                    <span
                      aria-label={`${unreadCount} unread notifications`}
                      className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#ED4956]"
                    />
                  )}
                </span>
                <span className="hidden flex-1 lg:inline">{item.label}</span>
                {showBadge && (
                  <span className="hidden rounded-full bg-[#ED4956] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white lg:inline-flex">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="Log out"
          className="mb-3 flex h-12 items-center justify-center gap-4 rounded-[10px] px-3 text-[15px] font-medium text-[#555555] transition hover:bg-[#F7F8FA] hover:text-[#262626] lg:justify-start lg:px-4"
        >
          <LogOut className="h-[21px] w-[21px] shrink-0" strokeWidth={1.8} />
          <span className="hidden lg:inline">Log out</span>
        </button>

        {/* Current User Footer */}
        {user && (
          <Link
            href={profileHref}
            className="flex items-center justify-center gap-3 border-t border-[#E7E7E7] pt-4 lg:justify-start lg:px-2"
          >
            <Avatar
              src={user.profileImage}
              name={user.fullName}
              username={user.username}
              size="sm"
            />
            <div className="hidden min-w-0 lg:block">
              <p className="truncate text-[13px] font-semibold text-[#262626]">
                {user.fullName}
              </p>
              <p className="truncate text-[11px] text-[#8A8A8A]">@{user.username}</p>
            </div>
          </Link>
        )}
      </div>
    </aside>
  );
}

