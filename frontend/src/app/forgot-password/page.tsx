"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2, UserPlus } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSentMessage(null);
    setNotFound(false);
    setErrorMsg(null);
    try {
      const res = await apiClient.post<{ sent: boolean; message: string }>(
        "/auth/forgot-password",
        { email: email.trim() }
      );
      setSentMessage(
        res.data?.message || "Password reset link has been sent to your email."
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
        setErrorMsg(
          err.message ||
            "No account found with this email address. Please create a profile."
        );
      } else {
        setErrorMsg(
          err instanceof ApiError
            ? err.message
            : "Could not process request. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-border bg-surface p-8 shadow-sm">
        <Link
          href="/account"
          className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Sign In
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-burgundy text-gold">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              Forgot Password
            </h1>
            <p className="text-xs text-taupe">
              Enter your registered email to receive a reset link
            </p>
          </div>
        </div>

        {sentMessage ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <p>{sentMessage}</p>
            </div>
            <Link
              href="/account"
              className="inline-block rounded-full bg-burgundy px-5 py-2 text-xs font-semibold text-background"
            >
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="fp-email" className="block text-xs font-semibold">
                Email Address
              </label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
              />
            </div>

            {errorMsg && (
              <div className="space-y-3 rounded-2xl bg-red-50 p-4 text-xs text-red-800">
                <p>{errorMsg}</p>
                {notFound && (
                  <Link
                    href={`/account?mode=register&email=${encodeURIComponent(
                      email.trim()
                    )}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-semibold text-background"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Create Profile Now
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-burgundy py-3 text-sm font-semibold text-background transition hover:bg-burgundy-dark disabled:opacity-60"
            >
              {loading ? "Checking & Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
