import { prisma } from "@/lib/prisma";

export interface ProductCardDTO {
  id: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isFeatured: boolean;
  isBestseller: boolean;
  isTrending: boolean;
  tags: string[];
  category: {
    id: string;
    name: string;
    slug: string;
  };
  images: {
    id: string;
    url: string;
    alt: string;
    sortOrder: number;
  }[];
  variants?: {
    id: string;
    name: string;
    value: string;
    priceDelta: number;
    stock: number;
  }[];
  specifications?: Record<string, string> | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isFeatured: boolean;
}

const FALLBACK_CATEGORIES: CategoryDTO[] = [
  {
    id: "cat-romantic",
    name: "Romantic Gifts",
    slug: "romantic-gifts",
    description: "Timeless keepsakes and romantic surprises crafted for anniversaries, proposals, and heartfelt moments.",
    imageUrl: "/images/categories/romantic-gifts.svg",
    seoTitle: "Romantic Gifts Online India | YourSecretSanta",
    seoDescription: "Shop curated romantic gifts online in India.",
    isFeatured: true,
  },
  {
    id: "cat-birthday",
    name: "Birthday Gifts",
    slug: "birthday-gifts",
    description: "Thoughtful and memorable birthday presents designed to delight friends, partners, and loved ones.",
    imageUrl: "/images/categories/birthday-gifts.svg",
    seoTitle: "Unique Birthday Gifts Online India | YourSecretSanta",
    seoDescription: "Find unforgettable birthday gifts online in India.",
    isFeatured: true,
  },
  {
    id: "cat-plush",
    name: "Cute Plush & Toys",
    slug: "cute-plush-toys",
    description: "Adorable plush companions and interactive keepsakes that bring warmth and smiles.",
    imageUrl: "/images/categories/cute-plush.svg",
    seoTitle: "Cute Gift Items & Plush Companions | YourSecretSanta",
    seoDescription: "Explore cute gift items and plush companions.",
    isFeatured: true,
  },
  {
    id: "cat-decor",
    name: "Desk & Home Decor",
    slug: "desk-home-decor",
    description: "Aesthetic lamps, kinetic desk sculptures, and charming decor pieces for cozy spaces.",
    imageUrl: "/images/categories/desk-decor.svg",
    seoTitle: "Aesthetic Desk & Home Decor Gifts | YourSecretSanta",
    seoDescription: "Shop aesthetic alarm clocks, glowing panda lamps, and kinetic decor gifts.",
    isFeatured: true,
  },
  {
    id: "cat-drinkware",
    name: "Drinkware & Lifestyle",
    slug: "drinkware-lifestyle",
    description: "Everyday essentials elevated with thoughtful design for cozy mornings and mindful routines.",
    imageUrl: "/images/categories/drinkware.svg",
    seoTitle: "Premium Coffee Mugs & Tumblers Online | YourSecretSanta",
    seoDescription: "Discover aesthetic coffee mugs and soft mist tumblers.",
    isFeatured: true,
  },
  {
    id: "cat-jewelry",
    name: "Jewelry & Keepsakes",
    slug: "jewelry-keepsakes",
    description: "Delicate pendants and heirloom-inspired couple tokens made to be cherished forever.",
    imageUrl: "/images/categories/jewelry.svg",
    seoTitle: "Couple Keepsakes & Pendants Online | YourSecretSanta",
    seoDescription: "Shop Love Pearl Pendants and Silver Promise Couple keepsakes.",
    isFeatured: true,
  },
];

const FALLBACK_PRODUCTS: ProductCardDTO[] = [];

interface BackendProduct {
  id: string;
  name?: string;
  title?: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  price: number | string;
  compareAtPrice?: number | string | null;
  tags?: string[];
  isFeatured?: boolean;
  isBestseller?: boolean;
  isTrending?: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  inventory?: { quantityAvailable?: number } | null;
  categories?: { category: { id: string; name: string; slug: string } }[];
  category?: { id: string; name: string; slug: string };
  images?: { id: string; url: string; altText?: string | null; alt?: string | null; sortOrder?: number }[];
  variants?: { id: string; name: string; value: string; priceDelta?: number; stock?: number }[];
}

function getInternalApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, "");
  }
  const port = process.env.PORT || "3000";
  return `http://127.0.0.1:${port}/api/v1`;
}

function getPublicApiOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/api\/v1\/?$/i, "").replace(/\/+$/, "");
  }
  return "";
}

function resolveProductImageUrl(url: string): string {
  if (url.startsWith("/api/")) {
    const origin = getPublicApiOrigin();
    return origin ? `${origin}${url}` : url;
  }
  return url;
}

function mapBackendProduct(p: BackendProduct): ProductCardDTO {
  const title = p.name || p.title || "Curated Gift";
  const fallbackMatch = FALLBACK_PRODUCTS.find((f) => f.slug === p.slug);
  const mappedImages =
    p.images && p.images.length > 0
      ? p.images.map((img, idx) => ({
          id: img.id,
          url: resolveProductImageUrl(img.url),
          alt: img.altText || img.alt || `${title} – YourSecretSanta`,
          sortOrder: img.sortOrder ?? idx,
        }))
      : fallbackMatch?.images || [
          { id: `img-${p.id}`, url: "/images/hero-gifting.svg", alt: title, sortOrder: 0 },
        ];

  const category =
    p.categories?.[0]?.category ||
    p.category ||
    fallbackMatch?.category || {
      id: "cat-gifts",
      name: "Curated Gifts",
      slug: "curated-gifts",
    };

  return {
    id: p.id,
    title,
    slug: p.slug,
    shortDescription: p.shortDescription ?? fallbackMatch?.shortDescription ?? null,
    description: p.description || fallbackMatch?.description || title,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice != null ? Number(p.compareAtPrice) : null,
    stock: p.inventory?.quantityAvailable ?? fallbackMatch?.stock ?? 20,
    isFeatured: Boolean(p.isFeatured),
    isBestseller: Boolean(p.isBestseller),
    isTrending: p.isTrending ?? Boolean(p.isFeatured),
    tags: Array.isArray(p.tags) ? p.tags : [],
    category,
    images: mappedImages,
    variants: (p.variants || []).map((v) => ({
      id: v.id,
      name: v.name,
      value: v.value,
      priceDelta: Number(v.priceDelta ?? 0),
      stock: Number(v.stock ?? 10),
    })),
    specifications: fallbackMatch?.specifications ?? null,
    seoTitle: p.seoTitle ?? null,
    seoDescription: p.seoDescription ?? null,
  };
}

