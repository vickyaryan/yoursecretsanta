"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, LifeBuoy } from "lucide-react";
import { useDashboardAuth } from "@/components/providers/DashboardAuthProvider";

export default function CustomerSupportPage() {
  const { user } = useDashboardAuth();
  const searchParams = useSearchParams();
  const [subject, setSubject] = useState(
    searchParams.get("order")
      ? `Support Request for Order ${searchParams.get("order")}`
      : ""
  );
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user?.name || "Customer",
          email: user?.email || "",
          phone: user?.phone || "",
          subject,
          message,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setStatus("sent");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Concierge Support
        </h1>
        <p className="text-sm text-taupe">
          Need help with an order, return, or gift wrapping? Send us a message.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-burgundy">
          <LifeBuoy className="h-4 w-4" aria-hidden="true" />
          New Support Ticket
        </div>

        <div>
          <label htmlFor="sup-subject" className="block text-xs font-semibold">
            Subject / Order Number
          </label>
          <input
            id="sup-subject"
            type="text"
            required
            minLength={3}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Return request for YSS-20261211-XXXX"
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="sup-msg" className="block text-xs font-semibold">
            Details
          </label>
          <textarea
            id="sup-msg"
            required
            minLength={10}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
          />
        </div>

        {status === "sent" && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Support ticket submitted! Our concierge team will respond within 24 hours.
          </p>
        )}
        {status === "error" && (
          <p className="text-xs font-medium text-red-700">
            Could not submit request. Please try again.
          </p>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-full bg-burgundy px-7 py-2.5 text-sm font-semibold text-background"
        >
          {status === "sending" ? "Submitting..." : "Submit Support Request"}
        </button>
      </form>
    </div>
  );
}
