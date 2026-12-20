"use client";

import React, { useState } from "react";
import { Shield, LogOut, KeyRound, CheckCircle2 } from "lucide-react";
import { useDashboardAuth } from "@/components/providers/DashboardAuthProvider";
import { apiClient, ApiError } from "@/lib/api-client";
import { PasswordInput } from "@/components/ui/PasswordInput";

export default function CustomerSecurityPage() {
  const { user, logout } = useDashboardAuth();
  const [resetMsg, setResetMsg] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  const requestReset = async () => {
    if (!user?.email) return;
    const res = await apiClient.post<{ message: string }>("/auth/forgot-password", {
      email: user.email,
    });
    setResetMsg(res.data.message);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);
    try {
      await apiClient.post("/auth/reset-password", { token, newPassword });
      setPwMsg("Password updated and all other sessions revoked.");
      setToken("");
      setNewPassword("");
    } catch (err) {
      setPwErr(err instanceof ApiError ? err.message : "Failed to reset password");
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Account Security
        </h1>
        <p className="text-sm text-taupe">
          Manage your password and active refresh-token session family.
        </p>
      </div>

      <div className="rounded-3xl border border-border bg-surface p-6 space-y-4">
        <div className="flex items-center gap-2 font-serif text-xl font-semibold">
          <KeyRound className="h-5 w-5 text-burgundy" aria-hidden="true" />
          Password Reset
        </div>
        <p className="text-xs text-taupe">
          Request a secure reset token for <strong>{user?.email}</strong>. Resetting your
          password automatically revokes all active refresh tokens.
        </p>
        <button
          type="button"
          onClick={() => void requestReset()}
          className="rounded-full border border-border px-5 py-2 text-xs font-semibold text-foreground hover:border-burgundy"
        >
          Send Password Reset Token
        </button>
        {resetMsg && <p className="text-xs font-medium text-emerald-800">{resetMsg}</p>}

        <form onSubmit={handleResetPassword} className="space-y-3 border-t border-border pt-4">
          <input
            type="text"
            required
            placeholder="Paste reset token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <PasswordInput
            required
            minLength={8}
            placeholder="New password (min 8 characters)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-full bg-burgundy px-6 py-2 text-xs font-semibold text-background"
          >
            Update Password
          </button>
          {pwMsg && (
            <p className="flex items-center gap-1.5 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {pwMsg}
            </p>
          )}
          {pwErr && <p className="text-xs text-red-700">{pwErr}</p>}
        </form>
      </div>

      <div className="rounded-3xl border border-border bg-surface p-6">
        <div className="flex items-center gap-2 font-serif text-xl font-semibold">
          <Shield className="h-5 w-5 text-burgundy" aria-hidden="true" />
          Active Sessions
        </div>
        <p className="mt-1 text-xs text-taupe">
          Your session uses rotating refresh tokens. Signing out revokes the entire token
          family immediately.
        </p>
        <button
          type="button"
          onClick={() => void logout()}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-red-200 px-5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign Out &amp; Revoke Session Family
        </button>
      </div>
    </div>
  );
}
