import Link from "next/link";
import { Sparkles } from "lucide-react";

export function AnnouncementBar({ text }: { text: string }) {
  return (
    <div className="bg-burgundy text-background">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-xs font-medium tracking-wide sm:text-sm">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
        <p className="truncate">{text}</p>
        <Link
          href="/collections"
          className="ml-1 hidden shrink-0 underline decoration-gold/70 underline-offset-4 transition hover:text-gold-soft sm:inline-block"
        >
          Shop Gifts
        </Link>
      </div>
    </div>
  );
}
