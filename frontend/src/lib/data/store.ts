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

const FALLBACK_PRODUCTS: ProductCardDTO[] = [
  {
    id: "prod-1",
    title: "Aesthetic Alarm Clock",
    slug: "aesthetic-alarm-clock",
    shortDescription: "Minimalist bedside timepiece with a warm matte finish for serene mornings.",
    description: "A refined, minimalist bedside alarm clock crafted to complement modern bedrooms and study desks. A thoughtful everyday gift for students, professionals, and design lovers.",
    price: 449,
    compareAtPrice: 699,
    stock: 25,
    isFeatured: true,
    isBestseller: true,
    isTrending: false,
    tags: ["for-him", "for-her", "birthday", "under-499", "under-999"],
    category: { id: "cat-decor", name: "Desk & Home Decor", slug: "desk-home-decor" },
    images: [
      { id: "img-1", url: "/images/products/aesthetic-alarm-clock.webp", alt: "Aesthetic Alarm Clock luxury gift – YourSecretSanta", sortOrder: 0 },
      { id: "img-1-2", url: "/images/products/aesthetic-alarm-clock-2.webp", alt: "Aesthetic Alarm Clock dark edition – YourSecretSanta", sortOrder: 1 },
      { id: "img-1-3", url: "/images/products/aesthetic-alarm-clock-3.webp", alt: "Aesthetic Alarm Clock crimson smiley edition – YourSecretSanta", sortOrder: 2 },
      { id: "img-1-4", url: "/images/products/aesthetic-alarm-clock-4.webp", alt: "Aesthetic Alarm Clock close-up view – YourSecretSanta", sortOrder: 3 },
      { id: "img-1-5", url: "/images/products/aesthetic-alarm-clock-5.webp", alt: "Aesthetic Alarm Clock studio view – YourSecretSanta", sortOrder: 4 },
    ],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-2",
    title: "Coffee Mug",
    slug: "coffee-mug",
    shortDescription: "Classic handcrafted-feel ceramic mug designed for slow, comforting mornings.",
    description: "An everyday ceramic coffee mug with an ergonomic handle and timeless silhouette. Ideal for cozy mornings, office desks, and Secret Santa exchanges.",
    price: 349,
    compareAtPrice: 499,
    stock: 40,
    isFeatured: false,
    isBestseller: true,
    isTrending: false,
    tags: ["for-him", "for-her", "birthday", "under-499", "under-999"],
    category: { id: "cat-drinkware", name: "Drinkware & Lifestyle", slug: "drinkware-lifestyle" },
    images: [
      { id: "img-2", url: "/images/products/coffee-mug.webp", alt: "Coffee Mug luxury gift – YourSecretSanta", sortOrder: 0 },
      { id: "img-2-2", url: "/images/products/coffee-mug-2.webp", alt: "Coffee Mug Le Petit Cafe with spoon – YourSecretSanta", sortOrder: 1 },
      { id: "img-2-3", url: "/images/products/coffee-mug-3.webp", alt: "Coffee Mug Sweetheart Bear edition – YourSecretSanta", sortOrder: 2 },
      { id: "img-2-4", url: "/images/products/coffee-mug-4.webp", alt: "Coffee Mug Sweetheart Bear studio view – YourSecretSanta", sortOrder: 3 },
      { id: "img-2-5", url: "/images/products/coffee-mug-5.webp", alt: "Coffee Mug Rose Love edition – YourSecretSanta", sortOrder: 4 },
      { id: "img-2-6", url: "/images/products/coffee-mug-6.webp", alt: "Coffee Mug Rose Love with spoon – YourSecretSanta", sortOrder: 5 },
    ],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-3",
    title: "Cute Glowing Panda",
    slug: "cute-glowing-panda",
    shortDescription: "Soft-glowing panda night companion that brings gentle warmth to any bedside.",
    description: "An adorable glowing panda lamp that casts a soothing ambient light. A beloved birthday and cozy room decor gift for all ages.",
    price: 699,
    compareAtPrice: 999,
    stock: 30,
    isFeatured: true,
    isBestseller: true,
    isTrending: true,
    tags: ["for-her", "birthday", "cute", "under-999"],
    category: { id: "cat-decor", name: "Desk & Home Decor", slug: "desk-home-decor" },
    images: [
      { id: "img-3", url: "/images/products/cute-glowing-panda.webp", alt: "Cute Glowing Panda luxury gift – YourSecretSanta", sortOrder: 0 },
      { id: "img-3-2", url: "/images/products/cute-glowing-panda-2.webp", alt: "Cute Glowing Panda warm cream light – YourSecretSanta", sortOrder: 1 },
      { id: "img-3-3", url: "/images/products/cute-glowing-panda-3.webp", alt: "Cute Glowing Panda rose-pink ambient glow – YourSecretSanta", sortOrder: 2 },
      { id: "img-3-4", url: "/images/products/cute-glowing-panda-4.webp", alt: "Cute Glowing Panda studio view – YourSecretSanta", sortOrder: 3 },
    ],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-4",
    title: "Golden Rose",
    slug: "golden-rose",
    shortDescription: "Everlasting champagne-gold dipped rose presented as a symbol of timeless affection.",
    description: "A timeless Golden Rose keepsake crafted to never wilt. Presented in a signature gift-ready box for anniversaries, Valentine's Day, and romantic milestones.",
    price: 499,
    compareAtPrice: 799,
    stock: 35,
    isFeatured: true,
    isBestseller: true,
    isTrending: true,
    tags: ["for-her", "romantic", "birthday", "under-499", "under-999"],
    category: { id: "cat-romantic", name: "Romantic Gifts", slug: "romantic-gifts" },
    images: [
      { id: "img-4", url: "/images/products/golden-rose.webp", alt: "Golden Rose luxury gift – YourSecretSanta", sortOrder: 0 },
      { id: "img-4-2", url: "/images/products/golden-rose-2.webp", alt: "Golden Rose 24K gift box & carry bag – YourSecretSanta", sortOrder: 1 },
    ],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-5",
    title: "Handicraft Love Cottage",
    slug: "handicraft-love-cottage",
    shortDescription: "Artisanal miniature cottage keepsake celebrating warmth, home, and togetherness.",
    description: "A charming handicraft love cottage showpiece with delicate detailing. Designed to sit beautifully on bookshelves, side tables, and couple memory corners.",
    price: 899,
    compareAtPrice: 1299,
    stock: 15,
    isFeatured: true,
    isBestseller: false,
    isTrending: true,
    tags: ["for-her", "romantic", "under-999"],
    category: { id: "cat-romantic", name: "Romantic Gifts", slug: "romantic-gifts" },
    images: [
      { id: "img-5", url: "/images/products/handicraft-love-cottage.webp", alt: "Handicraft Love Cottage luxury gift – YourSecretSanta", sortOrder: 0 },
      { id: "img-5-2", url: "/images/products/handicraft-love-cottage-2.webp", alt: "Handicraft Love Cottage warm LED glow – YourSecretSanta", sortOrder: 1 },
    ],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-6",
    title: "Love Pearl Pendant",
    slug: "love-pearl-pendant",
    shortDescription: "Delicate pearl pendant necklace symbolizing grace, purity, and enduring love.",
    description: "An elegant Love Pearl Pendant designed for effortless daily wear and special evenings alike. A classic romantic gift for her.",
    price: 799,
    compareAtPrice: 1199,
    stock: 20,
    isFeatured: true,
    isBestseller: true,
    isTrending: true,
    tags: ["for-her", "romantic", "birthday", "under-999"],
    category: { id: "cat-jewelry", name: "Jewelry & Keepsakes", slug: "jewelry-keepsakes" },
    images: [{ id: "img-6", url: "/images/products/love-pearl-pendant.svg", alt: "Love Pearl Pendant luxury gift – YourSecretSanta", sortOrder: 0 }],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-7",
    title: "Silver Promise Couple",
    slug: "silver-promise-couple",
    shortDescription: "Matching silver-toned promise keepsake set celebrating two hearts as one.",
    description: "A refined Silver Promise Couple set crafted to mark commitments, anniversaries, and long-distance bonds with understated elegance.",
    price: 949,
    compareAtPrice: 1499,
    stock: 18,
    isFeatured: true,
    isBestseller: false,
    isTrending: true,
    tags: ["for-him", "for-her", "romantic", "under-999"],
    category: { id: "cat-jewelry", name: "Jewelry & Keepsakes", slug: "jewelry-keepsakes" },
    images: [{ id: "img-7", url: "/images/products/silver-promise-couple.webp", alt: "Silver Promise Couple luxury gift – YourSecretSanta", sortOrder: 0 }],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-8",
    title: "Sleepy Furry Pet - Talking Cat",
    slug: "sleepy-furry-pet-talking-cat",
    shortDescription: "Cozy plush sleepy cat companion that brings playful charm to any desk or bed.",
    description: "A soft, adorable Sleepy Furry Pet Talking Cat plush resting peacefully on its cushion. A heartwarming gift for cat lovers, kids, and cozy room aesthetics.",
    price: 599,
    compareAtPrice: 899,
    stock: 22,
    isFeatured: false,
    isBestseller: false,
    isTrending: true,
    tags: ["for-her", "birthday", "cute", "under-999"],
    category: { id: "cat-plush", name: "Cute Plush & Toys", slug: "cute-plush-toys" },
    images: [
      { id: "img-8", url: "/images/products/sleepy-furry-pet-cat.webp", alt: "Sleepy Furry Pet - Talking Cat luxury gift – YourSecretSanta", sortOrder: 0 },
      { id: "img-8-2", url: "/images/products/sleepy-furry-pet-cat-2.webp", alt: "Sleepy Furry Pet - Talking Cat on cushion – YourSecretSanta", sortOrder: 1 },
    ],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-9",
    title: "Sleepy Furry Pet - Talking Dog",
    slug: "sleepy-furry-pet-talking-dog",
    shortDescription: "Snuggly plush sleepy puppy companion designed to brighten bedrooms and work desks.",
    description: "A lovable Sleepy Furry Pet Talking Dog plush nestled on its soft pillow. A delightful gift for dog enthusiasts, birthdays, and thoughtful surprises.",
    price: 599,
    compareAtPrice: 899,
    stock: 22,
    isFeatured: false,
    isBestseller: false,
    isTrending: false,
    tags: ["for-him", "for-her", "birthday", "cute", "under-999"],
    category: { id: "cat-plush", name: "Cute Plush & Toys", slug: "cute-plush-toys" },
    images: [
      { id: "img-9", url: "/images/products/sleepy-furry-pet-dog.webp", alt: "Sleepy Furry Pet - Talking Dog luxury gift – YourSecretSanta", sortOrder: 0 },
      { id: "img-9-2", url: "/images/products/sleepy-furry-pet-dog-2.webp", alt: "Sleepy Furry Pet - Talking Dog on cushion – YourSecretSanta", sortOrder: 1 },
    ],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-10",
    title: "Soft Mist Tumbler",
    slug: "soft-mist-tumbler",
    shortDescription: "Sleek matte-pastel insulated tumbler built for workdays, travel, and hydration.",
    description: "A modern Soft Mist Tumbler with a refined matte finish for daily commutes, gym sessions, and desk hydration. A practical yet stylish gift for him or her.",
    price: 649,
    compareAtPrice: 949,
    stock: 28,
    isFeatured: true,
    isBestseller: true,
    isTrending: false,
    tags: ["for-him", "for-her", "birthday", "under-999"],
    category: { id: "cat-drinkware", name: "Drinkware & Lifestyle", slug: "drinkware-lifestyle" },
    images: [{ id: "img-10", url: "/images/products/soft-mist-tumbler.svg", alt: "Soft Mist Tumbler luxury gift – YourSecretSanta", sortOrder: 0 }],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-11",
    title: "Spinning Love Orbit",
    slug: "spinning-love-orbit",
    shortDescription: "Mesmerizing kinetic desk sculpture symbolizing continuous harmony and connection.",
    description: "An intriguing Spinning Love Orbit kinetic piece that brings calm motion to executive desks and home studies. A unique gift for him and design enthusiasts.",
    price: 1199,
    compareAtPrice: 1699,
    stock: 14,
    isFeatured: true,
    isBestseller: false,
    isTrending: true,
    tags: ["for-him", "romantic", "birthday"],
    category: { id: "cat-decor", name: "Desk & Home Decor", slug: "desk-home-decor" },
    images: [{ id: "img-11", url: "/images/products/spinning-love-orbit.svg", alt: "Spinning Love Orbit luxury gift – YourSecretSanta", sortOrder: 0 }],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-12",
    title: "Sweetheart Teddy Bear",
    slug: "sweetheart-teddy-bear",
    shortDescription: "Plush classic sweetheart teddy bear crafted for warm hugs and cherished memories.",
    description: "A timeless Sweetheart Teddy Bear with ultra-soft plush texture. A classic romantic and birthday keepsake that never goes out of style.",
    price: 479,
    compareAtPrice: 699,
    stock: 32,
    isFeatured: false,
    isBestseller: true,
    isTrending: false,
    tags: ["for-her", "romantic", "birthday", "cute", "under-499", "under-999"],
    category: { id: "cat-plush", name: "Cute Plush & Toys", slug: "cute-plush-toys" },
    images: [
      { id: "img-12", url: "/images/products/sweetheart-teddy-bear.webp", alt: "Sweetheart Teddy Bear luxury gift – YourSecretSanta", sortOrder: 0 },
      { id: "img-12-2", url: "/images/products/sweetheart-teddy-bear-2.webp", alt: "Sweetheart Teddy Bear heart gift box with roses – YourSecretSanta", sortOrder: 1 },
    ],
    variants: [],
    specifications: null,
  },
  {
    id: "prod-13",
    title: "Twirling Rose Lamp",
    slug: "twirling-rose-lamp",
    shortDescription: "Enchanting illuminated rose centerpiece casting romantic warm-gold ambiance.",
    description: "A captivating Twirling Rose Lamp that blends delicate floral artistry with warm ambient lighting. Crafted to transform evenings into unforgettable memories.",
    price: 1299,
    compareAtPrice: 1799,
    stock: 16,
    isFeatured: true,
    isBestseller: true,
    isTrending: true,
    tags: ["for-her", "romantic", "birthday"],
    category: { id: "cat-romantic", name: "Romantic Gifts", slug: "romantic-gifts" },
    images: [
      { id: "img-13", url: "/images/products/twirling-rose-lamp.webp", alt: "Twirling Rose Lamp luxury gift – YourSecretSanta", sortOrder: 0 },
      { id: "img-13-2", url: "/images/products/twirling-rose-lamp-2.webp", alt: "Twirling Rose Lamp glass dome edition – YourSecretSanta", sortOrder: 1 },
    ],
    variants: [],
    specifications: null,
  },
];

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

