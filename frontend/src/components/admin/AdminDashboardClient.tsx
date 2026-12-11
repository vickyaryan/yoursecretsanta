"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Tag,
  MessageSquare,
  Image as ImageIcon,
  Plus,
  Trash2,
  Check,
  Upload,
  Users,
} from "lucide-react";
import { formatINR, slugify } from "@/lib/format";

type Tab =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "coupons"
  | "customers"
  | "reviews"
  | "banners";

interface OverviewData {
  totalOrders: number;
  totalSales: number;
  totalProducts: number;
  pendingReviews: number;
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    orderStatus: string;
    paymentMethod: string;
    createdAt: string;
  }[];
  customers: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    createdAt: string;
    _count: { orders: number };
  }[];
}

interface AdminProduct {
  id: string;
  title: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isActive: boolean;
  isBestseller: boolean;
  isTrending: boolean;
  description: string;
  shortDescription: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  categoryId: string;
  category: { id: string; name: string };
  images: { url: string; alt: string }[];
}

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

interface AdminCoupon {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount: number;
  usedCount: number;
  isActive: boolean;
}

interface AdminReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  product: { title: string };
}

interface AdminBanner {
  id: string;
  title: string;
  subtitle: string | null;
  placement: string;
  isActive: boolean;
}

export function AdminDashboardClient({ adminName }: { adminName: string }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [codEnabled, setCodEnabled] = useState("true");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // New Product Form State
  const [pTitle, setPTitle] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pCompare, setPCompare] = useState("");
  const [pStock, setPStock] = useState("10");
  const [pCatId, setPCatId] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pImgUrl, setPImgUrl] = useState("/images/hero-gifting.svg");
  const [pSeoTitle, setPSeoTitle] = useState("");
  const [pSeoDesc, setPSeoDesc] = useState("");
  const [uploading, setUploading] = useState(false);

  // New Category Form
  const [cName, setCName] = useState("");
  const [cDesc, setCDesc] = useState("");

  // New Coupon Form
  const [cpCode, setCpCode] = useState("");
  const [cpType, setCpType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [cpVal, setCpVal] = useState("10");
  const [cpMin, setCpMin] = useState("499");

  // New Banner Form
  const [bTitle, setBTitle] = useState("");
  const [bSub, setBSub] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [ov, pr, ca, or, co, re, ba] = await Promise.all([
        fetch("/api/admin/overview").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/products").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/categories").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/orders").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/coupons").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/reviews").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/banners").then((r) => (r.ok ? r.json() : null)),
      ]);
      if (ov) setOverview(ov);
      if (pr?.products) setProducts(pr.products);
      if (ca?.categories) {
        setCategories(ca.categories);
        if (!pCatId && ca.categories[0]) setPCatId(ca.categories[0].id);
      }
      if (or?.orders) setOrders(or.orders);
      if (co?.coupons) setCoupons(co.coupons);
      if (re?.reviews) setReviews(re.reviews);
      if (ba?.banners) setBanners(ba.banners);
      if (ba?.settings) {
        const map = new Map<string, string>(
          ba.settings.map((s: { key: string; value: string }) => [s.key, s.value])
        );
        setCodEnabled(map.get("cod_enabled") ?? "true");
        setSeoTitle(map.get("seo_default_title") ?? "");
        setSeoDesc(map.get("seo_default_description") ?? "");
      }
    } catch {
      // ignore
    }
  }, [pCatId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setPImgUrl(data.url);
        notify("Image uploaded successfully.");
      } else {
        notify(data.error || "Upload failed.");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: pTitle,
        slug: slugify(pTitle),
        price: Number(pPrice),
        compareAtPrice: pCompare ? Number(pCompare) : null,
        stock: Number(pStock),
        categoryId: pCatId,
        description: pDesc,
        seoTitle: pSeoTitle || null,
        seoDescription: pSeoDesc || null,
        images: [{ url: pImgUrl, alt: pTitle, sortOrder: 0 }],
      }),
    });
    if (res.ok) {
      setPTitle("");
      setPPrice("");
      setPCompare("");
      setPDesc("");
      setPSeoTitle("");
      setPSeoDesc("");
      notify("Product created!");
      loadAll();
    } else {
      const d = await res.json();
      notify(d.error || "Failed to create product.");
    }
  };

  const handleQuickStockPrice = async (id: string, stock: number, price: number) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock, price }),
    });
    if (res.ok) {
      notify("Inventory & price updated.");
      loadAll();
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Product deleted.");
      loadAll();
    } else {
      const d = await res.json();
      notify(d.error || "Cannot delete product.");
    }
  };

  const handleUpdateOrderStatus = async (id: string, orderStatus: string) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, orderStatus }),
    });
    if (res.ok) {
      notify("Order status updated.");
      loadAll();
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: cName,
        slug: slugify(cName),
        description: cDesc || null,
      }),
    });
    if (res.ok) {
      setCName("");
      setCDesc("");
      notify("Category created.");
      loadAll();
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: cpCode,
        discountType: cpType,
        discountValue: Number(cpVal),
        minOrderAmount: Number(cpMin),
      }),
    });
    if (res.ok) {
      setCpCode("");
      notify("Coupon created.");
      loadAll();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        settings: [
          { key: "cod_enabled", value: codEnabled },
          { key: "seo_default_title", value: seoTitle },
          { key: "seo_default_description", value: seoDesc },
        ],
      }),
    });
    if (res.ok) notify("Store settings & SEO saved.");
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: bTitle,
        subtitle: bSub || null,
        placement: "HERO",
        isActive: true,
      }),
    });
    if (res.ok) {
      setBTitle("");
      setBSub("");
      notify("Banner added.");
      loadAll();
    }
  };

  const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "customers", label: "Customers", icon: Users },
    { id: "reviews", label: "Reviews", icon: MessageSquare },
    { id: "banners", label: "Banners & SEO", icon: ImageIcon },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-burgundy">
            Store Administration
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
            YourSecretSanta Control Center
          </h1>
        </div>
        <span className="rounded-full bg-surface-muted px-4 py-1.5 text-xs font-semibold text-foreground">
          Signed in as {adminName}
        </span>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="mt-4 rounded-2xl border border-gold bg-surface p-3.5 text-sm font-medium text-burgundy shadow-xs"
        >
          {statusMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-burgundy text-background"
                  : "border border-border bg-surface text-foreground hover:border-burgundy"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-border bg-surface p-6">
              <p className="text-xs font-semibold uppercase text-taupe">Total Sales</p>
              <p className="mt-2 font-serif text-3xl font-bold text-burgundy">
                {formatINR(overview?.totalSales ?? 0)}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-6">
              <p className="text-xs font-semibold uppercase text-taupe">Total Orders</p>
              <p className="mt-2 font-serif text-3xl font-bold text-foreground">
                {overview?.totalOrders ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-6">
              <p className="text-xs font-semibold uppercase text-taupe">Total Products</p>
              <p className="mt-2 font-serif text-3xl font-bold text-foreground">
                {overview?.totalProducts ?? products.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-6">
              <p className="text-xs font-semibold uppercase text-taupe">Pending Reviews</p>
              <p className="mt-2 font-serif text-3xl font-bold text-foreground">
                {overview?.pendingReviews ?? 0}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-surface p-6">
            <h2 className="font-serif text-2xl font-semibold text-foreground">Recent Orders</h2>
            {!overview || overview.recentOrders.length === 0 ? (
              <p className="mt-3 text-sm text-taupe">No orders recorded yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-taupe">
                    <tr>
                      <th className="py-2 pr-4">Order #</th>
                      <th className="py-2 pr-4">Customer</th>
                      <th className="py-2 pr-4">Method</th>
                      <th className="py-2 pr-4">Amount</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {overview.recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-4 font-semibold">{o.orderNumber}</td>
                        <td className="py-3 pr-4">{o.customerName}</td>
                        <td className="py-3 pr-4">{o.paymentMethod}</td>
                        <td className="py-3 pr-4 font-semibold">{formatINR(o.totalAmount)}</td>
                        <td className="py-3">{o.orderStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS */}
      {tab === "products" && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreateProduct}
            className="space-y-4 rounded-3xl border border-border bg-surface p-6 lg:col-span-4"
          >
            <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-foreground">
              <Plus className="h-5 w-5 text-burgundy" aria-hidden="true" />
              Add New Gift
            </h2>
            <input
              type="text"
              required
              placeholder="Product Title"
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                required
                placeholder="Price ₹"
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="MRP ₹"
                value={pCompare}
                onChange={(e) => setPCompare(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="Stock"
                value={pStock}
                onChange={(e) => setPStock(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <select
              value={pCatId}
              onChange={(e) => setPCatId(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <textarea
              required
              rows={3}
              placeholder="Product Description"
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
            />
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-burgundy/40 bg-background px-3.5 py-2.5 text-xs font-semibold text-burgundy">
                <Upload className="h-4 w-4" aria-hidden="true" />
                {uploading ? "Uploading..." : "Upload Product Image"}
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              <input
                type="text"
                value={pImgUrl}
                onChange={(e) => setPImgUrl(e.target.value)}
                placeholder="Image URL"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              placeholder="SEO Title (Optional)"
              value={pSeoTitle}
              onChange={(e) => setPSeoTitle(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="SEO Meta Description (Optional)"
              value={pSeoDesc}
              onChange={(e) => setPSeoDesc(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-burgundy py-3 text-sm font-semibold text-background"
            >
              Save Product
            </button>
          </form>

          <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-8">
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Catalogue &amp; Inventory ({products.length})
            </h2>
            <div className="mt-4 divide-y divide-border">
              {products.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-serif text-lg font-semibold text-foreground">{p.title}</p>
                    <p className="text-xs text-taupe">
                      {p.category.name} • /{p.slug}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-taupe">
                      ₹
                      <input
                        type="number"
                        defaultValue={p.price}
                        onBlur={(e) =>
                          handleQuickStockPrice(p.id, p.stock, Number(e.target.value))
                        }
                        className="ml-1 w-20 rounded-lg border border-border px-2 py-1 text-xs font-semibold text-foreground"
                      />
                    </label>
                    <label className="text-xs text-taupe">
                      Stock:
                      <input
                        type="number"
                        defaultValue={p.stock}
                        onBlur={(e) =>
                          handleQuickStockPrice(p.id, Number(e.target.value), p.price)
                        }
                        className="ml-1 w-16 rounded-lg border border-border px-2 py-1 text-xs font-semibold text-foreground"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-taupe hover:bg-red-50 hover:text-red-700"
                      aria-label={`Delete ${p.title}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: CATEGORIES */}
      {tab === "categories" && (
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          <form
            onSubmit={handleCreateCategory}
            className="space-y-4 rounded-3xl border border-border bg-surface p-6"
          >
            <h2 className="font-serif text-2xl font-semibold">Add Category</h2>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Description"
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-full bg-burgundy px-6 py-2.5 text-sm font-semibold text-background"
            >
              Create Category
            </button>
          </form>

          <div className="rounded-3xl border border-border bg-surface p-6">
            <h2 className="font-serif text-2xl font-semibold">Categories ({categories.length})</h2>
            <ul className="mt-4 divide-y divide-border text-sm">
              {categories.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-taupe">/{c.slug}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/categories?id=${c.id}`, { method: "DELETE" });
                      loadAll();
                    }}
                    className="text-xs text-red-700 hover:underline"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB: ORDERS */}
      {tab === "orders" && (
        <div className="mt-8 rounded-3xl border border-border bg-surface p-6">
          <h2 className="font-serif text-2xl font-semibold">Order Management</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-taupe">
                <tr>
                  <th className="py-2 pr-4">Order #</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">City</th>
                  <th className="py-2 pr-4">Payment</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2">Order Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-semibold">{o.orderNumber}</td>
                    <td className="py-3 pr-4">
                      {o.customerName}
                      <div className="text-xs text-taupe">{o.customerPhone}</div>
                    </td>
                    <td className="py-3 pr-4">{o.city}</td>
                    <td className="py-3 pr-4">
                      {o.paymentMethod} ({o.paymentStatus})
                    </td>
                    <td className="py-3 pr-4 font-semibold">{formatINR(o.totalAmount)}</td>
                    <td className="py-3">
                      <select
                        value={o.orderStatus}
                        onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                        className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold"
                      >
                        {["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: COUPONS */}
      {tab === "coupons" && (
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          <form
            onSubmit={handleCreateCoupon}
            className="space-y-4 rounded-3xl border border-border bg-surface p-6"
          >
            <h2 className="font-serif text-2xl font-semibold">Create Coupon</h2>
            <input
              type="text"
              required
              placeholder="Code (e.g. FESTIVE15)"
              value={cpCode}
              onChange={(e) => setCpCode(e.target.value.toUpperCase())}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm uppercase"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={cpType}
                onChange={(e) => setCpType(e.target.value as "PERCENTAGE" | "FIXED")}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="PERCENTAGE">%</option>
                <option value="FIXED">Flat ₹</option>
              </select>
              <input
                type="number"
                required
                placeholder="Value"
                value={cpVal}
                onChange={(e) => setCpVal(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="Min ₹"
                value={cpMin}
                onChange={(e) => setCpMin(e.target.value)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-burgundy px-6 py-2.5 text-sm font-semibold text-background"
            >
              Add Coupon
            </button>
          </form>

          <div className="rounded-3xl border border-border bg-surface p-6">
            <h2 className="font-serif text-2xl font-semibold">Active Coupons</h2>
            <ul className="mt-4 divide-y divide-border text-sm">
              {coupons.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-bold text-burgundy">{c.code}</p>
                    <p className="text-xs text-taupe">
                      {c.discountType === "PERCENTAGE"
                        ? `${c.discountValue}% off`
                        : `₹${c.discountValue} off`}{" "}
                      • Min ₹{c.minOrderAmount} • Used {c.usedCount}x
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/coupons", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
                      });
                      loadAll();
                    }}
                    className="rounded-full border border-border px-3 py-1 text-xs font-semibold"
                  >
                    {c.isActive ? "Active" : "Paused"}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB: CUSTOMERS */}
      {tab === "customers" && (
        <div className="mt-8 rounded-3xl border border-border bg-surface p-6">
          <h2 className="font-serif text-2xl font-semibold">Registered Customers</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-taupe">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Phone</th>
                  <th className="py-2">Orders</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(overview?.customers || []).map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-semibold">{c.name}</td>
                    <td className="py-3 pr-4">{c.email}</td>
                    <td className="py-3 pr-4">{c.phone || "—"}</td>
                    <td className="py-3">{c._count.orders}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: REVIEWS */}
      {tab === "reviews" && (
        <div className="mt-8 rounded-3xl border border-border bg-surface p-6">
          <h2 className="font-serif text-2xl font-semibold">Reviews Moderation</h2>
          <div className="mt-4 divide-y divide-border">
            {reviews.length === 0 ? (
              <p className="py-4 text-sm text-taupe">No customer reviews submitted yet.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-xs font-semibold uppercase text-burgundy">
                      {r.product.title} • {r.rating} ★
                    </p>
                    <p className="font-semibold text-foreground">{r.authorName}</p>
                    <p className="text-sm text-taupe">{r.comment}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/reviews", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: r.id, isApproved: !r.isApproved }),
                        });
                        loadAll();
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-burgundy px-3.5 py-1.5 text-xs font-semibold text-background"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {r.isApproved ? "Approved" : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/reviews?id=${r.id}`, { method: "DELETE" });
                        loadAll();
                      }}
                      className="rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: BANNERS & SEO */}
      {tab === "banners" && (
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          <form
            onSubmit={handleSaveSettings}
            className="space-y-4 rounded-3xl border border-border bg-surface p-6"
          >
            <h2 className="font-serif text-2xl font-semibold">Global SEO &amp; Checkout Settings</h2>
            <div>
              <label className="block text-xs font-semibold">Cash on Delivery (COD)</label>
              <select
                value={codEnabled}
                onChange={(e) => setCodEnabled(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
              >
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Default SEO Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Default Meta Description</label>
              <textarea
                rows={3}
                value={seoDesc}
                onChange={(e) => setSeoDesc(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-burgundy px-6 py-2.5 text-sm font-semibold text-background"
            >
              Save Settings
            </button>
          </form>

          <div className="space-y-6 rounded-3xl border border-border bg-surface p-6">
            <form onSubmit={handleCreateBanner} className="space-y-3">
              <h2 className="font-serif text-2xl font-semibold">Homepage Banners</h2>
              <input
                type="text"
                required
                placeholder="Banner Headline"
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Banner Subtitle"
                value={bSub}
                onChange={(e) => setBSub(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-full bg-foreground px-5 py-2 text-xs font-semibold text-background"
              >
                Add Banner
              </button>
            </form>

            <ul className="divide-y divide-border text-sm">
              {banners.map((b) => (
                <li key={b.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold">{b.title}</p>
                    <p className="text-xs text-taupe">{b.placement}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/banners?id=${b.id}`, { method: "DELETE" });
                      loadAll();
                    }}
                    className="text-xs text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
