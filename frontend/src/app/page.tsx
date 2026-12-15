import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import {
  Gift,
  Truck,
  ShieldCheck,
  Sparkles,
  Quote,
  Camera,
  ArrowRight,
} from "lucide-react";
import { getAllActiveProducts, getCategories } from "@/lib/data/store";
import { getSiteUrl } from "@/lib/format";
import { HeroSection } from "@/components/home/HeroSection";
import { ProductShelf } from "@/components/home/ProductShelf";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { FadeInUp, StaggerGrid, StaggerItem } from "@/components/motion/MotionPrimitives";

const WHY_US = [
  {
    icon: Gift,
    title: "Luxury Gift-Ready Packaging",
    desc: "Every order arrives in a curated keepsake box finished with champagne ribbon—ready to delight.",
  },
  {
    icon: Truck,
    title: "Pan-India Express Dispatch",
    desc: "Carefully cushioned and dispatched within 24–48 hours with real-time tracking across India.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Secure Payments",
    desc: "Shop confidently with Razorpay UPI, cards, netbanking, or convenient Cash on Delivery.",
  },
  {
    icon: Sparkles,
    title: "Handpicked Keepsakes",
    desc: "Thoughtful pieces chosen for lasting emotional value, not fleeting novelty.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Ordered the Twirling Rose Lamp for our anniversary—the packaging alone felt like a luxury boutique experience. My wife loved it.",
    author: "Aarav M.",
    city: "Mumbai",
  },
  {
    quote:
      "Found the Cute Glowing Panda and Coffee Mug under my Secret Santa budget. Fast delivery to Bengaluru and zero damage.",
    author: "Sneha R.",
    city: "Bengaluru",
  },
  {
    quote:
      "The Silver Promise Couple keepsake was beautifully presented. Easily the most thoughtful gifting site I have used in India.",
    author: "Rohan K.",
    city: "New Delhi",
  },
];

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  "romantic-gifts": "/images/products/golden-rose.webp",
  "birthday-gifts": "/images/products/sweetheart-teddy-bear.webp",
  "cute-plush-toys": "/images/products/sleepy-furry-pet-cat.webp",
  "desk-home-decor": "/images/products/cute-glowing-panda.webp",
  "drinkware-lifestyle": "/images/products/coffee-mug.webp",
  "jewelry-keepsakes": "/images/products/silver-promise-couple.webp",
};

function shuffleProducts<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function HomepageCatalogueSections() {
  const [categories, rawProducts] = await Promise.all([
    getCategories(),
    getAllActiveProducts(),
  ]);

  const products = shuffleProducts(rawProducts);

  const bestsellers = products.filter((p) => p.isBestseller);
  const trending = products.filter((p) => p.isTrending);
  const under499 = products.filter((p) => p.price <= 499);
  const under999 = products.filter((p) => p.price <= 999);
  const forHim = products.filter((p) => p.tags.includes("for-him"));
  const forHer = products.filter((p) => p.tags.includes("for-her"));
  const romantic = products.filter(
    (p) => p.tags.includes("romantic") || p.category.slug === "romantic-gifts"
  );
  const birthday = products.filter(
    (p) => p.tags.includes("birthday") || p.category.slug === "birthday-gifts"
  );

  return (
    <>
      {/* 6. Shop by Category */}
      <section className="py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-burgundy">
                Curated Collections
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy hover:underline"
            >
              Browse All Categories
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </FadeInUp>

          <StaggerGrid className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.slice(0, 6).map((cat) => {
              const liveCatProduct = rawProducts.find(
                (p) =>
                  p.category.slug === cat.slug ||
                  p.tags.includes(cat.slug.replace("-gifts", ""))
              );
              const catImg =
                liveCatProduct?.images?.[0]?.url ||
                CATEGORY_FALLBACK_IMAGES[cat.slug] ||
                "/images/hero-gifting.svg";
              return (
                <StaggerItem key={cat.id}>
                  <Link
                    href={`/collections/${cat.slug}`}
                    className="group block overflow-hidden rounded-2xl border border-border bg-surface transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="relative aspect-[5/6] bg-surface-muted">
                      <Image
                        src={catImg}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3 text-center">
                      <h3 className="font-serif text-base font-semibold text-foreground group-hover:text-burgundy">
                        {cat.name}
                      </h3>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 7. Bestselling Products */}
      <ProductShelf
        eyebrow="Customer Favorites"
        title="Bestselling Gifts"
        subtitle="Our most-cherished keepsakes loved across India."
        href="/collections?sort=popular"
        products={bestsellers}
        muted
      />

      {/* 8. Trending Gifts */}
      <ProductShelf
        eyebrow="In the Spotlight"
        title="Trending Gifts"
        subtitle="Thoughtful surprises making every celebration special right now."
        href="/collections?sort=newest"
        products={trending}
      />

      {/* 9. Gifts Under ₹499 */}
      <ProductShelf
        eyebrow="Affordable Gift Ideas"
        title="Gifts Under ₹499"
        subtitle="Meaningful tokens and Secret Santa favorites that delight without stretching your budget."
        href="/collections?maxPrice=499"
        products={under499}
        muted
      />

      {/* 10. Gifts Under ₹999 */}
      <ProductShelf
        eyebrow="Value Luxury"
        title="Gifts Under ₹999"
        subtitle="Elevated keepsakes, ambient lamps, and couple gifts under ₹999."
        href="/collections?maxPrice=999"
        products={under999}
      />

      {/* 11. Gifts for Him */}
      <ProductShelf
        eyebrow="Thoughtful Picks"
        title="Unique Gifts for Him"
        subtitle="Kinetic desk sculptures, minimalist clocks, and sleek everyday essentials."
        href="/collections?tag=for-him"
        products={forHim}
        muted
      />

      {/* 12. Gifts for Her */}
      <ProductShelf
        eyebrow="Curated Elegance"
        title="Gifts for Her"
        subtitle="Delicate pendants, glowing lamps, and everlasting golden roses."
        href="/collections?tag=for-her"
        products={forHer}
      />

      {/* 13. Romantic Gifts */}
      <ProductShelf
        eyebrow="Celebrate Love"
        title="Romantic Gifts"
        subtitle="Timeless keepsakes crafted for anniversaries, date nights, and heartfelt promises."
        href="/collections/romantic-gifts"
        products={romantic}
        muted
      />

      {/* 14. Birthday Gifts */}
      <ProductShelf
        eyebrow="Make a Wish"
        title="Birthday Gifts"
        subtitle="Memorable birthday surprises for friends, partners, and loved ones."
        href="/collections/birthday-gifts"
        products={birthday}
      />
    </>
  );
}

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "text/plain": "/llms.txt",
    },
  },
};

