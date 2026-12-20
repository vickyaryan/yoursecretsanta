"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2, UserPlus, Lock } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";
import { PasswordInput } from "@/components/ui/PasswordInput";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSentMessage(null);
    setNotFound(false);
    setErrorMsg(null);
    try {
      const res = await apiClient.post<{
        sent: boolean;
        emailDelivered?: boolean;
        message: string;
      }>("/auth/forgot-password", { email: email.trim() });
      setSentMessage(
        res.data?.message || "Verification code has been sent to your email."
      );
      setCodeSent(true);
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

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!code.trim()) {
      setErrorMsg("Please enter the 6-digit verification code sent to your email.");
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    setResetLoading(true);
    try {
      await apiClient.post("/auth/reset-password", {
        token: code.trim(),
        newPassword,
      });
      setResetDone(true);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : "Verification code is invalid or expired."
      );
    } finally {
      setResetLoading(false);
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
            {codeSent ? (
              <Lock className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Mail className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              {resetDone
                ? "Password Updated"
                : codeSent
                  ? "Enter Verification Code"
                  : "Forgot Password"}
            </h1>
            <p className="text-xs text-taupe">
              {resetDone
                ? "Your password has been changed successfully"
                : codeSent
                  ? `Enter the 6-digit code sent to ${email.trim()}`
                  : "Enter your registered email to receive a verification code"}
            </p>
          </div>
        </div>

        {resetDone ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <p>Your password has been updated successfully. You can now sign in.</p>
            </div>
            <Link
              href="/account"
              className="inline-block rounded-full bg-burgundy px-5 py-2 text-xs font-semibold text-background"
            >
              Sign In Now
            </Link>
          </div>
        ) : codeSent ? (
          <form onSubmit={handleResetSubmit} className="mt-6 space-y-4">
            {sentMessage && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <p>{sentMessage}</p>
              </div>
            )}

            <div>
              <label htmlFor="fp-code" className="block text-xs font-semibold">
                6-Digit Verification Code
              </label>
              <input
                id="fp-code"
                type="text"
                inputMode="numeric"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. 482910"
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm tracking-widest"
              />
            </div>

            <div>
              <label htmlFor="fp-new-pass" className="block text-xs font-semibold">
                New Password (min 8 chars)
              </label>
              <PasswordInput
                id="fp-new-pass"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                wrapperClassName="mt-1"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="fp-conf-pass" className="block text-xs font-semibold">
                Confirm New Password
              </label>
              <PasswordInput
                id="fp-conf-pass"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                wrapperClassName="mt-1"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
              />
            </div>

            {errorMsg && (
              <div className="rounded-2xl bg-red-50 p-4 text-xs text-red-800">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={resetLoading}
              className="w-full rounded-full bg-burgundy py-3 text-sm font-semibold text-background transition hover:bg-burgundy-dark disabled:opacity-60"
            >
              {resetLoading ? "Updating..." : "Verify Code & Update Password"}
            </button>

            <button
              type="button"
              onClick={() => {
                setCodeSent(false);
                setErrorMsg(null);
              }}
              className="w-full text-center text-xs font-semibold text-burgundy hover:underline"
            >
              Use a different email / Resend code
            </button>
          </form>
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
              {loading ? "Sending..." : "Send Verification Code"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
