import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ)",
  description:
    "Find answers about pan-India shipping, gift wrapping, Cash on Delivery, Razorpay payments, and returns at YourSecretSanta.",
  alternates: { canonical: "/faq" },
};

const FAQS = [
  {
    q: "Do you include gift wrapping with orders?",
    a: "Yes! Every YourSecretSanta order includes complimentary signature gift packaging, ready to present to your loved one.",
  },
  {
    q: "How long does delivery take across India?",
    a: "Orders are dispatched within 24–48 hours. Metro cities typically receive deliveries in 2–4 business days, while other locations take 4–6 business days.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept UPI (GPay, PhonePe, Paytm), Credit & Debit Cards, NetBanking via Razorpay, as well as Cash on Delivery (COD) on eligible orders.",
  },
  {
    q: "Is shipping free?",
    a: "Yes, we offer complimentary pan-India shipping on all orders above ₹999. For orders below ₹999, a standard shipping fee of ₹79 applies.",
  },
  {
    q: "What if my gift arrives damaged?",
    a: "We pack every item with multi-layer cushioning. In the rare event of transit damage, share an unboxing photo within 48 hours of delivery for a free replacement or full refund.",
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl font-semibold text-foreground sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-sm text-taupe sm:text-base">
          Everything you need to know about ordering, gift wrapping, and delivery.
        </p>

        <div className="mt-10 space-y-4">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-border bg-surface p-5"
              open
            >
              <summary className="flex cursor-pointer list-none items-center justify-between font-serif text-xl font-semibold text-foreground">
                {item.q}
                <span className="text-burgundy transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-taupe">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
