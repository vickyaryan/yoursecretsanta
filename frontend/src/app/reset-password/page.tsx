"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Lock, CheckCircle2 } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";
import { PasswordInput } from "@/components/ui/PasswordInput";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") || "");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!token) {
      setErrorMsg("Missing password reset token. Please use the link from your email.");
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
    setLoading(true);
    try {
      await apiClient.post("/auth/reset-password", { token, newPassword });
      setDone(true);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : "Reset link is invalid or expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-border bg-surface p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-burgundy text-gold">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              Set New Password
            </h1>
            <p className="text-xs text-taupe">
              Choose a strong password for your account
            </p>
          </div>
        </div>

        {done ? (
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
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="rp-pass" className="block text-xs font-semibold">
                New Password
              </label>
              <PasswordInput
                id="rp-pass"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                wrapperClassName="mt-1"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="rp-confirm" className="block text-xs font-semibold">
                Confirm New Password
              </label>
              <PasswordInput
                id="rp-confirm"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                wrapperClassName="mt-1"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-red-50 p-3 text-xs text-red-800">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-burgundy py-3 text-sm font-semibold text-background transition hover:bg-burgundy-dark disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
