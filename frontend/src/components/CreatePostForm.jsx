"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Trash2,
  Type
} from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";
import { LIMITS, validateImageFile } from "@/utils/validators";
import Avatar from "./Avatar";
import ErrorMessage from "./ErrorMessage";

export default function CreatePostForm() {
  const router = useRouter();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [altText, setAltText] = useState("");

  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const applyFile = (selectedFile) => {
    if (!selectedFile) return;

    const validationError = validateImageFile(selectedFile);
    if (validationError) {
      setFileError(validationError);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFileError("");
    setFormError("");
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleFileInputChange = (event) => {
    const selectedFile = event.target.files?.[0];
    applyFile(selectedFile);
    event.target.value = "";
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl("");
    setFileError("");
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer?.files?.[0];
    applyFile(droppedFile);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!file) {
      setFileError("Please select an image before sharing.");
      return;
    }
    if (caption.trim().length > LIMITS.captionMax) {
      setFormError(`Caption must not exceed ${LIMITS.captionMax.toLocaleString()} characters.`);
      return;
    }
    if (location.trim().length > LIMITS.locationMax) {
      setFormError(`Location must not exceed ${LIMITS.locationMax} characters.`);
      return;
    }
    if (altText.trim().length > LIMITS.altTextMax) {
      setFormError(`Alt text must not exceed ${LIMITS.altTextMax} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      if (caption.trim()) formData.append("caption", caption.trim());
      if (location.trim()) formData.append("location", location.trim());
      if (altText.trim()) formData.append("altText", altText.trim());

      const response = await api.post("/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const createdPost = response?.data?.data?.post;
      if (createdPost?._id) {
        router.push(`/post/${createdPost._id}`);
      } else {
        router.push("/");
      }
    } catch (error) {
      setFormError(getApiErrorMessage(error, "Could not publish your post. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const canShare = Boolean(file) && !submitting;

  return (
    <div className="mx-auto w-full max-w-[920px] overflow-hidden rounded-[14px] border border-[#E4E4E4] bg-white">
      {/* Card Header */}
      <div className="border-b border-[#E7E7E7] px-6 py-4 text-center">
        <h2 className="text-base font-bold text-[#262626]">Create new post</h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px]"
        noValidate
      >
        {/* Left: Dropzone / Live Image Preview */}
        <div className="p-5 sm:p-7">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {previewUrl ? (
            <div className="space-y-3">
              <div className="relative aspect-square w-full overflow-hidden rounded-[10px] border border-[#E5E7EB] bg-[#F7F8FA] lg:aspect-auto lg:h-[520px]">
                <Image
                  src={previewUrl}
                  alt={altText || "Selected post preview"}
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="truncate text-xs text-[#8A8A8A]">
                  {file?.name}{" "}
                  {file ? `(${(file.size / (1024 * 1024)).toFixed(2)} MB)` : ""}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFEFEF] px-3 py-1.5 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4] disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Change
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`flex min-h-[340px] flex-col items-center justify-center rounded-[10px] border-[1.5px] border-dashed px-6 py-12 text-center transition lg:h-[520px] ${
                isDragging
                  ? "border-[#0095F6] bg-[#E9F4FF]/60"
                  : "border-[#D5D9DF] bg-[#F7F8FA]"
              }`}
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#A0A0A0] shadow-xs">
                {isDragging ? (
                  <ImagePlus className="h-8 w-8 text-[#0095F6]" strokeWidth={1.6} />
                ) : (
                  <Plus className="h-9 w-9" strokeWidth={1.8} />
                )}
              </div>

              <h3 className="text-[18px] font-semibold text-[#444444]">Drag photos here</h3>
              <p className="mt-2 text-[13px] text-[#888888]">
                JPEG, PNG or WebP · Max 5 MB
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-6 h-[38px] rounded-lg bg-[#0095F6] px-5 text-[13px] font-semibold text-white transition hover:bg-[#1877F2]"
              >
                Select from computer
              </button>
            </div>
          )}

          {fileError && <ErrorMessage message={fileError} className="mt-3" />}
        </div>

        {/* Right: Post Details */}
        <div className="flex flex-col border-t border-[#E7E7E7] p-5 sm:p-7 lg:border-l lg:border-t-0">
          <h3 className="text-[15px] font-bold text-[#262626]">Post details</h3>

          {user && (
            <div className="mt-4 flex items-center gap-3">
              <Avatar
                src={user.profileImage}
                name={user.fullName}
                username={user.username}
                size="sm"
              />
              <span className="truncate text-[13px] font-semibold text-[#262626]">
                {user.username}
              </span>
            </div>
          )}

          {/* Caption */}
          <div className="mt-5">
            <label htmlFor="post-caption" className="sr-only">
              Caption
            </label>
            <div className="rounded-lg border border-[#E2E2E2] bg-white p-3 transition focus-within:border-[#A0A0A0]">
              <textarea
                id="post-caption"
                rows={6}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={LIMITS.captionMax}
                disabled={submitting}
                placeholder="Write a caption… Add #hashtags to help people discover your post"
                className="w-full resize-none bg-transparent text-[13px] leading-relaxed text-[#262626] placeholder:text-[#A0A0A0] outline-none"
              />
              <div className="mt-2 flex items-center justify-end">
                <span className="text-[10px] font-medium text-[#999999]">
                  {caption.length.toLocaleString()}/{LIMITS.captionMax.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="relative mt-4">
            <label htmlFor="post-location" className="sr-only">
              Location (optional)
            </label>
            <MapPin
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888888]"
              strokeWidth={1.8}
            />
            <input
              id="post-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              maxLength={LIMITS.locationMax}
              disabled={submitting}
              placeholder="Add location (optional)"
              className="h-[42px] w-full rounded-lg border border-[#E2E2E2] bg-[#FAFAFA] pl-9 pr-3 text-[13px] text-[#262626] placeholder:text-[#888888] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
            />
          </div>

          {/* Alt text */}
          <div className="relative mt-3.5">
            <label htmlFor="post-alt-text" className="sr-only">
              Alt text / Accessibility (optional)
            </label>
            <Type
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888888]"
              strokeWidth={1.8}
            />
            <input
              id="post-alt-text"
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              maxLength={LIMITS.altTextMax}
              disabled={submitting}
              placeholder="Alt text / Accessibility (optional)"
              className="h-[42px] w-full rounded-lg border border-[#E2E2E2] bg-[#FAFAFA] pl-9 pr-3 text-[13px] text-[#262626] placeholder:text-[#888888] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
            />
          </div>

          {formError && <ErrorMessage message={formError} className="mt-4" />}

          <div className="mt-6">
            <button
              type="submit"
              disabled={!canShare}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0095F6] text-[13px] font-semibold text-white transition hover:bg-[#1877F2] disabled:cursor-not-allowed disabled:bg-[#B2DFFC]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Publishing...
                </>
              ) : (
                "Share"
              )}
            </button>
            {!file && (
              <p className="mt-2.5 text-center text-[11px] text-[#8A8A8A]">
                Select an image to enable publishing
              </p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
