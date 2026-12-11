"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Could not send message.");
      } else {
        setStatus("sent");
        setFeedback("Thank you for reaching out! Our gifting concierge will reply within 24 hours.");
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-burgundy">
            Gifting Concierge
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-foreground sm:text-5xl">
            We&apos;d Love to Hear From You
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-taupe sm:text-base">
            Questions about bulk corporate gifting, custom gift notes, or an existing order?
            Reach out to our team and we will gladly assist.
          </p>

          <div className="mt-8 space-y-4 text-sm text-foreground">
            <p className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-burgundy" aria-hidden="true" />
              <span>concierge@yoursecretsanta.in</span>
            </p>
            <p className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-burgundy" aria-hidden="true" />
              <span>+91 98765 43210 (Mon–Sat, 10 AM – 7 PM IST)</span>
            </p>
            <p className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-burgundy" aria-hidden="true" />
              <span>New Delhi &amp; Mumbai, India</span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="block text-xs font-semibold text-foreground">
                  Your Name
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="block text-xs font-semibold text-foreground">
                  Email Address
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-phone" className="block text-xs font-semibold text-foreground">
                  Phone (Optional)
                </label>
                <input
                  id="c-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="c-subject" className="block text-xs font-semibold text-foreground">
                  Subject
                </label>
                <input
                  id="c-subject"
                  type="text"
                  required
                  minLength={3}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="c-message" className="block text-xs font-semibold text-foreground">
                Message
              </label>
              <textarea
                id="c-message"
                required
                minLength={10}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={status === "sending"}
              className="rounded-full bg-burgundy px-8 py-3 text-sm font-semibold text-background transition hover:bg-burgundy-dark disabled:opacity-60"
            >
              {status === "sending" ? "Sending..." : "Send Message"}
            </button>

            {status === "sent" && (
              <p className="flex items-center gap-2 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {feedback}
              </p>
            )}
            {status === "error" && (
              <p className="text-sm font-medium text-red-700">{feedback}</p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
