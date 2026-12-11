import Link from "next/link";
import { Gift, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-muted text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy text-gold">
                <Gift className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-serif text-2xl font-semibold tracking-tight">
                YourSecretSanta
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-taupe">
              A luxury Indian gifting boutique crafting unforgettable keepsakes, romantic tokens,
              and thoughtful surprises wrapped with care.
            </p>
            <div className="space-y-2 pt-2 text-xs text-taupe">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                <span>concierge@yoursecretsanta.in</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                <span>+91 98765 43210 (Mon–Sat, 10 AM – 7 PM IST)</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                <span>New Delhi &amp; Mumbai, India</span>
              </p>
            </div>
          </div>

          {/* Curated Collections */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-foreground">Collections</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-taupe">
              <li>
                <Link href="/collections" className="transition hover:text-burgundy">
                  All Gifts
                </Link>
              </li>
              <li>
                <Link href="/collections/romantic-gifts" className="transition hover:text-burgundy">
                  Romantic Gifts
                </Link>
              </li>
              <li>
                <Link href="/collections/birthday-gifts" className="transition hover:text-burgundy">
                  Birthday Gifts
                </Link>
              </li>
              <li>
                <Link href="/collections?maxPrice=499" className="transition hover:text-burgundy">
                  Gifts Under ₹499
                </Link>
              </li>
              <li>
                <Link href="/collections?maxPrice=999" className="transition hover:text-burgundy">
                  Gifts Under ₹999
                </Link>
              </li>
              <li>
                <Link href="/collections?tag=for-him" className="transition hover:text-burgundy">
                  Gifts for Him
                </Link>
              </li>
              <li>
                <Link href="/collections?tag=for-her" className="transition hover:text-burgundy">
                  Gifts for Her
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-foreground">Customer Care</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-taupe">
              <li>
                <Link href="/about" className="transition hover:text-burgundy">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-burgundy">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition hover:text-burgundy">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="transition hover:text-burgundy">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="transition hover:text-burgundy">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-foreground">Policies</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-taupe">
              <li>
                <Link href="/shipping-policy" className="transition hover:text-burgundy">
                  Shipping &amp; Delivery Policy
                </Link>
              </li>
              <li>
                <Link href="/return-refund-policy" className="transition hover:text-burgundy">
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="transition hover:text-burgundy">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="transition hover:text-burgundy">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
            <div className="mt-6 rounded-2xl border border-gold/40 bg-background/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-burgundy">
                100% Secure Payments
              </p>
              <p className="mt-1 text-xs text-taupe">
                Razorpay Verified • UPI, Cards, NetBanking &amp; Cash on Delivery across India.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-taupe sm:flex-row">
          <p>© 2026 YourSecretSanta. All rights reserved.</p>
          <p>Crafted with warmth for unforgettable gifting in India.</p>
        </div>
      </div>
    </footer>
  );
}
