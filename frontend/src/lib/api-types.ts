export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
    [key: string]: unknown;
  };
}

export type RoleName =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "PRODUCT_MANAGER"
  | "ORDER_MANAGER"
  | "CUSTOMER";

export interface AuthUserSummary {
  id: string;
  name: string;
  email: string;
  role: RoleName;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isEmailVerified: boolean;
  createdAt: string;
  role: { name: RoleName };
}

export interface AddressRecord {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
}

export interface ApiProductImage {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface ApiProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string | null;
  description: string;
  price: string | number;
  compareAtPrice: string | number | null;
  tags: string[];
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  isFeatured: boolean;
  isBestseller: boolean;
  salesCount: number;
  averageRating: string | number;
  reviewCount: number;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string[];
  createdAt: string;
  images: ApiProductImage[];
  inventory?: {
    quantityAvailable: number;
    quantityReserved: number;
  } | null;
  categories?: { categoryId: string; category: ApiCategory }[];
}

export interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  parentId: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isActive: boolean;
  sortOrder: number;
  children?: ApiCategory[];
}

export interface ApiCollection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  ruleMaxPrice: string | number | null;
  ruleTag: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isActive: boolean;
  sortOrder: number;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "PACKED"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "REFUNDED";

export interface ApiOrderItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  sku: string;
  variantLabel: string | null;
  quantity: number;
  unitPrice: string | number;
  totalPrice: string | number;
}

export interface ApiPayment {
  id: string;
  orderId: string;
  method: "RAZORPAY" | "COD";
  status: "PENDING" | "AUTHORIZED" | "CAPTURED" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED";
  amount: string | number;
  currency: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  refundedAmount: string | number;
  failureReason: string | null;
  createdAt: string;
}

export interface ApiShipment {
  id: string;
  orderId: string;
  provider: string;
  trackingNumber: string | null;
  trackingUrl: string | null;
  status: string;
  estimatedDelivery: string | null;
  dispatchedAt: string | null;
  deliveredAt: string | null;
}

export interface ApiOrder {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  subtotal: string | number;
  discountAmount: string | number;
  shippingCost: string | number;
  taxAmount: string | number;
  totalAmount: string | number;
  couponCode: string | null;
  status: OrderStatus;
  paymentMethod: "RAZORPAY" | "COD";
  notes: string | null;
  items: ApiOrderItem[];
  payments: ApiPayment[];
  shipment: ApiShipment | null;
  createdAt: string;
}

export interface ApiWishlistItem {
  id: string;
  productId: string;
  createdAt: string;
  product: ApiProduct;
}

export interface ApiCoupon {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: string | number;
  minOrderValue: string | number;
  maxDiscount: string | number | null;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  perUserLimit: number | null;
  usedCount: number;
  isActive: boolean;
}

export interface ApiReview {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: string;
  user?: { name: string };
}

export interface ApiBanner {
  id: string;
  title: string;
  subtitle: string | null;
  ctaText: string | null;
  ctaHref: string | null;
  imageUrl: string | null;
  placement: string;
  isActive: boolean;
  sortOrder: number;
}

export interface AdminDashboardStats {
  totalOrders: number;
  totalSales: number;
  totalCustomers: number;
  totalProducts: number;
  pendingReviews: number;
  recentOrders: ApiOrder[];
}

export interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isEmailVerified: boolean;
  createdAt: string;
  _count: { orders: number };
}

export interface LowStockItem {
  id: string;
  productId: string;
  sku: string;
  quantityAvailable: number;
  quantityReserved: number;
  lowStockThreshold: number;
  product: { id: string; name: string; slug: string; sku: string };
}

export interface AdminActivityLog {
  id: string;
  adminId: string;
  action: string;
  target: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
  admin: { name: string; email: string };
}

export interface SalesReport {
  totalOrders: number;
  grossRevenue: number;
  totalDiscounts: number;
  averageOrderValue: number;
  paymentBreakdown: { codOrders: number; razorpayOrders: number };
}
