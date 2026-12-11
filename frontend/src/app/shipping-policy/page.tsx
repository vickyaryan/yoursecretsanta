import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
  description:
    "Pan-India shipping timelines, free delivery threshold, and gift packaging standards at YourSecretSanta.",
  alternates: { canonical: "/shipping-policy" },
};

export default function ShippingPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-foreground">
        Shipping &amp; Delivery Policy
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-taupe sm:text-base">
        <p>
          All orders placed on YourSecretSanta are carefully inspected, gift-wrapped, and
          dispatched within 24–48 business hours from our fulfillment centers.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Shipping Charges
        </h2>
        <p>
          Orders totaling ₹999 or more qualify for complimentary pan-India shipping. For
          orders below ₹999, a flat shipping charge of ₹79 applies.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Estimated Delivery Timelines
        </h2>
        <p>
          Metro cities typically receive orders within 2–4 business days after dispatch.
          Non-metro and tier-2/3 cities typically receive orders within 4–6 business days.
        </p>
      </div>
    </article>
  );
}
