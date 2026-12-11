import Link from "next/link";
import { Gift, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted text-burgundy">
        <Gift className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-burgundy">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-foreground sm:text-5xl">
        This Gift Box Seems Unwrapped
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-taupe sm:text-base">
        The page you are looking for may have moved or no longer exists. Explore our curated
        collections to discover something special.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/"
          className="rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:border-burgundy"
        >
          Return Home
        </Link>
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-semibold text-background hover:bg-burgundy-dark"
        >
          Explore Gifts
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