declare global {
  var __yssApi:
    | {
        getProducts: (query?: { limit?: number }) => Promise<{ items: BackendProduct[] }>;
        getProductBySlug: (slug: string) => Promise<BackendProduct>;
        getCategories: () => Promise<CategoryDTO[]>;
      }
    | undefined;
}

let lastGoodCategories: CategoryDTO[] | null = null;
let lastGoodProducts: ProductCardDTO[] | null = null;

async function fetchJsonWithRetry<T>(url: string, timeoutMs = 8000): Promise<T | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.ok) {
        return (await res.json()) as T;
      }
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }
  }
  return null;
}

export async function getCategories(): Promise<CategoryDTO[]> {
  try {
    if (globalThis.__yssApi) {
      const rows = await globalThis.__yssApi.getCategories();
      if (Array.isArray(rows) && rows.length > 0) {
        const mapped = rows.map((c) => {
          const fb = FALLBACK_CATEGORIES.find((f) => f.slug === c.slug);
          return {
            id: c.id,
            name: c.name,
            slug: c.slug,
            description: c.description ?? fb?.description ?? null,
            imageUrl: c.imageUrl ?? fb?.imageUrl ?? null,
            seoTitle: c.seoTitle ?? fb?.seoTitle ?? null,
            seoDescription: c.seoDescription ?? fb?.seoDescription ?? null,
            isFeatured: c.isFeatured ?? fb?.isFeatured ?? true,
          };
        });
        lastGoodCategories = mapped;
        return mapped;
      }
    }
    const json = await fetchJsonWithRetry<{ data?: CategoryDTO[] }>(
      `${getInternalApiBase()}/categories`,
    );
    if (Array.isArray(json?.data) && json.data.length > 0) {
      const mapped = json.data.map((c) => {
        const fb = FALLBACK_CATEGORIES.find((f) => f.slug === c.slug);
        return {
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description ?? fb?.description ?? null,
          imageUrl: c.imageUrl ?? fb?.imageUrl ?? null,
          seoTitle: c.seoTitle ?? fb?.seoTitle ?? null,
          seoDescription: c.seoDescription ?? fb?.seoDescription ?? null,
          isFeatured: c.isFeatured ?? fb?.isFeatured ?? true,
        };
      });
      lastGoodCategories = mapped;
      return mapped;
    }
  } catch {
    // Fallback below
  }
  return lastGoodCategories || FALLBACK_CATEGORIES;
}

export async function getAllActiveProducts(): Promise<ProductCardDTO[]> {
  try {
    if (globalThis.__yssApi) {
      const result = await globalThis.__yssApi.getProducts({ limit: 100 });
      if (Array.isArray(result?.items) && result.items.length > 0) {
        const mapped = result.items.map(mapBackendProduct);
        lastGoodProducts = mapped;
        return mapped;
      }
    }
    const json = await fetchJsonWithRetry<{ data?: BackendProduct[] }>(
      `${getInternalApiBase()}/products?limit=100`,
    );
    if (Array.isArray(json?.data) && json.data.length > 0) {
      const mapped = json.data.map(mapBackendProduct);
      lastGoodProducts = mapped;
      return mapped;
    }
  } catch {
    // Fallback below
  }
  return lastGoodProducts || FALLBACK_PRODUCTS;
}

export async function getProductBySlug(slug: string): Promise<ProductCardDTO | null> {
  try {
    if (globalThis.__yssApi) {
      const prod = (await globalThis.__yssApi.getProductBySlug(slug)) as
        | BackendProduct
        | { product?: BackendProduct };
      const raw =
        prod && typeof prod === "object" && "product" in prod && prod.product
          ? prod.product
          : (prod as BackendProduct);
      if (raw && raw.slug) {
        return mapBackendProduct(raw);
      }
    }
    const json = await fetchJsonWithRetry<{
      data?: BackendProduct | { product?: BackendProduct };
    }>(`${getInternalApiBase()}/products/${encodeURIComponent(slug)}`);
    if (json?.data) {
      const raw =
        "product" in json.data && json.data.product
          ? json.data.product
          : (json.data as BackendProduct);
      if (raw && raw.slug) {
        return mapBackendProduct(raw);
      }
    }
  } catch {
    // Fallback below
  }
  return (
    lastGoodProducts?.find((item) => item.slug === slug) ??
    FALLBACK_PRODUCTS.find((item) => item.slug === slug) ??
    null
  );
}

export async function getSiteSetting(key: string, defaultValue: string): Promise<string> {
  try {
    const row = await Promise.race([
      prisma.siteSetting.findUnique({ where: { key } }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
    ]);
    return row?.value ?? defaultValue;
  } catch {
    return defaultValue;
  }
}
