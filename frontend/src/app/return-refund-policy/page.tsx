import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description:
    "Read YourSecretSanta's 7-day easy return, replacement, and refund policy for damaged or defective gifts.",
  alternates: { canonical: "/return-refund-policy" },
};

export default function ReturnRefundPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-foreground">
        Return &amp; Refund Policy
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-taupe sm:text-base">
        <p>
          We want every gift from YourSecretSanta to arrive in pristine condition. If your
          order arrives damaged, defective, or incorrect, you may request a free replacement
          or full refund within 7 days of delivery.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          How to Initiate a Return
        </h2>
        <p>
          Email us at concierge@yoursecretsanta.in with your Order Number and clear photos
          or an unboxing video within 48 hours of receiving a damaged item. Our concierge
          team will arrange reverse pickup at no extra cost.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Refund Processing
        </h2>
        <p>
          Approved refunds for prepaid Razorpay orders are credited back to the original
          payment method within 5–7 business days.
        </p>
      </div>
    </article>
  );
}
