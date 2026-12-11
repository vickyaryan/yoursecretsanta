import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, Gift, Heart, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us – Luxury Indian Gifting Boutique",
  description:
    "Learn the story behind YourSecretSanta—curating thoughtful keepsakes, romantic tokens, and luxury gift boxes across India.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-burgundy">
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          Our Story
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-foreground sm:text-5xl">
          Crafted to Make Every Moment Unforgettable
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-taupe">
          YourSecretSanta was born from a simple belief: gifting in India deserves warmth,
          craftsmanship, and effortless elegance. Whether you are celebrating an anniversary,
          surprising a friend on their birthday, or choosing a Secret Santa keepsake, we
          curate pieces designed to be remembered long after the ribbon is untied.
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="rounded-3xl border border-border bg-surface p-7">
          <Gift className="h-7 w-7 text-burgundy" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-foreground">
            Thoughtful Curation
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-taupe">
            Every item in our boutique is handpicked for aesthetic charm, tactile quality,
            and genuine emotional resonance.
          </p>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-7">
          <Heart className="h-7 w-7 text-burgundy" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-foreground">
            Signature Presentation
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-taupe">
            We believe the unboxing moment matters just as much as the gift inside—every box
            arrives ready to present.
          </p>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-7">
          <Sparkles className="h-7 w-7 text-burgundy" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-foreground">
            Pan-India Care
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-taupe">
            From metro cities to cozy towns, we partner with trusted logistics carriers to
            deliver your surprises safely on time.
          </p>
        </div>
      </div>

      <div className="mt-14 text-center">
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 rounded-full bg-burgundy px-8 py-3.5 text-sm font-semibold text-background transition hover:bg-burgundy-dark"
        >
          Explore Our Collection
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
