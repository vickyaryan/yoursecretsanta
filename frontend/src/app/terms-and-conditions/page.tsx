import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms of service governing purchases, pricing, and delivery on YourSecretSanta.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-foreground">
        Terms &amp; Conditions
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-taupe sm:text-base">
        <p>
          By accessing and placing orders on YourSecretSanta, you agree to the terms
          outlined below. All prices are listed in Indian Rupees (INR) and are inclusive of
          applicable taxes.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Orders &amp; Availability
        </h2>
        <p>
          We reserve the right to limit quantities or cancel orders in case of inventory
          discrepancies or suspected fraudulent activity, with a full refund issued for any
          prepaid amount.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Governing Law
        </h2>
        <p>
          These terms are governed by the laws of India, with jurisdiction in New Delhi.
        </p>
      </div>
    </article>
  );
}
