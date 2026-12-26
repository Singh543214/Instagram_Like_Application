"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X
} from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatRelativeTime } from "@/utils/formatDate";
import { validateImageFile } from "@/utils/validators";
import Avatar from "./Avatar";
import ErrorMessage from "./ErrorMessage";

export default function StoryModal({
  isOpen,
  mode = "view", // "view" | "create"
  group = null, // { user, stories: [] }
  initialIndex = 0,
  onClose,
  onStoryCreated,
  onStoryDeleted
}) {
  const { user: currentUser } = useAuth();
  const fileInputRef = useRef(null);

  // Viewer state
  const [storyIndex, setStoryIndex] = useState(initialIndex);
  const [deleting, setDeleting] = useState(false);
  const [viewError, setViewError] = useState("");

  // Create state
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const stories = group?.stories || [];
  const activeStory = stories[storyIndex] || null;
  const storyAuthor = group?.user || null;

  useEffect(() => {
    if (isOpen) {
      setStoryIndex(initialIndex);
      setViewError("");
      setFileError("");
      setFile(null);
      setPreviewUrl("");
    }
  }, [isOpen, mode, initialIndex, group?.user?._id]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      } else if (mode === "view" && stories.length > 1) {
        if (event.key === "ArrowRight") {
          setStoryIndex((prev) => Math.min(prev + 1, stories.length - 1));
        } else if (event.key === "ArrowLeft") {
          setStoryIndex((prev) => Math.max(prev - 1, 0));
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, mode, stories.length, onClose]);

  if (!isOpen) return null;

  const applyFile = (selectedFile) => {
    if (!selectedFile) return;
    const validationError = validateImageFile(selectedFile);
    if (validationError) {
      setFileError(validationError);
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFileError("");
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleUpload = async () => {
    if (!file || uploading) return;
    setUploading(true);
    setFileError("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      const response = await api.post("/stories", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const created = response?.data?.data?.story;
      if (created) {
        onStoryCreated?.(created);
      }
      onClose();
    } catch (err) {
      setFileError(getApiErrorMessage(err, "Could not publish your story."));
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteStory = async () => {
    if (!activeStory?._id || deleting) return;
    setDeleting(true);
    setViewError("");
    try {
      await api.delete(`/stories/${encodeURIComponent(activeStory._id)}`);
      onStoryDeleted?.(activeStory._id);
      if (stories.length <= 1) {
        onClose();
      } else {
        setStoryIndex((prev) => Math.max(0, Math.min(prev, stories.length - 2)));
      }
    } catch (err) {
      setViewError(getApiErrorMessage(err, "Could not delete this story."));
    } finally {
      setDeleting(false);
    }
  };

  if (mode === "create") {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[1px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-story-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="w-full max-w-[420px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#E7E7E7] px-5 py-3.5">
            <h2 id="create-story-title" className="text-base font-bold text-[#262626]">
              Add to your story
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#555555] transition hover:bg-[#F3F4F6] hover:text-[#262626]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                applyFile(e.target.files?.[0]);
                e.target.value = "";
              }}
              className="hidden"
            />

            {previewUrl ? (
              <div className="space-y-3">
                <div className="relative aspect-[9/14] max-h-[420px] w-full overflow-hidden rounded-xl bg-[#111111]">
                  <Image
                    src={previewUrl}
                    alt="Story preview"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-semibold text-[#555555] hover:text-[#262626]"
                  >
                    Change image
                  </button>
                  <span className="text-[#8A8A8A]">Visible for 24 hours</span>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  applyFile(e.dataTransfer?.files?.[0]);
                }}
                className={`flex h-[320px] flex-col items-center justify-center rounded-xl border-[1.5px] border-dashed px-6 text-center transition ${
                  isDragging
                    ? "border-[#0095F6] bg-[#E9F4FF]/60"
                    : "border-[#D5D9DF] bg-[#F7F8FA]"
                }`}
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#A0A0A0] shadow-xs">
                  {isDragging ? (
                    <ImagePlus className="h-7 w-7 text-[#0095F6]" strokeWidth={1.6} />
                  ) : (
                    <Plus className="h-8 w-8" strokeWidth={1.8} />
                  )}
                </div>
                <p className="text-sm font-semibold text-[#444444]">
                  Drag a photo for your story
                </p>
                <p className="mt-1 text-xs text-[#888888]">
                  JPEG, PNG or WebP · Max 5 MB · 24h expiry
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 h-9 rounded-lg bg-[#0095F6] px-4 text-xs font-semibold text-white transition hover:bg-[#1877F2]"
                >
                  Select photo
                </button>
              </div>
            )}

            {fileError && <ErrorMessage message={fileError} className="mt-3" />}

            <button
              type="button"
              disabled={!file || uploading}
              onClick={handleUpload}
              className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0095F6] text-[13px] font-semibold text-white transition hover:bg-[#1877F2] disabled:cursor-not-allowed disabled:bg-[#B2DFFC]"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sharing...
                </>
              ) : (
                "Share story"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Story Viewer Mode
  if (!activeStory || !storyAuthor) return null;

  const isOwner = Boolean(
    currentUser?._id &&
      storyAuthor?._id &&
      String(currentUser._id) === String(storyAuthor._id)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Story by ${storyAuthor.username}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-[86vh] max-h-[760px] w-full max-w-[430px] flex-col overflow-hidden rounded-2xl bg-[#111111] shadow-2xl">
        {/* Progress Segments */}
        <div className="absolute inset-x-3 top-3 z-20 flex gap-1">
          {stories.map((item, index) => (
            <div
              key={item._id || index}
              className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/30"
            >
              <div
                className={`h-full rounded-full bg-white transition-all duration-300 ${
                  index <= storyIndex ? "w-full" : "w-0"
                }`}
              />
            </div>
          ))}
        </div>

        {/* Viewer Header */}
        <div className="absolute inset-x-0 top-5 z-20 flex items-center justify-between gap-3 bg-gradient-to-b from-black/65 via-black/30 to-transparent px-4 pt-2 pb-6">
          <Link
            href={storyAuthor.username ? `/profile/${storyAuthor.username}` : "#"}
            onClick={onClose}
            className="flex min-w-0 items-center gap-2.5"
          >
            <Avatar
              src={storyAuthor.profileImage}
              name={storyAuthor.fullName}
              username={storyAuthor.username}
              size="sm"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                {storyAuthor.username}
              </p>
              <p className="text-[11px] text-white/75">
                {formatRelativeTime(activeStory.createdAt)}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5">
            {isOwner && (
              <button
                type="button"
                onClick={handleDeleteStory}
                disabled={deleting}
                aria-label="Delete story"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white/90 transition hover:bg-red-600 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close story viewer"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white/90 transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Story Image */}
        <div className="relative flex-1">
          <Image
            src={activeStory.image}
            alt={`Story by ${storyAuthor.username}`}
            fill
            sizes="430px"
            className="object-contain"
            priority
          />
        </div>

        {/* Prev / Next Controls */}
        {storyIndex > 0 && (
          <button
            type="button"
            onClick={() => setStoryIndex((prev) => Math.max(prev - 1, 0))}
            aria-label="Previous story"
            className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#262626] shadow-md transition hover:bg-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {storyIndex < stories.length - 1 && (
          <button
            type="button"
            onClick={() => setStoryIndex((prev) => Math.min(prev + 1, stories.length - 1))}
            aria-label="Next story"
            className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#262626] shadow-md transition hover:bg-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}

        {viewError && (
          <div className="absolute inset-x-3 bottom-3 z-20">
            <ErrorMessage message={viewError} />
          </div>
        )}
      </div>
    </div>
  );
}
