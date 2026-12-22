"use client";

import { PlusSquare } from "lucide-react";
import AppShell from "@/components/AppShell";

export default function CreatePostPage() {
  return (
    <AppShell title="Create">
      <div className="mx-auto w-full max-w-[680px] px-4 py-12 md:px-6 lg:px-10">
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F4FF] text-[#0077CC]">
            <PlusSquare className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <h2 className="text-base font-bold text-[#262626]">Create post is coming in Part 2</h2>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#8A8A8A]">
            Drag-and-drop image upload, live preview, captions, locations, and alt text will be
            connected in Part 2.
          </p>
        </div>
      </div>
    </AppShell>
  );
}