function mapBackendProduct(p: BackendProduct): ProductCardDTO {
  const title = p.name || p.title || "Curated Gift";
  const fallbackMatch = FALLBACK_PRODUCTS.find((f) => f.slug === p.slug);
  const mappedImages =
    p.images && p.images.length > 0
      ? p.images.map((img, idx) => ({
          id: img.id,
          url: img.url,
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

export async function getCategories(): Promise<CategoryDTO[]> {
  try {
    const res = await fetch(`${getInternalApiBase()}/categories`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: CategoryDTO[] };
      if (Array.isArray(json.data) && json.data.length > 0) {
        return json.data.map((c) => {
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
      }
    }
  } catch {
    // Fallback during static build or transient API unavailability
  }
  return FALLBACK_CATEGORIES;
}

export async function getAllActiveProducts(): Promise<ProductCardDTO[]> {
  try {
    const res = await fetch(`${getInternalApiBase()}/products?limit=100`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: BackendProduct[] };
      if (Array.isArray(json.data) && json.data.length > 0) {
        return json.data.map(mapBackendProduct);
      }
    }
  } catch {
    // Fallback during static build or transient API unavailability
  }
  return FALLBACK_PRODUCTS;
}

export async function getProductBySlug(slug: string): Promise<ProductCardDTO | null> {
  try {
    const res = await fetch(
      `${getInternalApiBase()}/products/${encodeURIComponent(slug)}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
      },
    );
    if (res.ok) {
      const json = (await res.json()) as { data?: BackendProduct };
      if (json.data) {
        return mapBackendProduct(json.data);
      }
    }
  } catch {
    // Fallback below
  }
  return FALLBACK_PRODUCTS.find((item) => item.slug === slug) ?? null;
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
