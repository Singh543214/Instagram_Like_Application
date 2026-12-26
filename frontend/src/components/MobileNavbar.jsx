"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, PlusSquare, Search, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";

export default function MobileNavbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  const profileHref = user?.username ? `/profile/${user.username}` : "/";

  const items = [
    { label: "Home", href: "/", icon: Home, match: (p) => p === "/" },
    {
      label: "Search",
      href: "/search",
      icon: Search,
      match: (p) => p.startsWith("/search") || p.startsWith("/explore")
    },
    { label: "Create", href: "/create", icon: PlusSquare, match: (p) => p.startsWith("/create") },
    {
      label: "Notifications",
      href: "/notifications",
      icon: Heart,
      match: (p) => p.startsWith("/notifications")
    },
    {
      label: "Profile",
      href: profileHref,
      icon: User,
      match: (p) => p.startsWith("/profile/")
    }
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex h-[54px] items-center justify-around border-t border-[#E7E7E7] bg-white md:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = item.match(pathname);
        const showBadge = item.label === "Notifications" && unreadCount > 0;

        return (
          <Link
            key={item.label}
            href={item.href}
            aria-label={
              showBadge ? `${item.label} (${unreadCount} unread)` : item.label
            }
            className={`flex h-full flex-1 items-center justify-center transition ${
              isActive ? "text-[#262626]" : "text-[#777777]"
            }`}
          >
            <span className="relative">
              <Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 1.8} />
              {showBadge && (
                <span className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full border border-white bg-[#ED4956]" />
              )}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

