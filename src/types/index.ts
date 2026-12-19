export interface ProductVariant {
  id: string;
  size: string;
  colorName?: string;
  colorHex?: string;
  sku: string;
  price: number;
  originalPrice?: number;
  stockCount: number;
  inStock: boolean;
  image?: string;
  barcode?: string;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  slug: string;
  category: string;
  categoryLabel: string;
  subCategory: string;
  collection: 'best-seller' | 'new-arrival' | 'trending' | 'festive';
  badge?: string;
  price: number;
  originalPrice: number;
  discountPercent?: number;
  fabric: string;
  weave?: string;
  workType: string;
  occasion: string;
  washCare: string;
  inStock: boolean;
  stockCount: number;
  sizes: string[];
  colors: { name: string; hex: string }[];
  variants?: ProductVariant[];
  rating: number;
  reviewCount: number;
  image: string;
  additionalImages?: string[];
  description: string;
  highlights: string[];
  blousePieceIncluded?: boolean;
  isDraft?: boolean; // hidden from customers until published
  uploadedBy?: string;
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  variantId?: string;
}

export interface OrderAddress {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentState =
  | 'CREATED'
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'REFUNDED';

export interface PhonePePaymentRecord {
  merchantTransactionId: string;
  phonePeTransactionId: string;
  amount: number; // in Rupees
  status: 'PAYMENT_SUCCESS' | 'PAYMENT_PENDING' | 'PAYMENT_ERROR' | 'REFUND_PENDING' | 'REFUNDED';
  paymentState?: PaymentState;
  redirectUrl?: string;
  qrPayload?: string;
  paymentInstrument: {
    type: 'UPI_QR' | 'UPI_INTENT' | 'CARD' | 'NETBANKING' | 'COD' | 'PAY_PAGE';
    utr?: string;
    cardNetwork?: string;
    bankName?: string;
    maskedCardNumber?: string;
  };
  initiatedAt: string;
  completedAt?: string;
  recheckCount?: number;
  lastRecheckAt?: string;
  refundId?: string;
  refundAmount?: number;
  refundReason?: string;
  refundInitiatedAt?: string;
  verifiedByServer?: boolean;
}

export interface ShiprocketShipmentRecord {
  shipmentId: string;
  orderId: string;
  channelOrderId: string;
  awbCode: string;
  courierName: string; // e.g. Blue Dart Express, Delhivery Air, DTDC, Shadowfax
  courierId?: number;
  status:
    | 'NEW'
    | 'AWAITING_PROCESSING'
    | 'READY_TO_SHIP'
    | 'PICKUP_SCHEDULED'
    | 'PICKED_UP'
    | 'IN_TRANSIT'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'RTO_INITIATED'
    | 'RTO_DELIVERED'
    | 'CANCELLED';
  statusDetails?: string;
  pickupLocation: string; // "Sree Sathya Sai Silks Flagship, Varadaraja Nagar, Tirupati"
  pickupScheduledDate?: string;
  etd: string;
  weightKg: number;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  labelUrl?: string;
  manifestUrl?: string;
  trackingHistory: Array<{
    date: string;
    activity: string;
    location: string;
  }>;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  shippingAddress: OrderAddress;
  shippingMethod: 'standard' | 'express';
  shippingCost: number;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'cod';
  paymentStatus: 'paid' | 'pending';
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  orderStatus: 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  estimatedDelivery: string;
  phonePe?: PhonePePaymentRecord;
  shiprocket?: ShiprocketShipmentRecord;
  whatsappAlert?: {
    status: 'queued' | 'sent' | 'failed';
    recipient: string;
    lastAttemptAt?: string;
    error?: string;
    messagePreview?: string;
  };
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  description: string;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
  productTitle: string;
  orderId?: string;
  reviewTitle?: string;
  helpfulCount?: number;
}

export interface BackInStockRequest {
  id: string;
  productId: string;
  productTitle: string;
  productSku: string;
  productImage: string;
  customerEmail: string;
  customerPhone?: string;
  requestedSize?: string;
  requestedAt: string;
  notified: boolean;
}

export interface CustomerEnquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  type: 'general' | 'custom_stitching' | 'bridal_consultation' | 'order_help';
  date: string;
  status: 'new' | 'contacted' | 'resolved';
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  description: string;
  tag?: string;
  countLabel?: string;
  sortOrder: number;
  isActive: boolean;
  showOnHome: boolean;
  showOnShop: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerItem {
  id: string;
  placement: 'shopHero' | 'homeHero' | 'promoStrip' | 'bridalSpecial' | string;
  eyebrow: string;
  title: string;
  description: string;
  imageDesktop: string;
  imageMobile: string;
  ctaText: string;
  ctaLink: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  isActive: boolean;
  badge?: string;
  accentColor?: string;
  sortOrder: number;
  updatedAt?: string;
}

export interface StoreSettings {
  brandName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  openingHours: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  currencySymbol: string;
  announcementBarText: string;
  enableCod: boolean;
  instagramHandle: string;
  facebookUrl: string;
  youtubeUrl: string;
}

export interface AuditLog {
  id: string;
  action: string;
  section: string;
  details: string;
  adminUser: string;
  timestamp: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  joinedDate: string;
}
