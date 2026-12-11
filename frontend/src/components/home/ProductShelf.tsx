import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductCardDTO } from "@/lib/data/store";
import { ProductCard } from "@/components/product/ProductCard";
import { StaggerGrid, StaggerItem, FadeInUp } from "@/components/motion/MotionPrimitives";

export function ProductShelf({
  id,
  eyebrow,
  title,
  subtitle,
  href,
  ctaLabel = "View All",
  products,
  muted = false,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  href: string;
  ctaLabel?: string;
  products: ProductCardDTO[];
  muted?: boolean;
}) {
  if (products.length === 0) return null;

  return (
    <section
      id={id}
      className={muted ? "border-y border-border bg-surface-muted/50 py-14 sm:py-18" : "py-14 sm:py-18"}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInUp className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-burgundy">
                {eyebrow}
              </p>
            )}
            <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-2 max-w-2xl text-sm text-taupe sm:text-base">{subtitle}</p>
            )}
          </div>
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-burgundy transition hover:gap-2.5"
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </FadeInUp>

        <StaggerGrid className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
