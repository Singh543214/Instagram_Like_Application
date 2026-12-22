"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, Eye, EyeOff, Loader2, Trash2, X } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";
import { LIMITS, USERNAME_REGEX, validateImageFile } from "@/utils/validators";
import Avatar from "./Avatar";
import ErrorMessage from "./ErrorMessage";

const TABS = [
  { id: "profile", label: "Edit profile" },
  { id: "password", label: "Password" },
  { id: "danger", label: "Account" }
];

export default function EditProfileModal({ isOpen, onClose, profile, onProfileUpdated }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("profile");

  // Profile form state
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  // Profile image state
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [imageSuccess, setImageSuccess] = useState("");

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Delete account state
  const [confirmDeleteText, setConfirmDeleteText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (isOpen && profile) {
      setActiveTab("profile");
      setFullName(profile.fullName || "");
      setUsername(profile.username || "");
      setBio(profile.bio || "");
      setProfileError("");
      setProfileSuccess("");
      setImageError("");
      setImageSuccess("");
      setSelectedFile(null);
      setPreviewUrl("");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordError("");
      setPasswordSuccess("");
      setConfirmDeleteText("");
      setDeleteError("");
    }
  }, [isOpen, profile]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !profile) return null;

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setImageError(validationError);
      setImageSuccess("");
      setSelectedFile(null);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageError("");
    setImageSuccess("");
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUploadImage = async () => {
    if (!selectedFile) return;

    setUploadingImage(true);
    setImageError("");
    setImageSuccess("");

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await api.patch("/users/profile-image", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const updatedUser = response?.data?.data?.user;
      if (updatedUser) {
        setUser(updatedUser);
        onProfileUpdated(updatedUser);
      }
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl("");
      }
      setImageSuccess("Profile photo updated.");
    } catch (error) {
      setImageError(getApiErrorMessage(error, "Failed to update profile photo."));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    const trimmedName = fullName.trim();
    const normalizedUsername = username.trim().toLowerCase();
    const trimmedBio = bio.trim();

    if (trimmedName.length < LIMITS.fullNameMin || trimmedName.length > LIMITS.fullNameMax) {
      setProfileError(`Full name must be between ${LIMITS.fullNameMin} and ${LIMITS.fullNameMax} characters.`);
      return;
    }
    if (!USERNAME_REGEX.test(normalizedUsername)) {
      setProfileError(
        "Username must be 3–30 characters using lowercase letters, numbers, dots, or underscores."
      );
      return;
    }
    if (trimmedBio.length > LIMITS.bioMax) {
      setProfileError(`Bio must not exceed ${LIMITS.bioMax} characters.`);
      return;
    }

    setSavingProfile(true);
    try {
      const response = await api.patch("/users/profile", {
        fullName: trimmedName,
        username: normalizedUsername,
        bio: trimmedBio
      });

      const updatedUser = response?.data?.data?.user;
      if (updatedUser) {
        setUser(updatedUser);
        onProfileUpdated(updatedUser);
        setProfileSuccess("Profile saved successfully.");

        if (updatedUser.username !== profile.username) {
          onClose();
          router.replace(`/profile/${updatedUser.username}`);
        }
      }
    } catch (error) {
      setProfileError(getApiErrorMessage(error, "Failed to update profile."));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }
    if (newPassword.length < LIMITS.passwordMin) {
      setPasswordError(`New password must be at least ${LIMITS.passwordMin} characters long.`);
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("New password must be different from your current password.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      await api.patch("/auth/change-password", {
        currentPassword,
        newPassword
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordSuccess("Password updated successfully.");
    } catch (error) {
      setPasswordError(getApiErrorMessage(error, "Failed to change password."));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError("");
    if (confirmDeleteText.trim().toLowerCase() !== profile.username.toLowerCase()) {
      setDeleteError(`Please type "${profile.username}" to confirm.`);
      return;
    }

    setDeletingAccount(true);
    try {
      await api.delete("/users/account");
      setUser(null);
      onClose();
      router.replace("/login");
    } catch (error) {
      setDeleteError(getApiErrorMessage(error, "Failed to delete account."));
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E7E7E7] px-5 py-4">
          <h2 id="edit-profile-title" className="text-base font-bold text-[#262626]">
            Profile settings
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

        {/* Tabs */}
        <div className="flex border-b border-[#E7E7E7] px-5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-3 text-xs font-semibold tracking-wide transition ${
                  isActive ? "text-[#262626]" : "text-[#8A8A8A] hover:text-[#555555]"
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#262626]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-5 py-5">
          {activeTab === "profile" && (
            <div className="space-y-6">
              {/* Profile photo uploader */}
              <div className="rounded-xl border border-[#E8E8E8] bg-[#FAFAFA] p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <Avatar
                      src={previewUrl || profile.profileImage}
                      name={profile.fullName}
                      username={profile.username}
                      size="lg"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#262626]">@{profile.username}</p>
                      <p className="text-xs text-[#8A8A8A]">JPEG, PNG, or WebP · Max 5 MB</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFEFEF] px-3 py-1.5 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Change photo
                    </button>
                    {selectedFile && (
                      <button
                        type="button"
                        onClick={handleUploadImage}
                        disabled={uploadingImage}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0095F6] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1877F2] disabled:bg-[#B2DFFC]"
                      >
                        {uploadingImage ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        Upload
                      </button>
                    )}
                  </div>
                </div>
                {imageError && <ErrorMessage message={imageError} className="mt-3" />}
                {imageSuccess && (
                  <p className="mt-3 text-xs font-medium text-emerald-600">{imageSuccess}</p>
                )}
              </div>

              {/* Profile info form */}
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label
                    htmlFor="edit-full-name"
                    className="mb-1.5 block text-xs font-semibold text-[#262626]"
                  >
                    Full name
                  </label>
                  <input
                    id="edit-full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    maxLength={LIMITS.fullNameMax}
                    className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-3.5 text-sm text-[#262626] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-username"
                    className="mb-1.5 block text-xs font-semibold text-[#262626]"
                  >
                    Username
                  </label>
                  <input
                    id="edit-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase())}
                    maxLength={LIMITS.usernameMax}
                    className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-3.5 text-sm text-[#262626] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                  />
                  <p className="mt-1 text-[11px] text-[#8A8A8A]">
                    3–30 characters: lowercase letters, numbers, dots (.), or underscores (_).
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="edit-bio" className="text-xs font-semibold text-[#262626]">
                      Bio
                    </label>
                    <span className="text-[11px] text-[#8A8A8A]">
                      {bio.length}/{LIMITS.bioMax}
                    </span>
                  </div>
                  <textarea
                    id="edit-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    maxLength={LIMITS.bioMax}
                    placeholder="Write a short bio about yourself..."
                    className="w-full resize-none rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#262626] placeholder:text-[#A0A0A0] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                  />
                </div>

                {profileError && <ErrorMessage message={profileError} />}
                {profileSuccess && (
                  <p className="text-xs font-medium text-emerald-600">{profileSuccess}</p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg bg-[#EFEFEF] px-4 py-2 text-xs font-semibold text-[#262626] transition hover:bg-[#E4E4E4]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0095F6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1877F2] disabled:bg-[#B2DFFC]"
                  >
                    {savingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Save changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === "password" && (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label
                  htmlFor="current-password"
                  className="mb-1.5 block text-xs font-semibold text-[#262626]"
                >
                  Current password
                </label>
                <div className="relative">
                  <input
                    id="current-password"
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-3.5 pr-16 text-sm text-[#262626] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#555555] hover:text-[#262626]"
                  >
                    {showCurrent ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1.5 block text-xs font-semibold text-[#262626]"
                >
                  New password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-3.5 pr-16 text-sm text-[#262626] placeholder:text-[#A0A0A0] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#555555] hover:text-[#262626]"
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="mb-1.5 block text-xs font-semibold text-[#262626]"
                >
                  Confirm new password
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-3.5 text-sm text-[#262626] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                />
              </div>

              {passwordError && <ErrorMessage message={passwordError} />}
              {passwordSuccess && (
                <p className="text-xs font-medium text-emerald-600">{passwordSuccess}</p>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0095F6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1877F2] disabled:bg-[#B2DFFC]"
                >
                  {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Update password
                </button>
              </div>
            </form>
          )}

          {activeTab === "danger" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
                <h3 className="text-sm font-bold text-red-700">Delete account</h3>
                <p className="mt-1 text-xs leading-relaxed text-red-600">
                  This permanently deletes your snapspace account and profile photo. This action
                  cannot be undone.
                </p>

                <div className="mt-4">
                  <label
                    htmlFor="confirm-delete-username"
                    className="mb-1.5 block text-xs font-semibold text-[#262626]"
                  >
                    Type <span className="font-bold">{profile.username}</span> to confirm
                  </label>
                  <input
                    id="confirm-delete-username"
                    type="text"
                    value={confirmDeleteText}
                    onChange={(e) => setConfirmDeleteText(e.target.value)}
                    placeholder={profile.username}
                    className="h-10 w-full rounded-[7px] border border-red-200 bg-white px-3.5 text-sm text-[#262626] outline-none transition focus:border-red-400"
                  />
                </div>

                {deleteError && <ErrorMessage message={deleteError} className="mt-3" />}

                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={
                    deletingAccount ||
                    confirmDeleteText.trim().toLowerCase() !== profile.username.toLowerCase()
                  }
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingAccount ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Permanently delete account
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
