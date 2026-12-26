"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Pencil, Trash2, X } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatRelativeTime } from "@/utils/formatDate";
import { LIMITS } from "@/utils/validators";
import Avatar from "./Avatar";
import ErrorMessage from "./ErrorMessage";

function getCommentAuthor(comment) {
  if (!comment) return null;
  if (comment.userId && typeof comment.userId === "object") return comment.userId;
  if (comment.author && typeof comment.author === "object") return comment.author;
  return null;
}

export default function CommentSection({
  postId,
  isPostOwner = false,
  inputRef,
  onCountChange
}) {
  const { user } = useAuth();

  const [comments, setComments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [newText, setNewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchComments = useCallback(
    async (page = 1, append = false) => {
      if (!postId) return;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError("");

      try {
        const response = await api.get(`/posts/${encodeURIComponent(postId)}/comments`, {
          params: { page, limit: 20 }
        });
        const data = response?.data?.data || {};
        const fetched = data.comments || [];
        setComments((prev) => (append ? [...prev, ...fetched] : fetched));
        setPagination(data.pagination || null);
        if (typeof data.pagination?.total === "number") {
          onCountChange?.(data.pagination.total);
        }
      } catch (err) {
        if (!append) setComments([]);
        setError(getApiErrorMessage(err, "Unable to load comments."));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [postId, onCountChange]
  );

  useEffect(() => {
    fetchComments(1, false);
  }, [fetchComments]);

  const handleAddComment = async (event) => {
    event.preventDefault();
    setSubmitError("");

    const trimmed = newText.trim();
    if (!trimmed) return;
    if (trimmed.length > LIMITS.commentMax) {
      setSubmitError(`Comment must not exceed ${LIMITS.commentMax.toLocaleString()} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post(`/posts/${encodeURIComponent(postId)}/comments`, {
        text: trimmed
      });
      const created = response?.data?.data?.comment;
      const serverCount = response?.data?.data?.commentCount;
      if (created) {
        const populated =
          created.userId && typeof created.userId === "object"
            ? created
            : { ...created, userId: user };
        const nextTotal =
          typeof serverCount === "number"
            ? serverCount
            : (pagination?.total ?? comments.length) + 1;

        setComments((prev) => [populated, ...prev]);
        setPagination((prev) =>
          prev
            ? { ...prev, total: nextTotal }
            : { page: 1, limit: 20, total: nextTotal, hasMore: false }
        );
        onCountChange?.(nextTotal);
      }
      setNewText("");
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, "Could not post comment."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (comment) => {
    setEditingId(comment._id);
    setEditText(comment.text || "");
    setSubmitError("");
  };

  const handleSaveEdit = async (commentId) => {
    const trimmed = editText.trim();
    if (!trimmed) {
      setSubmitError("Comment cannot be empty.");
      return;
    }
    if (trimmed.length > LIMITS.commentMax) {
      setSubmitError(`Comment must not exceed ${LIMITS.commentMax.toLocaleString()} characters.`);
      return;
    }

    setSavingEdit(true);
    setSubmitError("");
    try {
      const response = await api.patch(`/comments/${encodeURIComponent(commentId)}`, {
        text: trimmed
      });
      const updated = response?.data?.data?.comment;
      setComments((prev) =>
        prev.map((item) =>
          item._id === commentId ? { ...item, text: updated?.text ?? trimmed } : item
        )
      );
      setEditingId(null);
      setEditText("");
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, "Could not update comment."));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (deletingId) return;
    setDeletingId(commentId);
    setSubmitError("");

    try {
      const response = await api.delete(`/comments/${encodeURIComponent(commentId)}`);
      const serverCount = response?.data?.data?.commentCount;
      const nextTotal =
        typeof serverCount === "number"
          ? serverCount
          : Math.max((pagination?.total ?? comments.length) - 1, 0);

      setComments((prev) => prev.filter((item) => item._id !== commentId));
      setPagination((prev) => (prev ? { ...prev, total: nextTotal } : null));
      onCountChange?.(nextTotal);
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, "Could not delete comment."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex min-h-full flex-1 flex-col">
      {/* Comments List */}
      <div className="flex-1 space-y-4">
        {loading && (
          <div className="space-y-3 py-2" aria-label="Loading comments">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="h-7 w-7 animate-pulse rounded-full bg-[#EFEFEF]" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-[#EFEFEF]" />
                  <div className="h-2.5 w-16 animate-pulse rounded bg-[#F3F4F6]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <ErrorMessage
            message={error}
            className="text-xs"
          />
        )}

        {!loading && !error && comments.length === 0 && (
          <p className="py-4 text-center text-xs text-[#8A8A8A]">
            No comments yet. Start the conversation!
          </p>
        )}

        {!loading && !error && comments.map((comment) => {
          const author = getCommentAuthor(comment);
          const authorId =
            author?._id || (typeof comment.userId === "string" ? comment.userId : null);
          const isCommentOwner = Boolean(
            user?._id && authorId && String(user._id) === String(authorId)
          );
          const canDelete = isCommentOwner || isPostOwner;
          const username = author?.username || "snapspace";
          const isEditing = editingId === comment._id;

          return (
            <div key={comment._id} className="group flex items-start gap-3">
              <Link href={author?.username ? `/profile/${author.username}` : "#"} className="shrink-0">
                <Avatar
                  src={author?.profileImage}
                  name={author?.fullName || username}
                  username={username}
                  size="xs"
                />
              </Link>

              <div className="min-w-0 flex-1">
                {isEditing ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      maxLength={LIMITS.commentMax}
                      className="w-full resize-none rounded-lg border border-[#DBDBDB] bg-[#FAFAFA] px-2.5 py-1.5 text-xs text-[#262626] outline-none focus:border-[#A0A0A0] focus:bg-white"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(comment._id)}
                        disabled={savingEdit}
                        className="inline-flex items-center gap-1 rounded-md bg-[#0095F6] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1877F2] disabled:bg-[#B2DFFC]"
                      >
                        {savingEdit ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Check className="h-3 w-3" />
                        )}
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditText("");
                        }}
                        className="inline-flex items-center gap-1 rounded-md bg-[#EFEFEF] px-2.5 py-1 text-[11px] font-semibold text-[#555555] hover:bg-[#E4E4E4]"
                      >
                        <X className="h-3 w-3" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="break-words text-[13px] leading-relaxed text-[#262626]">
                      <Link
                        href={author?.username ? `/profile/${author.username}` : "#"}
                        className="mr-1.5 font-bold hover:underline"
                      >
                        {username}
                      </Link>
                      {comment.text}
                    </p>
                    <div className="mt-1 flex items-center gap-3 text-[11px] text-[#8A8A8A]">
                      <span>{formatRelativeTime(comment.createdAt)}</span>
                      {isCommentOwner && (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(comment)}
                          className="inline-flex items-center gap-1 font-medium text-[#777777] opacity-80 transition hover:text-[#262626] sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(comment._id)}
                          disabled={deletingId === comment._id}
                          className="inline-flex items-center gap-1 font-medium text-red-500 opacity-80 transition hover:text-red-700 disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          {deletingId === comment._id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="h-3 w-3" />
                          )}
                          Delete
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {pagination?.hasMore && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => fetchComments((pagination.page || 1) + 1, true)}
              disabled={loadingMore}
              className="text-xs font-semibold text-[#0095F6] hover:underline disabled:opacity-60"
            >
              {loadingMore ? "Loading..." : "Load more comments"}
            </button>
          </div>
        )}
      </div>

      {/* Add Comment Form */}
      <form
        onSubmit={handleAddComment}
        className="mt-auto border-t border-[#E7E7E7] pt-3"
      >
        {submitError && <p className="mb-2 text-[11px] text-red-600">{submitError}</p>}
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            maxLength={LIMITS.commentMax}
            disabled={submitting}
            placeholder="Add a comment…"
            aria-label="Add a comment"
            className="min-w-0 flex-1 bg-transparent py-1 text-[13px] text-[#262626] placeholder:text-[#A0A0A0] outline-none"
          />
          <button
            type="submit"
            disabled={!newText.trim() || submitting}
            className="shrink-0 text-xs font-bold text-[#0095F6] transition hover:text-[#1877F2] disabled:cursor-not-allowed disabled:text-[#B2DFFC]"
          >
            {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
