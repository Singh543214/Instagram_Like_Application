"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage, getApiFieldErrors } from "@/utils/apiError";
import { EMAIL_REGEX, LIMITS, USERNAME_REGEX } from "@/utils/validators";
import ErrorMessage from "@/components/ErrorMessage";

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!loading && user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  const validateClient = () => {
    const errors = {};
    const trimmedName = fullName.trim();
    const normalizedUsername = username.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < LIMITS.fullNameMin || trimmedName.length > LIMITS.fullNameMax) {
      errors.fullName = `Full name must be between ${LIMITS.fullNameMin} and ${LIMITS.fullNameMax} characters.`;
    }
    if (!USERNAME_REGEX.test(normalizedUsername)) {
      errors.username =
        "Use 3–30 lowercase letters, numbers, dots (.), or underscores (_).";
    }
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (password.length < LIMITS.passwordMin) {
      errors.password = `Password must be at least ${LIMITS.passwordMin} characters.`;
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        password
      });
      router.replace("/");
    } catch (err) {
      const serverFieldErrors = getApiFieldErrors(err);
      if (Object.keys(serverFieldErrors).length > 0) {
        setFieldErrors(serverFieldErrors);
      }
      setFormError(getApiErrorMessage(err, "Could not create your account. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-10 sm:bg-[#F8F9FA]">
      <div className="w-full max-w-[380px]">
        <div className="sm:rounded-xl sm:border sm:border-[#DBDBDB] sm:bg-white sm:px-9 sm:py-10">
          {/* Brand Header */}
          <div className="mb-7 text-center">
            <h1 className="text-[36px] font-bold leading-none tracking-tight text-[#262626]">
              snapspace
            </h1>
            <p className="mt-2 text-[10px] font-bold tracking-[0.2em] text-[#8A8A8A]">
              SOCIAL
            </p>
            <p className="mt-3 text-[13px] font-medium text-[#777777]">
              Sign up to see photos and stories from your friends.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div>
              <label htmlFor="fullName" className="sr-only">
                Full name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Full name"
                maxLength={LIMITS.fullNameMax}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={submitting}
                className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-4 text-[13px] text-[#262626] placeholder:text-[#8A8A8A] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="username" className="sr-only">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="Username"
                maxLength={LIMITS.usernameMax}
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                disabled={submitting}
                className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-4 text-[13px] text-[#262626] placeholder:text-[#8A8A8A] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
              />
              {fieldErrors.username && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.username}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-4 text-[13px] text-[#262626] placeholder:text-[#8A8A8A] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <div className="relative">
                <label htmlFor="password" className="sr-only">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Password (min. 8 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-4 pr-16 text-[13px] text-[#262626] placeholder:text-[#8A8A8A] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
                />
                {password.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#262626] hover:text-[#555555]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                )}
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="sr-only">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={submitting}
                className="h-11 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-4 text-[13px] text-[#262626] placeholder:text-[#8A8A8A] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.confirmPassword}</p>
              )}
            </div>

            {formError && <ErrorMessage message={formError} className="mt-2" />}

            <button
              type="submit"
              disabled={submitting}
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0095F6] text-[13px] font-semibold text-white transition hover:bg-[#1877F2] disabled:cursor-not-allowed disabled:bg-[#B2DFFC]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Sign up"
              )}
            </button>
          </form>
        </div>

        <div className="mt-5 flex h-[58px] items-center justify-center rounded-[7px] border border-[#DBDBDB] bg-white px-4 text-[12px] font-medium text-[#262626]">
          <span>
            Have an account?{" "}
            <Link href="/login" className="font-bold text-[#0095F6] hover:underline">
              Log in
            </Link>
          </span>
        </div>

        <p className="mt-8 text-center text-[10px] font-medium tracking-wider text-[#B0B0B0]">
          © 2026 SNAPSPACE
        </p>
      </div>
    </main>
  );
}

