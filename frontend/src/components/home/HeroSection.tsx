"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Gift, ShieldCheck } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-surface-muted/60 via-background to-background">
      {/* Subtle decorative champagne-gold accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-burgundy/8 blur-3xl"
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        {/* Editorial Copy */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-surface px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-burgundy shadow-xs"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            Curated Luxury Gifting • India
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          >
            Make Every Moment{" "}
            <span className="italic text-burgundy">Unforgettable</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-taupe sm:text-lg"
          >
            Discover thoughtfully curated keepsakes, everlasting golden roses, ambient
            lamps, and charming couple tokens—wrapped in signature packaging and delivered
            across India.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-semibold text-background shadow-md transition hover:bg-burgundy-dark"
            >
              Shop Now
              <ArrowRight className="h-4 w-4 text-gold-soft" aria-hidden="true" />
            </Link>
            <Link
              href="/collections/romantic-gifts"
              className="inline-flex items-center gap-2 rounded-full border border-burgundy/30 bg-surface px-7 py-3.5 text-sm font-semibold text-foreground transition hover:border-burgundy hover:bg-surface-muted"
            >
              Explore Gifts
            </Link>
          </motion.div>

          {/* Trust Micro-bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-10 flex flex-wrap items-center gap-6 border-t border-border/80 pt-6 text-xs font-medium text-taupe sm:text-sm"
          >
            <span className="flex items-center gap-2">
              <Gift className="h-4 w-4 text-burgundy" aria-hidden="true" />
              Signature Gift Box Included
            </span>
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-burgundy" aria-hidden="true" />
              Razorpay Verified &amp; COD Available
            </span>
          </motion.div>
        </div>

        {/* Hero Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.12 }}
          className="relative lg:col-span-6"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-gold/40 bg-surface shadow-xl">
            <Image
              src="/images/hero-gifting.svg"
              alt="Luxury curated gift box with champagne gold ribbon – YourSecretSanta India"
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          {/* Floating Editorial Badge */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-4 left-4 hidden rounded-2xl border border-gold/50 bg-surface/95 px-5 py-3.5 shadow-lg backdrop-blur-sm sm:block"
          >
            <p className="text-[11px] font-semibold uppercase tracking-widest text-burgundy">
              Most Gifted This Week
            </p>
            <p className="mt-0.5 font-serif text-base font-semibold text-foreground">
              Twirling Rose Lamp &amp; Golden Rose
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
