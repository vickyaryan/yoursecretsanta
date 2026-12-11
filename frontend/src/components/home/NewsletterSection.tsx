"use client";

import React, { useState } from "react";
import { Mail, CheckCircle2 } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not subscribe. Please try again.");
        return;
      }
      setStatus("success");
      setMessage("Welcome to the Secret Santa Circle! Check your inbox for gifting inspiration.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <section className="border-t border-border bg-burgundy text-background">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold/20 text-gold">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-5 font-serif text-3xl font-semibold sm:text-4xl">
          Join the Secret Santa Circle
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-background/80 sm:text-base">
          Receive early access to limited-edition keepsakes, seasonal gifting guides, and
          exclusive subscriber offers.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="newsletter-email" className="visually-hidden">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 rounded-full border border-gold/40 bg-background px-5 py-3 text-sm text-foreground placeholder:text-taupe/70 focus:border-gold focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="shrink-0 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-foreground shadow-sm transition hover:bg-gold-soft disabled:opacity-70"
          >
            {status === "loading" ? "Subscribing..." : "Subscribe"}
          </button>
        </form>

        {status === "success" && (
          <p
            role="status"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-gold-soft"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {message}
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="mt-4 text-sm font-medium text-red-200">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
