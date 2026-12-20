import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { fetchPublicCatalog, fetchAdminCatalog, saveAdminCatalog } from '../services/catalogApi';
import { submitOrder, fetchAdminOrders, adminOrderApi } from '../services/ordersApi';
import {
  Product,
  CartItem,
  Order,
  Coupon,
  Review,
  CustomerEnquiry,
  Category,
  BannerItem,
  StoreSettings,
  AuditLog,
  CustomerRecord,
  BackInStockRequest,
  PhonePePaymentRecord
} from '../types';
import { INITIAL_PRODUCTS, AVAILABLE_COUPONS, INITIAL_REVIEWS, INITIAL_ENQUIRIES } from '../data/products';
import { INITIAL_CATEGORIES } from '../data/categories';
import { INITIAL_BANNERS } from '../data/banners';
import {
  saveOrderToFirestore,
  fetchOrderFromFirestore,
  saveReviewToFirestore,
  fetchReviewsFromFirestore,
  saveBackInStockRequestToFirestore,
  fetchBackInStockRequestsFromFirestore,
  auth,
  AUTHORIZED_ADMIN_EMAIL
} from '../services/firebase';
import { sendOrderWhatsAppAlert } from '../services/whatsappService';
import {
  calculateOrderPricing,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE
} from '../utils/pricing';

export const INITIAL_SETTINGS: StoreSettings = {
  brandName: 'Sree Sathya Sai Silks',
  phone: '077806 68564',
  whatsapp: '917780668564',
  email: 'sreesathyasaisilks2@gmail.com',
  address: 'Gandhi Road, Varadaraja Nagar',
  landmark: 'Gandhi Road',
  city: 'Tirupati',
  state: 'Andhra Pradesh',
  pincode: '517501',
  openingHours: 'Mon - Sun: 10:00 AM - 9:30 PM IST',
  freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  standardShippingFee: STANDARD_SHIPPING_FEE,
  currencySymbol: '₹',
  announcementBarText: 'Complimentary Pan-India Express Delivery on Orders Above ₹1,999 | Flagship Boutique at Varadaraja Nagar, Tirupati',
  enableCod: true,
  instagramHandle: '@sreesathyasaisilks',
  facebookUrl: 'https://facebook.com/sreesathyasaisilks',
  youtubeUrl: 'https://youtube.com/@sreesathyasaisilks'
};

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    action: 'System Bootstrapped',
    section: 'System',
    details: 'Initial catalogue loaded with Silk Mark pure sarees and bridal lehengas',
    adminUser: 'Store Admin',
    timestamp: '2026-10-18 09:30 AM'
  },
  {
    id: 'log-2',
    action: 'Banner Configured',
    section: 'Banner Manager',
    details: 'Shop hero campaign banner published with editorial ethnic photography',
    adminUser: 'Admin Team',
    timestamp: '2026-10-20 10:15 AM'
  }
];

