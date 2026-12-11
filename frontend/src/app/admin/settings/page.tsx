"use client";

import React, { useState } from "react";
import { CheckCircle2, Settings } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";

export default function AdminSettingsPage() {
  const [codEnabled, setCodEnabled] = useState("true");
  const [storeName, setStoreName] = useState("YourSecretSanta");
  const [contactEmail, setContactEmail] = useState("concierge@yoursecretsanta.in");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    try {
      await apiClient.put("/admin/settings", { key: "cod_enabled", value: codEnabled });
      await apiClient.put("/admin/settings", { key: "store_name", value: storeName });
      await apiClient.put("/admin/settings", { key: "contact_email", value: contactEmail });
      setMsg("Store settings saved to PostgreSQL.");
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Failed to save settings");
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Store Settings
        </h1>
        <p className="text-sm text-taupe">
          Configure storefront metadata, payment options, and contact details.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-burgundy">
          <Settings className="h-4 w-4" aria-hidden="true" />
          General &amp; Payment Settings
        </div>

        <div>
          <label className="block text-xs font-semibold">Store Name</label>
          <input
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold">Concierge Email</label>
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold">Cash on Delivery (COD)</label>
          <select
            value={codEnabled}
            onChange={(e) => setCodEnabled(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
          >
            <option value="true">Enabled</option>
            <option value="false">Disabled</option>
          </select>
        </div>

        {msg && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {msg}
          </p>
        )}
        {err && <p className="text-xs text-red-700">{err}</p>}

        <button
          type="submit"
          className="rounded-full bg-burgundy px-7 py-2.5 text-sm font-semibold text-background"
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}
