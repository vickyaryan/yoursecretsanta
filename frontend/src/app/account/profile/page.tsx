"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Mail } from "lucide-react";
import { useDashboardAuth } from "@/components/providers/DashboardAuthProvider";
import { apiClient, ApiError } from "@/lib/api-client";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number")
    .optional()
    .or(z.literal("")),
});

export default function CustomerProfilePage() {
  const { user, refreshProfile } = useDashboardAuth();
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
    },
  });

  const onSubmit = async (values: z.infer<typeof profileSchema>) => {
    setSavedMsg(null);
    setErrorMsg(null);
    try {
      await apiClient.patch("/users/me", {
        name: values.name,
        phone: values.phone || undefined,
      });
      await refreshProfile();
      setSavedMsg("Profile updated successfully.");
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : "Failed to update profile");
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">My Profile</h1>
        <p className="text-sm text-taupe">
          Manage your personal details and contact preferences.
        </p>
      </div>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-8"
      >
        <div>
          <label htmlFor="prof-name" className="block text-xs font-semibold">
            Full Name
          </label>
          <input
            id="prof-name"
            type="text"
            {...form.register("name")}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
          />
          {form.formState.errors.name && (
            <p className="mt-1 text-xs text-red-700">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prof-email" className="block text-xs font-semibold">
            Email Address
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              id="prof-email"
              type="email"
              value={user?.email || ""}
              disabled
              className="flex-1 rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-taupe"
            />
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-foreground">
              <Mail className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
              {user?.isEmailVerified ? "Verified" : "Pending"}
            </span>
          </div>
        </div>

        <div>
          <label htmlFor="prof-phone" className="block text-xs font-semibold">
            Mobile Number
          </label>
          <input
            id="prof-phone"
            type="tel"
            {...form.register("phone")}
            placeholder="9876543210"
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
          />
          {form.formState.errors.phone && (
            <p className="mt-1 text-xs text-red-700">
              {form.formState.errors.phone.message}
            </p>
          )}
        </div>

        {savedMsg && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {savedMsg}
          </p>
        )}
        {errorMsg && <p className="text-xs font-medium text-red-700">{errorMsg}</p>}

        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="rounded-full bg-burgundy px-7 py-2.5 text-sm font-semibold text-background hover:bg-burgundy-dark disabled:opacity-60"
        >
          {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
