"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorMessage({
  message,
  title,
  onRetry,
  variant = "inline",
  className = ""
}) {
  if (!message) return null;

  if (variant === "card") {
    return (
      <div
        role="alert"
        className={`flex flex-col items-center justify-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-12 text-center ${className}`}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
          <AlertCircle className="h-6 w-6" />
        </div>
        {title && <h2 className="text-base font-semibold text-[#262626]">{title}</h2>}
        <p className="mt-1 max-w-sm text-sm text-[#777777]">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0095F6] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1877F2]"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 ${className}`}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
      <div className="flex-1">{message}</div>
    </div>
  );
}

