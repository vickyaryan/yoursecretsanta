import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { MotionRoot } from "@/components/motion/MotionPrimitives";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { getSiteUrl } from "@/lib/format";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "YourSecretSanta | Luxury & Thoughtful Online Gift Shopping India",
    template: "%s | YourSecretSanta",
  },
  description:
    "Discover curated romantic gifts, unique gifts for him and her, birthday surprises, and cute keepsakes online in India with complimentary gift wrapping.",
  keywords: [
    "Online Gift Shopping India",
    "Unique Gifts for Him",
    "Gifts for Her",
    "Romantic Gifts Online",
    "Birthday Gifts Online",
    "Cute Gift Items",
    "Affordable Gift Ideas",
    "Best Couple Gifts",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "YourSecretSanta",
    title: "YourSecretSanta | Make Every Moment Unforgettable",
    description:
      "Curated Indian gifting boutique offering romantic keepsakes, birthday gifts, and luxury surprises.",
  },
  twitter: {
    card: "summary_large_image",
    title: "YourSecretSanta | Luxury Online Gift Shopping India",
    description:
      "Make every moment unforgettable with curated gifts for him, her, birthdays, and anniversaries.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "shopping",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${cormorant.variable} ${jakarta.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <MotionRoot>
          <StoreProvider>
            <AnnouncementBar text="Complimentary Luxury Gift Wrapping • Free Pan-India Shipping Above ₹999 • Use Code SANTA10" />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <QuickViewModal />
          </StoreProvider>
        </MotionRoot>
      </body>
    </html>
  );
}