const INITIAL_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'cust-1',
    name: 'Ananya Deshmukh',
    email: 'ananya.d@example.com',
    phone: '098490 55443',
    city: 'Tirupati',
    ordersCount: 3,
    totalSpent: 48990,
    joinedDate: '2026-08-15'
  },
  {
    id: 'cust-2',
    name: 'Kavitha Ramachandran',
    email: 'kavitha.r@example.com',
    phone: '094401 22891',
    city: 'Vijayawada',
    ordersCount: 2,
    totalSpent: 32450,
    joinedDate: '2026-09-02'
  },
  {
    id: 'cust-3',
    name: 'Sunitha Reddy',
    email: 'sunitha.reddy@example.com',
    phone: '098480 11234',
    city: 'Hyderabad',
    ordersCount: 1,
    totalSpent: 18499,
    joinedDate: '2026-10-14'
  }
];

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface CartContextType {
  products: Product[];
  categories: Category[];
  banners: Record<string, BannerItem>;
  storeSettings: StoreSettings;
  auditLogs: AuditLog[];
  customers: CustomerRecord[];
  subscribers: string[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  reviews: Review[];
  enquiries: CustomerEnquiry[];
  appliedCoupon: Coupon | null;
  couponError: string | null;
  toasts: Toast[];

  // Cart operations
  addToCart: (
    product: Product,
    selectedSize?: string,
    selectedColor?: string,
    quantity?: number,
    variantId?: string
  ) => void;
  removeFromCart: (productId: string, selectedSize: string, selectedColor: string) => void;
  updateQuantity: (productId: string, selectedSize: string, selectedColor: string, newQty: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  // Wishlist
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  moveToCartFromWishlist: (productId: string) => void;

  // Totals
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  finalTotal: number;
  freeShippingThreshold: number;
  amountNeededForFreeShipping: number;

  // Orders
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  placeOrder: (orderData: Omit<Order, 'id' | 'date' | 'orderStatus' | 'items' | 'subtotal' | 'discount' | 'total' | 'trackingNumber' | 'estimatedDelivery'> & { customOrderId?: string; keepCart?: boolean }) => Order;
  confirmOnlineOrderPayment: (orderId: string, phonePeRecord: PhonePePaymentRecord) => void;
  updateOrderStatus: (orderId: string, status: Order['orderStatus'], trackingNumber?: string) => void;
  trackOrderFromFirestore: (orderId: string) => Promise<Order | null>;

  // Admin Product Operations
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;

  // Admin Category Operations
  addCategory: (category: Category) => void;
  updateCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => { success: boolean; reason?: string };

  // Admin Banner Operations
  updateBanner: (placement: string, banner: Partial<BannerItem>) => void;

  // Store Settings & Content Operations
  updateStoreSettings: (settings: Partial<StoreSettings>) => void;
  addAuditLog: (action: string, section: string, details: string) => void;
  addSubscriber: (email: string) => boolean;

  // Enquiries & Reviews
  addEnquiry: (enquiry: Omit<CustomerEnquiry, 'id' | 'date' | 'status'>) => void;
  updateEnquiryStatus: (id: string, status: CustomerEnquiry['status']) => void;
  addReview: (review: Omit<Review, 'id' | 'date' | 'verifiedPurchase'> & { verifiedPurchase?: boolean; orderId?: string; reviewTitle?: string }) => Promise<void>;
  deleteReview: (reviewId: string) => void;
  verifyPurchaser: (orderId: string, productId?: string) => Promise<{ verified: boolean; order?: Order; message?: string }>;

  // Back In Stock & Inventory Operations
  backInStockRequests: BackInStockRequest[];
  addBackInStockRequest: (req: Omit<BackInStockRequest, 'id' | 'requestedAt' | 'notified'>) => Promise<boolean>;
  markBackInStockNotified: (id: string) => Promise<void>;
  lowStockThreshold: number;
  setLowStockThreshold: (threshold: number) => void;

  // Modals & Navigation
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isAccountOpen: boolean;
  setIsAccountOpen: (open: boolean) => void;
  isTrackingOpen: boolean;
  setIsTrackingOpen: (open: boolean) => void;
  isEnquiryOpen: boolean;
  setIsEnquiryOpen: (open: boolean) => void;
  isAdminView: boolean;
  reloadCatalog: () => Promise<void>;
  replaceOrder: (order: Order) => void;
  setIsAdminView: (admin: boolean) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (p: Product | null) => void;
  activeCategoryFilter: string;
  setActiveCategoryFilter: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Version key to automatically invalidate and purge stale client-side catalog caches
export const CURRENT_CATALOG_VERSION = 'sss-2026.12.v2';
const CATALOG_VERSION_KEY = 'sss_catalog_version';

// Self-healing cache purge on application startup
(() => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedVersion = localStorage.getItem(CATALOG_VERSION_KEY);
      if (storedVersion !== CURRENT_CATALOG_VERSION) {
        // Clear stale catalog, category, and banner cache to guarantee authentic local assets & clean variants
        localStorage.removeItem('sss_products');
        localStorage.removeItem('sss_categories');
        localStorage.removeItem('sss_banners');
        localStorage.setItem(CATALOG_VERSION_KEY, CURRENT_CATALOG_VERSION);
      }
    }
  } catch {
    // Ignore storage quota/permission exceptions
  }
})();

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Products: Seed with authentic products from WooCommerce export
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const storedVersion = localStorage.getItem(CATALOG_VERSION_KEY);
      if (storedVersion !== CURRENT_CATALOG_VERSION) {
        localStorage.setItem(CATALOG_VERSION_KEY, CURRENT_CATALOG_VERSION);
        localStorage.setItem('sss_products', JSON.stringify(INITIAL_PRODUCTS));
        localStorage.setItem('sss_categories', JSON.stringify(INITIAL_CATEGORIES));
        return INITIAL_PRODUCTS;
      }

      const saved = localStorage.getItem('sss_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      localStorage.setItem('sss_products', JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  // Dynamic Categories: Seed with authentic categories from WooCommerce export
  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem('sss_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_CATEGORIES.length) {
          return parsed;
        }
      }
      localStorage.setItem('sss_categories', JSON.stringify(INITIAL_CATEGORIES));
      return INITIAL_CATEGORIES;
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  // Dynamic Banners
  const [banners, setBanners] = useState<Record<string, BannerItem>>(() => {
    try {
      const saved = localStorage.getItem('sss_banners');
      return saved ? JSON.parse(saved) : INITIAL_BANNERS;
    } catch {
      return INITIAL_BANNERS;
    }
  });

  // ---------------------------------------------------------------
  // Server catalog sync: customers load published products from the
  // store server; the admin loads everything and saves changes back.
  // ---------------------------------------------------------------
  const [isCatalogAdmin, setIsCatalogAdmin] = useState(false);
  const isCatalogAdminRef = useRef(false);
  const adminCatalogLoadedRef = useRef(false);
  const skipNextCatalogSaveRef = useRef(false);

  const reloadCatalog = async () => {
    if (isCatalogAdminRef.current) {
      const c = await fetchAdminCatalog();
      if (c) {
        skipNextCatalogSaveRef.current = true;
        setProducts(c.products);
        setCategories(c.categories);
        adminCatalogLoadedRef.current = true;
      }
      // The admin sees every customer order from the store server
      const serverOrders = await fetchAdminOrders();
      if (serverOrders) setOrders(serverOrders);
    } else {
      const c = await fetchPublicCatalog();
      if (c && !isCatalogAdminRef.current) {
        setProducts(c.products);
        setCategories(c.categories);
      }
    }
  };

  useEffect(() => {
    reloadCatalog();
    const unsub = onAuthStateChanged(auth, async (user) => {
      const admin = !!user && (user.email || '').toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
      isCatalogAdminRef.current = admin;
      adminCatalogLoadedRef.current = false;
      setIsCatalogAdmin(admin);
      await reloadCatalog();
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Store Settings
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem('sss_settings');
      return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const saved = localStorage.getItem('sss_audit_logs');
      return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  });

  // Customers Directory
  const [customers, setCustomers] = useState<CustomerRecord[]>(() => {
    try {
      const saved = localStorage.getItem('sss_customers');
      return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
    } catch {
      return INITIAL_CUSTOMERS;
    }
  });

  // Newsletter Subscribers
  const [subscribers, setSubscribers] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sss_subscribers');
      return saved ? JSON.parse(saved) : ['ananya.d@example.com', 'kavitha.r@example.com'];
    } catch {
      return ['ananya.d@example.com', 'kavitha.r@example.com'];
    }
  });

  // Cart items
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('sss_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Wishlist
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sss_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Orders
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('sss_orders');
      if (saved) return JSON.parse(saved);
      return [];
    } catch {
      return [];
    }
  });

  // Reviews
  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem('sss_reviews');
      return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  });

  // Back In Stock Notification Requests
  const [backInStockRequests, setBackInStockRequests] = useState<BackInStockRequest[]>(() => {
    try {
      const saved = localStorage.getItem('sss_back_in_stock');
      if (saved) return JSON.parse(saved);
      return [];
    } catch {
      return [];
    }
  });

  // Configurable Low Stock Threshold (default: 3)
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('sss_low_stock_threshold');
      return saved ? parseInt(saved, 10) : 3;
    } catch {
      return 3;
    }
  });

  // Customer Enquiries
  const [enquiries, setEnquiries] = useState<CustomerEnquiry[]>(() => {
    try {
      const saved = localStorage.getItem('sss_enquiries');
      return saved ? JSON.parse(saved) : INITIAL_ENQUIRIES;
    } catch {
      return INITIAL_ENQUIRIES;
    }
  });

  // Coupons
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Navigation & Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Initial Firestore Fetch Effect for Reviews & Back-in-Stock Requests
  useEffect(() => {
    fetchReviewsFromFirestore().then((remoteReviews) => {
      if (remoteReviews && remoteReviews.length > 0) {
        setReviews((prev) => {
          const map = new Map<string, Review>();
          prev.forEach((r) => map.set(r.id, r));
          remoteReviews.forEach((r) => map.set(r.id, r));
          return Array.from(map.values());
        });
      }
    });

    fetchBackInStockRequestsFromFirestore().then((remoteRequests) => {
      if (remoteRequests && remoteRequests.length > 0) {
        setBackInStockRequests((prev) => {
          const map = new Map<string, BackInStockRequest>();
          prev.forEach((r) => map.set(r.id, r));
          remoteRequests.forEach((r) => map.set(r.id, r));
          return Array.from(map.values());
        });
      }
    });
  }, []);

  // LocalStorage Sync Effects
  useEffect(() => {
    localStorage.setItem('sss_back_in_stock', JSON.stringify(backInStockRequests));
  }, [backInStockRequests]);

  useEffect(() => {
    localStorage.setItem('sss_low_stock_threshold', lowStockThreshold.toString());
  }, [lowStockThreshold]);

  useEffect(() => {
    localStorage.setItem('sss_reviews', JSON.stringify(reviews));
  }, [reviews]);

  // LocalStorage Sync Effects
  useEffect(() => {
    try {
      localStorage.setItem('sss_products', JSON.stringify(products));
    } catch {
      // ignore quota errors
    }
  }, [products]);

  // Admin: save catalog changes to the store server (debounced)
  useEffect(() => {
    if (!isCatalogAdmin || !adminCatalogLoadedRef.current) return;
    if (skipNextCatalogSaveRef.current) {
      skipNextCatalogSaveRef.current = false;
      return;
    }
    const timer = setTimeout(async () => {
      const ok = await saveAdminCatalog({ products, categories }).catch(() => false);
      if (!ok) showToast('Could not save catalog changes to the server. Check your connection.', 'error');
    }, 900);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, categories, isCatalogAdmin]);

  useEffect(() => {
    localStorage.setItem('sss_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('sss_banners', JSON.stringify(banners));
  }, [banners]);

  useEffect(() => {
    localStorage.setItem('sss_settings', JSON.stringify(storeSettings));
  }, [storeSettings]);

  useEffect(() => {
    localStorage.setItem('sss_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('sss_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('sss_subscribers', JSON.stringify(subscribers));
  }, [subscribers]);

  useEffect(() => {
    localStorage.setItem('sss_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('sss_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('sss_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('sss_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('sss_enquiries', JSON.stringify(enquiries));
  }, [enquiries]);

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Audit Log Helper
  const addAuditLog = (action: string, section: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      action,
      section,
      details,
      adminUser: 'Admin Store Manager',
      timestamp: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Cart operations
  const addToCart = (
    product: Product,
    selectedSize?: string,
    selectedColor?: string,
    quantity: number = 1,
    variantId?: string
  ) => {
    const size = selectedSize || product.sizes[0] || 'Standard';
    const color = selectedColor || product.colors[0]?.name || 'Standard';

    // Check variant stock if variant exists
    const matchingVariant = product.variants?.find((v) =>
      variantId ? v.id === variantId : (v.size.toLowerCase() === size.toLowerCase() && (!v.colorName || v.colorName.toLowerCase() === color.toLowerCase()))
    );
    const availableStock = matchingVariant ? matchingVariant.stockCount : product.stockCount;
    const resolvedVariantId = variantId || matchingVariant?.id;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size && item.selectedColor === color
      );

      if (existingIndex > -1) {
        const updated = [...prevCart];
        const newQty = updated[existingIndex].quantity + quantity;
        if (newQty > availableStock) {
          showToast(`Maximum available stock is ${availableStock} units.`, 'error');
          return prevCart;
        }
        updated[existingIndex].quantity = newQty;
        if (resolvedVariantId && !updated[existingIndex].variantId) {
          updated[existingIndex].variantId = resolvedVariantId;
        }
        showToast(`Updated ${product.title} quantity in bag.`, 'info');
        return updated;
      } else {
        if (quantity > availableStock) {
          showToast(`Maximum available stock is ${availableStock} units.`, 'error');
          return prevCart;
        }
        showToast(`Added ${product.title} to shopping bag.`, 'success');
        return [
          ...prevCart,
          { product, selectedSize: size, selectedColor: color, quantity, variantId: resolvedVariantId }
        ];
      }
    });
  };

  const removeFromCart = (productId: string, selectedSize: string, selectedColor: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.selectedSize === selectedSize && item.selectedColor === selectedColor)
      )
    );
    showToast('Item removed from cart.', 'info');
  };

  const updateQuantity = (productId: string, selectedSize: string, selectedColor: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(productId, selectedSize, selectedColor);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id === productId && item.selectedSize === selectedSize && item.selectedColor === selectedColor) {
          if (newQty > item.product.stockCount) {
            showToast(`Only ${item.product.stockCount} units available in stock.`, 'error');
            return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  // Wishlist
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const isExist = prev.includes(productId);
      if (isExist) {
        showToast('Removed from your wishlist.', 'info');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved to your wishlist.', 'success');
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const moveToCartFromWishlist = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    addToCart(product);
    toggleWishlist(productId);
  };

  // Totals & Canonical Pricing Rules
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  let discountAmount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.minOrderValue) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
    } else {
      discountAmount = appliedCoupon.discountValue;
    }
  }

  const pricing = calculateOrderPricing(subtotal, discountAmount);
  const freeShippingThreshold = FREE_SHIPPING_THRESHOLD;
  const standardShippingFee = STANDARD_SHIPPING_FEE;
  const shippingFee = pricing.shippingFee;
  const amountNeededForFreeShipping = pricing.amountNeededForFreeShipping;
  const finalTotal = pricing.finalTotal;

  const applyCoupon = (code: string): boolean => {
    const cleanCode = code.trim().toUpperCase();
    const found = AVAILABLE_COUPONS.find((c) => c.code.toUpperCase() === cleanCode);
    if (!found) {
      setCouponError('Invalid coupon code. Try SSSFIRST or FESTIVE500.');
      showToast('Invalid coupon code.', 'error');
      return false;
    }
    if (subtotal < found.minOrderValue) {
      const err = `Minimum cart value of ₹${found.minOrderValue.toLocaleString('en-IN')} required for this coupon.`;
      setCouponError(err);
      showToast(err, 'error');
      return false;
    }
    setAppliedCoupon(found);
    setCouponError(null);
    showToast(`Coupon ${found.code} applied successfully!`, 'success');
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
    showToast('Coupon removed.', 'info');
  };

  // Place Order
  const placeOrder = (
    orderData: Omit<
      Order,
      'id' | 'date' | 'orderStatus' | 'items' | 'subtotal' | 'discount' | 'total' | 'trackingNumber' | 'estimatedDelivery'
    > & { customOrderId?: string; keepCart?: boolean }
  ): Order => {
    const orderId = orderData.customOrderId || `SSS-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const estDelivery = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    const isConfirmed = orderData.paymentStatus === 'paid' || orderData.paymentMethod === 'cod';

    const newOrder: Order = {
      ...orderData,
      id: orderId,
      date: formattedDate,
      items: [...cart],
      subtotal,
      discount: discountAmount,
      total: finalTotal,
      orderStatus: isConfirmed ? 'confirmed' : 'processing',
      trackingNumber: `SSS-EXP-${Math.floor(100000 + Math.random() * 900000)}`,
      estimatedDelivery: estDelivery
    };

    if (isConfirmed) {
      // Decrement stock for purchased products (including individual variants)
      setProducts((prev) =>
        prev.map((prod) => {
          const purchasedItems = cart.filter((c) => c.product.id === prod.id);
          if (purchasedItems.length > 0) {
            const totalPurchasedQty = purchasedItems.reduce((acc, curr) => acc + curr.quantity, 0);
            const updatedStock = Math.max(0, prod.stockCount - totalPurchasedQty);

            let updatedVariants = prod.variants;
            if (prod.variants && prod.variants.length > 0) {
              updatedVariants = prod.variants.map((v) => {
                const matchedItem = purchasedItems.find(
                  (item) =>
                    (item.variantId && item.variantId === v.id) ||
                    (item.selectedSize.toLowerCase() === v.size.toLowerCase() &&
                      (!v.colorName || item.selectedColor.toLowerCase() === v.colorName.toLowerCase()))
                );
                if (matchedItem) {
                  const newVariantStock = Math.max(0, v.stockCount - matchedItem.quantity);
                  return {
                    ...v,
                    stockCount: newVariantStock,
                    inStock: newVariantStock > 0
                  };
                }
                return v;
              });
            }

            return {
              ...prod,
              stockCount: updatedStock,
              inStock: updatedStock > 0,
              variants: updatedVariants
            };
          }
          return prod;
        })
      );
    }

    // Update customer history
    setCustomers((prev) => {
      const email = orderData.shippingAddress.email.toLowerCase();
      const existing = prev.find((c) => c.email.toLowerCase() === email);
      if (existing) {
        return prev.map((c) =>
          c.email.toLowerCase() === email
            ? { ...c, ordersCount: c.ordersCount + 1, totalSpent: c.totalSpent + finalTotal }
            : c
        );
      } else {
        return [
          {
            id: `cust-${Date.now()}`,
            name: orderData.shippingAddress.fullName,
            email: orderData.shippingAddress.email,
            phone: orderData.shippingAddress.phone,
            city: orderData.shippingAddress.city,
            ordersCount: 1,
            totalSpent: finalTotal,
            joinedDate: new Date().toISOString().split('T')[0]
          },
          ...prev
        ];
      }
    });

    setOrders((prev) => [newOrder, ...prev]);
    saveOrderToFirestore(newOrder);
    submitOrder(newOrder);

    if (isConfirmed) {
      addAuditLog('New Order Placed', 'Orders', `Order ${orderId} placed for ₹${finalTotal} by ${orderData.shippingAddress.fullName}`);

      // Trigger automatic background WhatsApp notification alert
      sendOrderWhatsAppAlert(newOrder, storeSettings.whatsapp)
        .then((res) => {
          const updatedAlertOrder: Order = {
            ...newOrder,
            whatsappAlert: {
              status: res.success ? 'sent' : 'failed',
              recipient: res.recipient,
              lastAttemptAt: res.lastAttemptAt,
              error: res.error,
              messagePreview: res.messagePreview
            }
          };
          // Update in state and Firestore
          setOrders((prev) => prev.map((o) => (o.id === newOrder.id ? updatedAlertOrder : o)));
          saveOrderToFirestore(updatedAlertOrder);
        })
        .catch((err) => {
          console.warn('WhatsApp alert dispatch error:', err);
        });

      // COD keeps the cart until the store server has saved the order (checkout clears it then)
      if (!orderData.keepCart) clearCart();
    }

    return newOrder;
  };

  const confirmOnlineOrderPayment = (
    orderId: string,
    phonePeRecord: PhonePePaymentRecord
  ) => {
    setOrders((prev) => {
      const matched = prev.find((o) => o.id === orderId);
      if (!matched) return prev;

      // Decrement stock if transition from pending to paid
      if (matched.paymentStatus !== 'paid') {
        setProducts((prodList) =>
          prodList.map((prod) => {
            const purchasedItems = matched.items.filter((c) => c.product.id === prod.id);
            if (purchasedItems.length > 0) {
              const totalPurchasedQty = purchasedItems.reduce((acc, curr) => acc + curr.quantity, 0);
              const updatedStock = Math.max(0, prod.stockCount - totalPurchasedQty);

              let updatedVariants = prod.variants;
              if (prod.variants && prod.variants.length > 0) {
                updatedVariants = prod.variants.map((v) => {
                  const matchedItem = purchasedItems.find(
                    (item) =>
                      (item.variantId && item.variantId === v.id) ||
                      (item.selectedSize.toLowerCase() === v.size.toLowerCase() &&
                        (!v.colorName || item.selectedColor.toLowerCase() === v.colorName.toLowerCase()))
                  );
                  if (matchedItem) {
                    const newVariantStock = Math.max(0, v.stockCount - matchedItem.quantity);
                    return {
                      ...v,
                      stockCount: newVariantStock,
                      inStock: newVariantStock > 0
                    };
                  }
                  return v;
                });
              }

              return {
                ...prod,
                stockCount: updatedStock,
                inStock: updatedStock > 0,
                variants: updatedVariants
              };
            }
            return prod;
          })
        );
      }

      const updatedOrder: Order = {
        ...matched,
        paymentStatus: 'paid',
        orderStatus: 'confirmed',
        phonePe: phonePeRecord
      };

      saveOrderToFirestore(updatedOrder);
      addAuditLog('Payment Verified', 'Razorpay', `Order ${orderId} confirmed via Razorpay (UTR: ${phonePeRecord.paymentInstrument.utr || 'N/A'})`);

      sendOrderWhatsAppAlert(updatedOrder, storeSettings.whatsapp)
        .then((res) => {
          const withAlert: Order = {
            ...updatedOrder,
            whatsappAlert: {
              status: res.success ? 'sent' : 'failed',
              recipient: res.recipient,
              lastAttemptAt: res.lastAttemptAt,
              error: res.error,
              messagePreview: res.messagePreview
            }
          };
          setOrders((current) => current.map((ord) => (ord.id === orderId ? withAlert : ord)));
          saveOrderToFirestore(withAlert);
        })
        .catch((err) => {
          console.warn('WhatsApp alert dispatch error:', err);
        });

      return prev.map((o) => (o.id === orderId ? updatedOrder : o));
    });

    clearCart();
  };

  const replaceOrder = (order: Order) => {
    setOrders((prev) => (prev.some((o) => o.id === order.id) ? prev.map((o) => (o.id === order.id ? order : o)) : [order, ...prev]));
  };

  const updateOrderStatus = (orderId: string, status: Order['orderStatus'], trackingNumber?: string) => {
    setOrders((prev) => {
      const updatedList = prev.map((o) => {
        if (o.id === orderId) {
          const updated = {
            ...o,
            orderStatus: status,
            trackingNumber: trackingNumber || o.trackingNumber
          };
          saveOrderToFirestore(updated);
          return updated;
        }
        return o;
      });
      return updatedList;
    });
    addAuditLog('Order Status Updated', 'Orders', `Order ${orderId} status changed to ${status}`);
    if (isCatalogAdminRef.current) {
      adminOrderApi
        .patch(orderId, { orderStatus: status, ...(trackingNumber ? { trackingNumber } : {}) })
        .catch((err) => showToast(`Order status not saved on server: ${err.message}`, 'error'));
    }
    showToast(`Order ${orderId} updated to ${status}.`, 'info');
  };

  const trackOrderFromFirestore = async (orderId: string): Promise<Order | null> => {
    const clean = orderId.trim();
    if (!clean) return null;

    // 1. First fetch from live Firestore
    try {
      const firestoreOrder = await fetchOrderFromFirestore(clean);
      if (firestoreOrder) {
        return firestoreOrder;
      }
    } catch (err) {
      console.warn('Firestore fetch failed, checking local state:', err);
    }

    // 2. Fallback to matching local order state
    const localMatch = orders.find(
      (o) =>
        o.id.toUpperCase() === clean.toUpperCase() ||
        (o.trackingNumber && o.trackingNumber.toUpperCase() === clean.toUpperCase()) ||
        o.shippingAddress.phone.includes(clean)
    );

    return localMatch || null;
  };

  // Product Admin Operations
  const addProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
    addAuditLog('Product Added', 'Catalogue', `Added new product: ${product.title} (SKU: ${product.sku})`);
    showToast('Product successfully added to catalogue.', 'success');
  };

  const updateProduct = (product: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
    addAuditLog('Product Updated', 'Catalogue', `Updated product: ${product.title} (SKU: ${product.sku})`);
    showToast('Product updated successfully.', 'success');
  };

  const deleteProduct = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    addAuditLog('Product Deleted', 'Catalogue', `Deleted product: ${prod?.title || productId}`);
    showToast('Product deleted.', 'info');
  };

  // Category Admin Operations
  const addCategory = (category: Category) => {
    setCategories((prev) => [...prev, category]);
    addAuditLog('Category Added', 'Categories', `Created category: ${category.name} (${category.slug})`);
    showToast(`Category "${category.name}" added successfully.`, 'success');
  };

  const updateCategory = (category: Category) => {
    setCategories((prev) => prev.map((c) => (c.id === category.id ? category : c)));
    addAuditLog('Category Updated', 'Categories', `Updated category: ${category.name}`);
    showToast(`Category "${category.name}" updated.`, 'success');
  };

  const deleteCategory = (categoryId: string): { success: boolean; reason?: string } => {
    const category = categories.find((c) => c.id === categoryId);
    if (!category) return { success: false, reason: 'Category not found.' };

    // SAFE DELETION CHECK: Prevent accidental removal of categories still referenced by products
    const referencingProducts = products.filter(
      (p) => p.category.toLowerCase() === category.slug.toLowerCase() || p.category.toLowerCase() === category.id.toLowerCase()
    );

    if (referencingProducts.length > 0) {
      const reason = `Cannot delete "${category.name}". It is currently assigned to ${referencingProducts.length} product(s) (e.g. "${referencingProducts[0].title}"). Please reassign or disable the category instead.`;
      showToast(reason, 'error');
      return { success: false, reason };
    }

    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    addAuditLog('Category Deleted', 'Categories', `Deleted category: ${category.name}`);
    showToast(`Category "${category.name}" safely deleted.`, 'info');
    return { success: true };
  };

  // Banner Admin Operations
  const updateBanner = (placement: string, bannerUpdate: Partial<BannerItem>) => {
    setBanners((prev) => {
      const existing = prev[placement] || {
        id: `banner-${placement}`,
        placement,
        eyebrow: '',
        title: '',
        description: '',
        imageDesktop: '',
        imageMobile: '',
        ctaText: '',
        ctaLink: '',
        isActive: true,
        sortOrder: 1
      };
      return {
        ...prev,
        [placement]: {
          ...existing,
          ...bannerUpdate,
          updatedAt: new Date().toISOString()
        }
      };
    });
    addAuditLog('Banner Updated', 'Banners', `Updated banner placement: ${placement}`);
    showToast(`Banner "${placement}" saved and published to storefront.`, 'success');
  };

  // Store Settings & Content Operations
  const updateStoreSettings = (newSettings: Partial<StoreSettings>) => {
    setStoreSettings((prev) => ({ ...prev, ...newSettings }));
    addAuditLog('Store Settings Updated', 'Settings', 'Updated global store information & contact details');
    showToast('Store settings saved successfully.', 'success');
  };

  const addSubscriber = (email: string): boolean => {
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return false;
    }
    if (subscribers.includes(clean)) {
      showToast('You are already subscribed to our newsletter.', 'info');
      return false;
    }
    setSubscribers((prev) => [clean, ...prev]);
    addAuditLog('Newsletter Subscription', 'Newsletter', `New subscriber: ${clean}`);
    showToast('Subscribed! Welcome to Sree Sathya Sai Silks private previews.', 'success');
    return true;
  };

  // Enquiries & Reviews
  const addEnquiry = (enquiryData: Omit<CustomerEnquiry, 'id' | 'date' | 'status'>) => {
    const newEnquiry: CustomerEnquiry = {
      ...enquiryData,
      id: `enq-${Date.now()}`,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: 'new'
    };
    setEnquiries((prev) => [newEnquiry, ...prev]);
    addAuditLog('Customer Enquiry', 'Enquiries', `New inquiry from ${enquiryData.name} (${enquiryData.phone})`);
    showToast('Thank you! Our Tirupati boutique team will get in touch shortly.', 'success');
  };

  const updateEnquiryStatus = (id: string, status: CustomerEnquiry['status']) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    showToast(`Enquiry status updated to ${status}.`, 'info');
  };

  const verifyPurchaser = async (
    orderId: string,
    productId?: string
  ): Promise<{ verified: boolean; order?: Order; message?: string }> => {
    const cleanId = orderId.trim();
    if (!cleanId) {
      return { verified: false, message: 'Please enter a valid Sree Sathya Sai Silks Order ID.' };
    }

    // 1. Check local orders
    let matchedOrder = orders.find((o) => o.id.toUpperCase() === cleanId.toUpperCase());

    // 2. Fallback to Firestore
    if (!matchedOrder) {
      try {
        const remote = await fetchOrderFromFirestore(cleanId);
        if (remote) matchedOrder = remote;
      } catch (err) {
        console.warn('Firestore order check error:', err);
      }
    }

    if (!matchedOrder) {
      return {
        verified: false,
        message: `Order "${cleanId}" could not be found in boutique records. Only verified patrons can publish authentic reviews.`
      };
    }

    // If productId provided, verify product was in order
    if (productId) {
      const containsItem = matchedOrder.items.some(
        (it) => it.product.id === productId || it.product.slug === productId
      );
      if (!containsItem) {
        return {
          verified: false,
          order: matchedOrder,
          message: `Order ${matchedOrder.id} is valid, but did not include this particular creation. Reviews can only be submitted for creations purchased in that order.`
        };
      }
    }

    return {
      verified: true,
      order: matchedOrder,
      message: `Verified Order ${matchedOrder.id} (${matchedOrder.shippingAddress.fullName} · ${matchedOrder.date})`
    };
  };

  const addReview = async (
    reviewData: Omit<Review, 'id' | 'date' | 'verifiedPurchase'> & {
      verifiedPurchase?: boolean;
      orderId?: string;
      reviewTitle?: string;
    }
  ) => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    const newReview: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      date: formattedDate,
      verifiedPurchase: reviewData.verifiedPurchase !== false,
      helpfulCount: 0
    };

    // Save to Firestore 'reviews' collection
    try {
      await saveReviewToFirestore(newReview);
    } catch (err) {
      console.warn('Failed saving review to Firestore:', err);
    }

    setReviews((prev) => [newReview, ...prev]);
    addAuditLog(
      'Verified Review Added',
      'Reviews',
      `Patron ${newReview.author} (${newReview.city}) submitted a ${newReview.rating}-star review for "${newReview.productTitle}" (Order ID: ${newReview.orderId || 'Verified'})`
    );
    showToast('Thank you! Your verified review has been published.', 'success');
  };

  const deleteReview = (reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    addAuditLog('Review Deleted', 'Reviews', `Deleted review ${reviewId}`);
    showToast('Review removed.', 'info');
  };

  const addBackInStockRequest = async (
    reqData: Omit<BackInStockRequest, 'id' | 'requestedAt' | 'notified'>
  ): Promise<boolean> => {
    const cleanEmail = reqData.customerEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return false;
    }

    // Check if already requested
    const alreadyExists = backInStockRequests.some(
      (r) => r.productId === reqData.productId && r.customerEmail.toLowerCase() === cleanEmail && !r.notified
    );

    if (alreadyExists) {
      showToast('You are already on the notification waitlist for this piece.', 'info');
      return true;
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const newReq: BackInStockRequest = {
      ...reqData,
      id: `bis-${Date.now()}`,
      customerEmail: cleanEmail,
      requestedAt: formattedDate,
      notified: false
    };

    // Save to Firestore 'back_in_stock_requests' collection
    try {
      await saveBackInStockRequestToFirestore(newReq);
    } catch (err) {
      console.warn('Firestore back-in-stock save error:', err);
    }

    setBackInStockRequests((prev) => [newReq, ...prev]);
    addAuditLog(
      'Back In Stock Requested',
      'Inventory',
      `Patron ${cleanEmail} joined restock waitlist for "${reqData.productTitle}" (SKU: ${reqData.productSku})`
    );
    showToast(" You're on the priority notification list! We'll notify you when back in stock.", 'success');
    return true;
  };

  const markBackInStockNotified = async (id: string) => {
    const target = backInStockRequests.find((r) => r.id === id);
    if (!target) return;

    const updated: BackInStockRequest = { ...target, notified: true };
    try {
      await saveBackInStockRequestToFirestore(updated);
    } catch (err) {
      console.warn('Firestore update error:', err);
    }

    setBackInStockRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
    addAuditLog(
      'Back In Stock Notified',
      'Inventory',
      `Sent restock alert to ${target.customerEmail} for "${target.productTitle}"`
    );
    showToast(`Restock notification dispatched for ${target.customerEmail}.`, 'info');
  };

  return (
    <CartContext.Provider
      value={{
        products,
        categories,
        banners,
        storeSettings,
        auditLogs,
        customers,
        subscribers,
        cart,
        wishlist,
        orders,
        setOrders,
        reviews,
        enquiries,
        appliedCoupon,
        couponError,
        toasts,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
        toggleWishlist,
        isInWishlist,
        moveToCartFromWishlist,
        subtotal,
        discountAmount,
        shippingFee,
        finalTotal,
        freeShippingThreshold,
        amountNeededForFreeShipping,
        placeOrder,
        confirmOnlineOrderPayment,
        updateOrderStatus,
        trackOrderFromFirestore,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        updateBanner,
        updateStoreSettings,
        addAuditLog,
        addSubscriber,
        addEnquiry,
        updateEnquiryStatus,
        addReview,
        deleteReview,
        verifyPurchaser,
        backInStockRequests,
        addBackInStockRequest,
        markBackInStockNotified,
        lowStockThreshold,
        setLowStockThreshold,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isSearchOpen,
        setIsSearchOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isAccountOpen,
        setIsAccountOpen,
        isTrackingOpen,
        setIsTrackingOpen,
        isEnquiryOpen,
        setIsEnquiryOpen,
        isAdminView,
        reloadCatalog,
        replaceOrder,
        setIsAdminView,
        selectedProduct,
        setSelectedProduct,
        activeCategoryFilter,
        setActiveCategoryFilter,
        searchQuery,
        setSearchQuery,
        showToast
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
