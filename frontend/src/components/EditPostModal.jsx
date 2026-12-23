"use client";

import { useEffect, useState } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import api from "@/services/api";
import { getApiErrorMessage } from "@/utils/apiError";
import { LIMITS } from "@/utils/validators";
import ErrorMessage from "./ErrorMessage";

export default function EditPostModal({
  isOpen,
  onClose,
  post,
  onPostUpdated,
  onPostDeleted,
  initialMode = "edit"
}) {
  const [mode, setMode] = useState(initialMode);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [altText, setAltText] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && post) {
      setMode(initialMode);
      setCaption(post.caption || "");
      setLocation(post.location || "");
      setAltText(post.altText || "");
      setError("");
    }
  }, [isOpen, post, initialMode]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !post) return null;

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");

    if (caption.trim().length > LIMITS.captionMax) {
      setError(`Caption must not exceed ${LIMITS.captionMax.toLocaleString()} characters.`);
      return;
    }
    if (location.trim().length > LIMITS.locationMax) {
      setError(`Location must not exceed ${LIMITS.locationMax} characters.`);
      return;
    }
    if (altText.trim().length > LIMITS.altTextMax) {
      setError(`Alt text must not exceed ${LIMITS.altTextMax} characters.`);
      return;
    }

    setSaving(true);
    try {
      const response = await api.patch(`/posts/${post._id}`, {
        caption: caption.trim(),
        location: location.trim(),
        altText: altText.trim()
      });
      const updated = response?.data?.data?.post || {
        ...post,
        caption: caption.trim(),
        location: location.trim(),
        altText: altText.trim()
      };
      onPostUpdated?.(updated);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update post."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setError("");
    setDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      onPostDeleted?.(post._id);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to delete post."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-post-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[460px] overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E7E7E7] px-5 py-4">
          <h2 id="edit-post-title" className="text-base font-bold text-[#262626]">
            {mode === "delete" ? "Delete post?" : "Edit post"}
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
          {mode === "delete" ? (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-[#555555]">
                Are you sure you want to permanently delete this post? This action cannot be
                undone.
              </p>

              {error && <ErrorMessage message={error} />}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={deleting}
                  className="rounded-lg bg-[#EFEFEF] px-4 py-2 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                >
                  {deleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Delete post
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="edit-post-caption"
                    className="text-xs font-semibold text-[#262626]"
                  >
                    Caption
                  </label>
                  <span className="text-[11px] text-[#8A8A8A]">
                    {caption.length.toLocaleString()}/{LIMITS.captionMax.toLocaleString()}
                  </span>
                </div>
                <textarea
                  id="edit-post-caption"
                  rows={4}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={LIMITS.captionMax}
                  className="w-full resize-none rounded-lg border border-[#DBDBDB] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#262626] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-post-location"
                  className="mb-1.5 block text-xs font-semibold text-[#262626]"
                >
                  Location
                </label>
                <input
                  id="edit-post-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  maxLength={LIMITS.locationMax}
                  placeholder="Add location (optional)"
                  className="h-10 w-full rounded-lg border border-[#DBDBDB] bg-[#FAFAFA] px-3.5 text-sm text-[#262626] placeholder:text-[#A0A0A0] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-post-alt"
                  className="mb-1.5 block text-xs font-semibold text-[#262626]"
                >
                  Alt text / Accessibility
                </label>
                <input
                  id="edit-post-alt"
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  maxLength={LIMITS.altTextMax}
                  placeholder="Describe this image (optional)"
                  className="h-10 w-full rounded-lg border border-[#DBDBDB] bg-[#FAFAFA] px-3.5 text-sm text-[#262626] placeholder:text-[#A0A0A0] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                />
              </div>

              {error && <ErrorMessage message={error} />}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setMode("delete")}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Delete post
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg bg-[#EFEFEF] px-4 py-2 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0095F6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1877F2] disabled:bg-[#B2DFFC]"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Save
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
