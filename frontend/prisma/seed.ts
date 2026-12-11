import { PrismaClient, Role, DiscountType, BannerPlacement } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding YourSecretSanta database...");

  // 1. Seed Admin User
  const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@yoursecretsanta.in";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "ChangeMeImmediately!2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "YourSecretSanta Admin",
      email: adminEmail,
      passwordHash,
      role: Role.ADMIN,
    },
  });

  // 2. Seed Categories
  const categoriesData = [
    {
      name: "Romantic Gifts",
      slug: "romantic-gifts",
      description: "Timeless keepsakes and romantic surprises crafted for anniversaries, proposals, and heartfelt moments.",
      imageUrl: "/images/categories/romantic-gifts.svg",
      seoTitle: "Romantic Gifts Online India | YourSecretSanta",
      seoDescription: "Shop curated romantic gifts online in India. Discover golden roses, pearl pendants, couple keepsakes, and luxury gift boxes.",
      sortOrder: 1,
      isFeatured: true,
    },
    {
      name: "Birthday Gifts",
      slug: "birthday-gifts",
      description: "Thoughtful and memorable birthday presents designed to delight friends, partners, and loved ones.",
      imageUrl: "/images/categories/birthday-gifts.svg",
      seoTitle: "Unique Birthday Gifts Online India | YourSecretSanta",
      seoDescription: "Find unforgettable birthday gifts online in India with complimentary gift wrapping and pan-India delivery.",
      sortOrder: 2,
      isFeatured: true,
    },
    {
      name: "Cute Plush & Toys",
      slug: "cute-plush-toys",
      description: "Adorable plush companions and interactive keepsakes that bring warmth and smiles.",
      imageUrl: "/images/categories/cute-plush.svg",
      seoTitle: "Cute Gift Items & Plush Companions | YourSecretSanta",
      seoDescription: "Explore cute gift items, teddy bears, and sleepy furry pets perfect for birthdays and surprises.",
      sortOrder: 3,
      isFeatured: true,
    },
    {
      name: "Desk & Home Decor",
      slug: "desk-home-decor",
      description: "Aesthetic lamps, kinetic desk sculptures, and charming decor pieces for cozy spaces.",
      imageUrl: "/images/categories/desk-decor.svg",
      seoTitle: "Aesthetic Desk & Home Decor Gifts | YourSecretSanta",
      seoDescription: "Shop aesthetic alarm clocks, glowing panda lamps, twirling rose lamps, and kinetic decor gifts.",
      sortOrder: 4,
      isFeatured: true,
    },
    {
      name: "Drinkware & Lifestyle",
      slug: "drinkware-lifestyle",
      description: "Everyday essentials elevated with thoughtful design for cozy mornings and mindful routines.",
      imageUrl: "/images/categories/drinkware.svg",
      seoTitle: "Premium Coffee Mugs & Tumblers Online | YourSecretSanta",
      seoDescription: "Discover aesthetic coffee mugs and soft mist tumblers crafted for daily gifting.",
      sortOrder: 5,
      isFeatured: true,
    },
    {
      name: "Jewelry & Keepsakes",
      slug: "jewelry-keepsakes",
      description: "Delicate pendants and heirloom-inspired couple tokens made to be cherished forever.",
      imageUrl: "/images/categories/jewelry.svg",
      seoTitle: "Couple Keepsakes & Pendants Online | YourSecretSanta",
      seoDescription: "Shop Love Pearl Pendants and Silver Promise Couple keepsakes in India.",
      sortOrder: 6,
      isFeatured: true,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap[cat.slug] = record.id;
  }

  // 3. Seed 13 Core Products (No invented specs or fake reviews)
  const productsData = [
    {
      title: "Aesthetic Alarm Clock",
      slug: "aesthetic-alarm-clock",
      sku: "YSS-AAC-001",
      shortDescription: "Minimalist bedside timepiece with a warm matte finish for serene mornings.",
      description: "A refined, minimalist bedside alarm clock crafted to complement modern bedrooms and study desks. A thoughtful everyday gift for students, professionals, and design lovers.",
      price: 449,
      compareAtPrice: 699,
      stock: 25,
      isActive: true,
      isFeatured: true,
      isBestseller: true,
      isTrending: false,
      tags: ["for-him", "for-her", "birthday", "under-499", "under-999"],
      categorySlug: "desk-home-decor",
      seoTitle: "Aesthetic Alarm Clock – Minimalist Bedside Gift | YourSecretSanta",
      seoDescription: "Shop the Aesthetic Alarm Clock online in India. A minimalist, thoughtful gift under ₹499 for birthdays and desk setups.",
      imageUrl: "/images/products/aesthetic-alarm-clock.webp",
    },
    {
      title: "Coffee Mug",
      slug: "coffee-mug",
      sku: "YSS-CMG-002",
      shortDescription: "Classic handcrafted-feel ceramic mug designed for slow, comforting mornings.",
      description: "An everyday ceramic coffee mug with an ergonomic handle and timeless silhouette. Ideal for cozy mornings, office desks, and Secret Santa exchanges.",
      price: 349,
      compareAtPrice: 499,
      stock: 40,
      isActive: true,
      isFeatured: false,
      isBestseller: true,
      isTrending: false,
      tags: ["for-him", "for-her", "birthday", "under-499", "under-999"],
      categorySlug: "drinkware-lifestyle",
      seoTitle: "Premium Coffee Mug Gift Online India | YourSecretSanta",
      seoDescription: "Buy a minimalist Coffee Mug online under ₹499. Perfect for birthdays, Secret Santa, and everyday gifting.",
      imageUrl: "/images/products/coffee-mug.webp",
    },
    {
      title: "Cute Glowing Panda",
      slug: "cute-glowing-panda",
      sku: "YSS-CGP-003",
      shortDescription: "Soft-glowing panda night companion that brings gentle warmth to any bedside.",
      description: "An adorable glowing panda lamp that casts a soothing ambient light. A beloved birthday and cozy room decor gift for all ages.",
      price: 699,
      compareAtPrice: 999,
      stock: 30,
      isActive: true,
      isFeatured: true,
      isBestseller: true,
      isTrending: true,
      tags: ["for-her", "birthday", "cute", "under-999"],
      categorySlug: "desk-home-decor",
      seoTitle: "Cute Glowing Panda Night Lamp Gift | YourSecretSanta",
      seoDescription: "Order the Cute Glowing Panda lamp online in India. A charming birthday and cute gift item under ₹999.",
      imageUrl: "/images/products/cute-glowing-panda.webp",
    },
    {
      title: "Golden Rose",
      slug: "golden-rose",
      sku: "YSS-GLR-004",
      shortDescription: "Everlasting champagne-gold dipped rose presented as a symbol of timeless affection.",
      description: "A timeless Golden Rose keepsake crafted to never wilt. Presented in a signature gift-ready box for anniversaries, Valentine's Day, and romantic milestones.",
      price: 499,
      compareAtPrice: 799,
      stock: 35,
      isActive: true,
      isFeatured: true,
      isBestseller: true,
      isTrending: true,
      tags: ["for-her", "romantic", "birthday", "under-499", "under-999"],
      categorySlug: "romantic-gifts",
      seoTitle: "Golden Rose Romantic Keepsake Gift | YourSecretSanta",
      seoDescription: "Shop the timeless Golden Rose gift online in India. Ideal romantic gift for her, anniversaries, and special occasions.",
      imageUrl: "/images/products/golden-rose.webp",
    },
    {
      title: "Handicraft Love Cottage",
      slug: "handicraft-love-cottage",
      sku: "YSS-HLC-005",
      shortDescription: "Artisanal miniature cottage keepsake celebrating warmth, home, and togetherness.",
      description: "A charming handicraft love cottage showpiece with delicate detailing. Designed to sit beautifully on bookshelves, side tables, and couple memory corners.",
      price: 899,
      compareAtPrice: 1299,
      stock: 15,
      isActive: true,
      isFeatured: true,
      isBestseller: false,
      isTrending: true,
      tags: ["for-her", "romantic", "under-999"],
      categorySlug: "romantic-gifts",
      seoTitle: "Handicraft Love Cottage Showpiece Gift | YourSecretSanta",
      seoDescription: "Discover the Handicraft Love Cottage online in India. A heartfelt romantic and housewarming gift under ₹999.",
      imageUrl: "/images/products/handicraft-love-cottage.webp",
    },
    {
      title: "Love Pearl Pendant",
      slug: "love-pearl-pendant",
      sku: "YSS-LPP-006",
      shortDescription: "Delicate pearl pendant necklace symbolizing grace, purity, and enduring love.",
      description: "An elegant Love Pearl Pendant designed for effortless daily wear and special evenings alike. A classic romantic gift for her.",
      price: 799,
      compareAtPrice: 1199,
      stock: 20,
      isActive: true,
      isFeatured: true,
      isBestseller: true,
      isTrending: true,
      tags: ["for-her", "romantic", "birthday", "under-999"],
      categorySlug: "jewelry-keepsakes",
      seoTitle: "Love Pearl Pendant Necklace Gift for Her | YourSecretSanta",
      seoDescription: "Shop the Love Pearl Pendant online in India. An elegant romantic and birthday gift for her.",
      imageUrl: "/images/products/love-pearl-pendant.svg",
    },
    {
      title: "Silver Promise Couple",
      slug: "silver-promise-couple",
      sku: "YSS-SPC-007",
      shortDescription: "Matching silver-toned promise keepsake set celebrating two hearts as one.",
      description: "A refined Silver Promise Couple set crafted to mark commitments, anniversaries, and long-distance bonds with understated elegance.",
      price: 949,
      compareAtPrice: 1499,
      stock: 18,
      isActive: true,
      isFeatured: true,
      isBestseller: false,
      isTrending: true,
      tags: ["for-him", "for-her", "romantic", "under-999"],
      categorySlug: "jewelry-keepsakes",
      seoTitle: "Silver Promise Couple Gift Set Online | YourSecretSanta",
      seoDescription: "Buy the Silver Promise Couple keepsake online in India. Thoughtful couple gift for anniversaries and romantic milestones.",
      imageUrl: "/images/products/silver-promise-couple.webp",
    },
    {
      title: "Sleepy Furry Pet - Talking Cat",
      slug: "sleepy-furry-pet-talking-cat",
      sku: "YSS-SFC-008",
      shortDescription: "Cozy plush sleepy cat companion that brings playful charm to any desk or bed.",
      description: "A soft, adorable Sleepy Furry Pet Talking Cat plush resting peacefully on its cushion. A heartwarming gift for cat lovers, kids, and cozy room aesthetics.",
      price: 599,
      compareAtPrice: 899,
      stock: 22,
      isActive: true,
      isFeatured: false,
      isBestseller: false,
      isTrending: true,
      tags: ["for-her", "birthday", "cute", "under-999"],
      categorySlug: "cute-plush-toys",
      seoTitle: "Sleepy Furry Pet - Talking Cat Plush Gift | YourSecretSanta",
      seoDescription: "Order the Sleepy Furry Pet - Talking Cat online in India. Cute birthday gift item for cat lovers.",
      imageUrl: "/images/products/sleepy-furry-pet-cat.webp",
    },
    {
      title: "Sleepy Furry Pet - Talking Dog",
      slug: "sleepy-furry-pet-talking-dog",
      sku: "YSS-SFD-009",
      shortDescription: "Snuggly plush sleepy puppy companion designed to brighten bedrooms and work desks.",
      description: "A lovable Sleepy Furry Pet Talking Dog plush nestled on its soft pillow. A delightful gift for dog enthusiasts, birthdays, and thoughtful surprises.",
      price: 599,
      compareAtPrice: 899,
      stock: 22,
      isActive: true,
      isFeatured: false,
      isBestseller: false,
      isTrending: false,
      tags: ["for-him", "for-her", "birthday", "cute", "under-999"],
      categorySlug: "cute-plush-toys",
      seoTitle: "Sleepy Furry Pet - Talking Dog Plush Gift | YourSecretSanta",
      seoDescription: "Shop the Sleepy Furry Pet - Talking Dog online in India. Adorable gift for dog lovers and birthdays.",
      imageUrl: "/images/products/sleepy-furry-pet-dog.webp",
    },
    {
      title: "Soft Mist Tumbler",
      slug: "soft-mist-tumbler",
      sku: "YSS-SMT-010",
      shortDescription: "Sleek matte-pastel insulated tumbler built for workdays, travel, and hydration.",
      description: "A modern Soft Mist Tumbler with a refined matte finish for daily commutes, gym sessions, and desk hydration. A practical yet stylish gift for him or her.",
      price: 649,
      compareAtPrice: 949,
      stock: 28,
      isActive: true,
      isFeatured: true,
      isBestseller: true,
      isTrending: false,
      tags: ["for-him", "for-her", "birthday", "under-999"],
      categorySlug: "drinkware-lifestyle",
      seoTitle: "Soft Mist Tumbler Gift Online India | YourSecretSanta",
      seoDescription: "Buy the Soft Mist Tumbler online in India. A sleek, everyday lifestyle gift for him and her under ₹999.",
      imageUrl: "/images/products/soft-mist-tumbler.svg",
    },
    {
      title: "Spinning Love Orbit",
      slug: "spinning-love-orbit",
      sku: "YSS-SLO-011",
      shortDescription: "Mesmerizing kinetic desk sculpture symbolizing continuous harmony and connection.",
      description: "An intriguing Spinning Love Orbit kinetic piece that brings calm motion to executive desks and home studies. A unique gift for him and design enthusiasts.",
      price: 1199,
      compareAtPrice: 1699,
      stock: 14,
      isActive: true,
      isFeatured: true,
      isBestseller: false,
      isTrending: true,
      tags: ["for-him", "romantic", "birthday"],
      categorySlug: "desk-home-decor",
      seoTitle: "Spinning Love Orbit Kinetic Desk Gift | YourSecretSanta",
      seoDescription: "Shop Spinning Love Orbit online in India. A unique kinetic desk sculpture and gift for him.",
      imageUrl: "/images/products/spinning-love-orbit.svg",
    },
    {
      title: "Sweetheart Teddy Bear",
      slug: "sweetheart-teddy-bear",
      sku: "YSS-STB-012",
      shortDescription: "Plush classic sweetheart teddy bear crafted for warm hugs and cherished memories.",
      description: "A timeless Sweetheart Teddy Bear with ultra-soft plush texture. A classic romantic and birthday keepsake that never goes out of style.",
      price: 479,
      compareAtPrice: 699,
      stock: 32,
      isActive: true,
      isFeatured: false,
      isBestseller: true,
      isTrending: false,
      tags: ["for-her", "romantic", "birthday", "cute", "under-499", "under-999"],
      categorySlug: "cute-plush-toys",
      seoTitle: "Sweetheart Teddy Bear Gift Online India | YourSecretSanta",
      seoDescription: "Order the Sweetheart Teddy Bear online under ₹499. Perfect romantic and birthday gift in India.",
      imageUrl: "/images/products/sweetheart-teddy-bear.webp",
    },
    {
      title: "Twirling Rose Lamp",
      slug: "twirling-rose-lamp",
      sku: "YSS-TRL-013",
      shortDescription: "Enchanting illuminated rose centerpiece casting romantic warm-gold ambiance.",
      description: "A captivating Twirling Rose Lamp that blends delicate floral artistry with warm ambient lighting. Crafted to transform evenings into unforgettable memories.",
      price: 1299,
      compareAtPrice: 1799,
      stock: 16,
      isActive: true,
      isFeatured: true,
      isBestseller: true,
      isTrending: true,
      tags: ["for-her", "romantic", "birthday"],
      categorySlug: "romantic-gifts",
      seoTitle: "Twirling Rose Lamp Romantic Gift | YourSecretSanta",
      seoDescription: "Shop the Twirling Rose Lamp online in India. A luxury romantic lamp gift for anniversaries and birthdays.",
      imageUrl: "/images/products/twirling-rose-lamp.webp",
    },
  ];

  for (const prod of productsData) {
    const categoryId = categoryMap[prod.categorySlug];
    if (!categoryId) continue;

    const existing = await prisma.product.findUnique({ where: { slug: prod.slug } });
    if (!existing) {
      await prisma.product.create({
        data: {
          title: prod.title,
          slug: prod.slug,
          sku: prod.sku,
          shortDescription: prod.shortDescription,
          description: prod.description,
          price: prod.price,
          compareAtPrice: prod.compareAtPrice,
          stock: prod.stock,
          isActive: prod.isActive,
          isFeatured: prod.isFeatured,
          isBestseller: prod.isBestseller,
          isTrending: prod.isTrending,
          tags: prod.tags,
          seoTitle: prod.seoTitle,
          seoDescription: prod.seoDescription,
          categoryId,
          images: {
            create: [
              {
                url: prod.imageUrl,
                alt: `${prod.title} luxury gift – YourSecretSanta`,
                sortOrder: 0,
              },
            ],
          },
        },
      });
    }
  }

  // 4. Seed Default Coupon
  await prisma.coupon.upsert({
    where: { code: "SANTA10" },
    update: {},
    create: {
      code: "SANTA10",
      description: "10% off on orders above ₹499 (up to ₹250)",
      discountType: DiscountType.PERCENTAGE,
      discountValue: 10,
      minOrderAmount: 499,
      maxDiscount: 250,
      isActive: true,
    },
  });

  // 5. Seed Default Banners
  const bannerCount = await prisma.banner.count();
  if (bannerCount === 0) {
    await prisma.banner.createMany({
      data: [
        {
          title: "Make Every Moment Unforgettable",
          subtitle: "Curated luxury keepsakes, romantic tokens, and thoughtful surprises crafted to celebrate the people who matter most.",
          ctaText: "Shop Now",
          ctaHref: "/collections",
          imageUrl: "/images/hero-gifting.svg",
          placement: BannerPlacement.HERO,
          isActive: true,
          sortOrder: 1,
        },
        {
          title: "Complimentary Luxury Gift Wrapping & Free Shipping Above ₹999 across India",
          subtitle: "Use code SANTA10 for 10% off your first gift box",
          ctaText: "Explore Gifts",
          ctaHref: "/collections",
          placement: BannerPlacement.ANNOUNCEMENT,
          isActive: true,
          sortOrder: 1,
        },
      ],
    });
  }

  // 6. Seed Site Settings
  const defaultSettings = [
    { key: "cod_enabled", value: "true" },
    {
      key: "announcement_text",
      value: "Complimentary Luxury Gift Wrapping • Free Pan-India Shipping Above ₹999 • Use Code SANTA10",
    },
    {
      key: "seo_default_title",
      value: "YourSecretSanta | Luxury & Thoughtful Gifts Online in India",
    },
    {
      key: "seo_default_description",
      value: "Discover curated romantic gifts, birthday surprises, cute keepsakes, and unique gifts for him and her in India.",
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
