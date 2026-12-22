"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/utils/apiError";
import ErrorMessage from "@/components/ErrorMessage";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, login } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier) {
      setError("Please enter your email or username.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      await login({
        identifier: trimmedIdentifier.toLowerCase(),
        password
      });
      router.replace("/");
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid email/username or password."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-10 sm:bg-[#F8F9FA]">
      <div className="w-full max-w-[350px]">
        {/* Primary Login Card */}
        <div className="sm:rounded-xl sm:border sm:border-[#DBDBDB] sm:bg-white sm:px-9 sm:py-10">
          {/* Brand Header */}
          <div className="mb-9 text-center">
            <h1 className="text-[36px] font-bold leading-none tracking-tight text-[#262626]">
              snapspace
            </h1>
            <p className="mt-2 text-[10px] font-bold tracking-[0.2em] text-[#8A8A8A]">
              SOCIAL
            </p>
            <p className="mt-4 text-[13px] text-[#777777]">
              Share the moments that matter.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div>
              <label htmlFor="identifier" className="sr-only">
                Email or username
              </label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder="Email or username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={submitting}
                className="h-12 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-4 text-[13px] text-[#262626] placeholder:text-[#8A8A8A] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
              />
            </div>

            <div className="relative">
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                className="h-12 w-full rounded-[7px] border border-[#DBDBDB] bg-[#FAFAFA] px-4 pr-16 text-[13px] text-[#262626] placeholder:text-[#8A8A8A] outline-none transition focus:border-[#A0A0A0] focus:bg-white"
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

            {error && <ErrorMessage message={error} className="mt-2" />}

            <button
              type="submit"
              disabled={submitting}
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0095F6] text-[13px] font-semibold text-white transition hover:bg-[#1877F2] disabled:cursor-not-allowed disabled:bg-[#B2DFFC]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                "Log in"
              )}
            </button>
          </form>
        </div>

        {/* Sign up link card */}
        <div className="mt-6 flex h-[58px] items-center justify-center rounded-[7px] border border-[#DBDBDB] bg-white px-4 text-[12px] font-medium text-[#262626]">
          <span>
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-bold text-[#0095F6] hover:underline"
            >
              Sign up
            </Link>
          </span>
        </div>

        {/* Footer */}
        <p className="mt-10 text-center text-[10px] font-medium tracking-wider text-[#B0B0B0]">
          © 2026 SNAPSPACE
        </p>
      </div>
    </main>
  );
}

