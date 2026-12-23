"use client";

import AppShell from "@/components/AppShell";
import CreatePostForm from "@/components/CreatePostForm";

export default function CreatePostPage() {
  return (
    <AppShell title="Create a post">
      <div className="px-4 py-5 md:px-6 lg:px-10 lg:py-6">
        <CreatePostForm />
      </div>
    </AppShell>
  );
}
