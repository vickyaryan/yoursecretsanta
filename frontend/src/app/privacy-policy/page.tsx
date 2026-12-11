import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How YourSecretSanta collects, protects, and uses your personal and order information.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-foreground">Privacy Policy</h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-taupe sm:text-base">
        <p>
          YourSecretSanta respects your privacy and is committed to protecting your personal
          information. We collect only the details necessary to fulfill your gift orders,
          provide customer support, and improve your shopping experience.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Payment Security
        </h2>
        <p>
          Online payments are processed securely via Razorpay. We never store your card
          numbers, CVV, or UPI PINs on our servers.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Data Protection
        </h2>
        <p>
          We never sell or rent your personal contact information to third parties. For
          data inquiries, contact concierge@yoursecretsanta.in.
        </p>
      </div>
    </article>
  );
}
