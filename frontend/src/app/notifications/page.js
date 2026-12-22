"use client";

import { Heart } from "lucide-react";
import AppShell from "@/components/AppShell";

export default function NotificationsPage() {
  return (
    <AppShell title="Notifications">
      <div className="mx-auto w-full max-w-[680px] px-4 py-12 md:px-6 lg:px-10">
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F4FF] text-[#0077CC]">
            <Heart className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <h2 className="text-base font-bold text-[#262626]">
            Notifications are coming in Part 4
          </h2>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#8A8A8A]">
            Follow, like, and comment activity alerts with read/unread controls will be connected
            in Part 4.
          </p>
        </div>
      </div>
    </AppShell>
  );
}

