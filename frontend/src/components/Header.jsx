"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import SearchBar from "./SearchBar";

export default function Header({
  title = "Home",
  showSearch = false,
  showMobileLogout = false
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const { logout } = useAuth();

  const handleSearchSubmit = (value) => {
    const trimmed = value.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-[#E7E7E7] bg-white/95 backdrop-blur md:border-b-0 md:bg-[#F8F9FA]/95">
      {/* Mobile Header */}
      <div className="flex h-[58px] items-center justify-between px-4 md:hidden">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-[22px] font-bold tracking-tight text-[#262626]">
            snapspace
          </span>
          <span className="text-[8px] font-bold tracking-[0.18em] text-[#8A8A8A]">
            SOCIAL
          </span>
        </Link>

        {showMobileLogout && (
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#555555] transition hover:bg-[#F3F4F6] hover:text-[#262626]"
          >
            <span>Log out</span>
            <LogOut className="h-4 w-4" strokeWidth={1.8} />
          </button>
        )}
      </div>

      {/* Desktop / Tablet Header */}
      <div className="hidden h-[76px] items-center justify-between gap-6 px-6 md:flex lg:px-10">
        <h1 className="text-[23px] font-bold tracking-tight text-[#262626]">{title}</h1>
        {showSearch && (
          <div className="w-full max-w-[280px]">
            <SearchBar
              value={query}
              onChange={setQuery}
              onSubmit={handleSearchSubmit}
              placeholder="Search users"
            />
          </div>
        )}
      </div>
    </header>
  );
}