export default function HomePage() {
  const siteUrl = getSiteUrl();

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": ["Organization", "OnlineStore"],
    name: "YourSecretSanta",
    url: siteUrl,
    logo: `${siteUrl}/images/hero-gifting.svg`,
    description:
      "Luxury Indian online gifting boutique offering romantic gifts, birthday keepsakes, cute plush toys, and desk decor with complimentary gift wrapping.",
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    currenciesAccepted: "INR",
    priceRange: "₹349 - ₹1299",
    paymentAccepted: "UPI, Credit Card, Debit Card, NetBanking, Cash on Delivery",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-98765-43210",
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
  };

  const homeFaqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What are the best affordable gifts under ₹499 in India on YourSecretSanta?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Popular gifts under ₹499 include the Coffee Mug (₹349), Aesthetic Alarm Clock (₹449), Sweetheart Teddy Bear (₹479), and Golden Rose (₹499), all with complimentary gift wrapping.",
        },
      },
      {
        "@type": "Question",
        name: "Does YourSecretSanta offer free gift wrapping and Cash on Delivery (COD)?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Every order includes complimentary signature gift packaging, and Cash on Delivery (COD) is supported alongside Razorpay UPI, cards, and netbanking.",
        },
      },
      {
        "@type": "Question",
        name: "How fast is gift delivery across India?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Orders are dispatched within 24–48 hours, with delivery in 2–4 business days for metro cities and 4–6 business days across the rest of India. Shipping is free above ₹999.",
        },
      },
    ],
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "YourSecretSanta",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqJsonLd) }}
      />

      {/* 3, 4, 5: Hero Section + Animated Headline + CTAs */}
      <HeroSection />

      {/* 6–14: Dynamic Catalogue Sections */}
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[5/6] animate-pulse rounded-2xl bg-surface-muted"
                />
              ))}
            </div>
          </div>
        }
      >
        <HomepageCatalogueSections />
      </Suspense>

      {/* 15. Why Shop With Us? */}
      <section className="border-t border-border bg-surface-muted/60 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-burgundy">
              The YourSecretSanta Promise
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
              Why Shop With Us?
            </h2>
          </FadeInUp>

          <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem
                  key={item.title}
                  className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-taupe">{item.desc}</p>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 16. Customer Testimonials */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-burgundy">
              Shared Smiles
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
              Customer Testimonials
            </h2>
          </FadeInUp>

          <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <StaggerItem
                key={t.author}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-xs"
              >
                <div>
                  <Quote className="h-6 w-6 text-gold" aria-hidden="true" />
                  <p className="mt-4 font-serif text-lg italic leading-relaxed text-foreground">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-burgundy">
                  {t.author} — {t.city}
                </p>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 17. Instagram-style Gallery */}
      <section className="border-t border-border bg-surface-muted/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-burgundy">
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                @yoursecretsanta.in
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
                Unwrapping Moments
              </h2>
            </div>
            <Link
              href="/collections"
              className="rounded-full border border-border bg-surface px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-foreground transition hover:border-burgundy hover:text-burgundy"
            >
              Shop the Gallery
            </Link>
          </FadeInUp>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <Link
                key={idx}
                href="/collections"
                className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface"
              >
                <Image
                  src={`/images/gallery/moment-${idx}.svg`}
                  alt={`YourSecretSanta unboxing moment ${idx}`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 18. Newsletter Subscription */}
      <NewsletterSection />
    </>
  );
}
