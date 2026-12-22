"use client";

import { Bookmark, Grid3X3, Heart } from "lucide-react";

export default function ProfileTabs({ activeTab, onChange, isOwnProfile }) {
  const tabs = [
    { id: "posts", label: "POSTS", icon: Grid3X3 },
    ...(isOwnProfile
      ? [
          { id: "saved", label: "SAVED", icon: Bookmark },
          { id: "liked", label: "LIKED", icon: Heart }
        ]
      : [])
  ];

  return (
    <div className="mt-8 border-t border-[#E7E7E7]">
      <div className="flex items-center justify-center gap-10 sm:gap-20" role="tablist">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`relative -mt-[1px] inline-flex items-center gap-1.5 border-t-2 px-3 py-4 text-[11px] font-bold tracking-[0.08em] transition sm:text-xs ${
                isActive
                  ? "border-[#262626] text-[#262626]"
                  : "border-transparent text-[#8A8A8A] hover:text-[#555555]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

