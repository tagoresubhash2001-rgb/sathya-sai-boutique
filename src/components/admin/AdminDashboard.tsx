import React, { useState, useMemo, useEffect } from 'react';
import { optimizedImageUrl } from '../shared/BoutiqueImage';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { Product, Order, Category, BannerItem, StoreSettings, ProductVariant } from '../../types';
import { ImageUploadField } from './ImageUploadField';
import {
  LayoutDashboard,
  Image as ImageIcon,
  Layers,
  FolderTree,
  Package,
  Boxes,
  ShoppingBag,
  CreditCard,
  Truck,
  Users,
  Star,
  Tag,
  MessageSquare,
  Mail,
  FileText,
  Navigation,
  Scale,
  Search,
  Settings,
  ShieldAlert,
  Bell,
  Cpu,
  History,
  Activity,
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Eye,
  Save,
  RotateCcw,
  Download,
  Upload,
  Check,
  X,
  ExternalLink,
  Globe,
  Share2,
  Loader2,
  Phone,
  Menu,
  ChevronDown,
  UploadCloud
} from 'lucide-react';
import {
  fetchSeoSettingsFromFirestore,
  saveSeoSettingsToFirestore,
  DEFAULT_SEO_SETTINGS,
  SeoSettings,
  auth,
  signOutAdmin,
  verifyAdminAuthorization,
  AUTHORIZED_ADMIN_EMAIL
} from '../../services/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { AdminLoginModal } from './AdminLoginModal';
import { PhonePeControlCentre } from './PhonePeControlCentre';
import { BulkUploadsCentre } from './BulkUploadsCentre';
import { AddProductsPanel } from './AddProductsPanel';
import { ShippingCentre } from './ShippingCentre';
import { UnifiedOrderDetailModal } from './UnifiedOrderDetailModal';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const authorized = await verifyAdminAuthorization(user);
        setIsAuthorized(authorized);
        setShowLoginModal(!authorized);
      } else {
        setIsAuthorized(false);
        setShowLoginModal(true);
      }
      setIsAuthChecking(false);
    });

    return () => unsubscribe();
  }, []);
  const {
    products,
    categories,
    banners,
    storeSettings,
    auditLogs,
    customers,
    subscribers,
    orders,
    reviews,
    enquiries,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    updateBanner,
    updateStoreSettings,
    addAuditLog,
    updateOrderStatus,
    updateEnquiryStatus,
    deleteReview,
    setIsAdminView,
    showToast,
    lowStockThreshold,
    setLowStockThreshold,
    backInStockRequests,
    markBackInStockNotified,
    reloadCatalog,
    replaceOrder,
  } = useCart();

  // Active navigation tab
  const [activeSection, setActiveSection] = useState<
    | 'overview'
    | 'bulk'
    | 'banners'
    | 'categories'
    | 'products'
    | 'inventory'
    | 'orders'
    | 'payments'
    | 'shipping'
    | 'customers'
    | 'enquiries'
    | 'reviews'
    | 'coupons'
    | 'settings'
  >('overview');
  const [showAddProducts, setShowAddProducts] = useState(false);

  // Unified Order Detail Modal State
  const [selectedUnifiedOrder, setSelectedUnifiedOrder] = useState<Order | null>(null);

  // Mobile Navigation Drawer state
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Search & Filter state
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [categorySearch, setCategorySearch] = useState('');

  // ----------------------------------------------------
  // BANNER MANAGER STATE
  // ----------------------------------------------------
  const [selectedBannerPlacement, setSelectedBannerPlacement] = useState<'shopHero' | 'homeHero'>('shopHero');
  const currentBanner = banners[selectedBannerPlacement] || {
    id: `banner-${selectedBannerPlacement}`,
    placement: selectedBannerPlacement,
    eyebrow: '',
    title: '',
    description: '',
    imageDesktop: '',
    imageMobile: '',
    ctaText: 'Explore Collections',
    ctaLink: '#collection-grid',
    secondaryCtaText: '',
    secondaryCtaLink: '',
    isActive: true,
    sortOrder: 1
  };
  const [bannerForm, setBannerForm] = useState<BannerItem>(currentBanner);
  const [bannerPreviewOpen, setBannerPreviewOpen] = useState(false);

  // Sync banner form when placement switches
  const handleSelectBannerPlacement = (placement: 'shopHero' | 'homeHero') => {
    setSelectedBannerPlacement(placement);
    setBannerForm(banners[placement] || { ...currentBanner, placement });
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    updateBanner(selectedBannerPlacement, bannerForm);
  };

  // ----------------------------------------------------
  // CATEGORY MANAGER STATE
  // ----------------------------------------------------
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [categoryPreviewOpen, setCategoryPreviewOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState<Category>({
    id: '',
    name: '',
    slug: '',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    description: '',
    tag: '',
    countLabel: '100+ Designs',
    sortOrder: categories.length + 1,
    isActive: true,
    showOnHome: true,
    showOnShop: true,
    seoTitle: '',
    seoDescription: ''
  });

  const handleOpenCreateCategory = () => {
    setCategoryForm({
      id: `cat-${Date.now()}`,
      name: '',
      slug: '',
      imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
      description: '',
      tag: 'New Collection',
      countLabel: '50+ Designs',
      sortOrder: categories.length + 1,
      isActive: true,
      showOnHome: true,
      showOnShop: true,
      seoTitle: '',
      seoDescription: ''
    });
    setEditingCategory(null);
    setIsCreatingCategory(true);
  };

  const handleOpenEditCategory = (cat: Category) => {
    setCategoryForm(cat);
    setEditingCategory(cat);
    setIsCreatingCategory(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) {
      showToast('Category name is required.', 'error');
      return;
    }
    const slug = (categoryForm.slug || categoryForm.name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-');

    const toSave: Category = {
      ...categoryForm,
      slug,
      updatedAt: new Date().toISOString()
    };

    if (editingCategory) {
      updateCategory(toSave);
    } else {
      addCategory(toSave);
    }
    setIsCreatingCategory(false);
    setEditingCategory(null);
  };

  const handleDeleteCategory = (cat: Category) => {
    if (window.confirm(`Are you sure you want to delete category "${cat.name}"?`)) {
      deleteCategory(cat.id);
    }
  };

  // ----------------------------------------------------
  // PRODUCT MANAGER STATE
  // ----------------------------------------------------
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    title: '',
    sku: '',
    category: 'sarees',
    categoryLabel: 'Sarees',
    subCategory: 'Bridal Kanjeevaram',
    collection: 'new-arrival',
    price: 14999,
    originalPrice: 18999,
    fabric: 'Pure Mulberry Silk',
    weave: 'Traditional Korvai',
    workType: 'Gold & Silver Tested Zari',
    occasion: 'Weddings & Festive',
    washCare: 'Dry Clean Only',
    inStock: true,
    stockCount: 6,
    sizes: ['Free Size (5.5m + 0.8m Blouse)'],
    colors: [{ name: 'Bridal Crimson Red', hex: '#8B1E2D' }],
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
    description: 'Handcrafted luxury Indian ethnic creation from Sree Sathya Sai Silks master weavers.',
    highlights: ['Silk Mark Certified', 'Includes unstitched blouse piece'],
    blousePieceIncluded: true
  });

  const handleOpenCreateProduct = () => {
    setProductForm({
      id: `sss-${Date.now()}`,
      title: '',
      sku: `SSS-${Math.floor(100 + Math.random() * 900)}`,
      category: categories[0]?.slug || 'sarees',
      categoryLabel: categories[0]?.name || 'Sarees',
      subCategory: 'Heritage Handloom',
      collection: 'new-arrival',
      price: 12999,
      originalPrice: 15999,
      fabric: 'Pure Silk',
      weave: 'Handloom',
      workType: 'Tested Zari Floral Jaal',
      occasion: 'Festive & Muhurtham',
      washCare: 'Dry Clean Only',
      inStock: true,
      stockCount: 5,
      sizes: ['Free Size (5.5m + 0.8m Blouse)'],
      colors: [{ name: 'Bridal Red', hex: '#8B1E2D' }],
      rating: 5.0,
      reviewCount: 1,
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
      description: 'Exclusive heritage design crafted with authentic fibers.',
      highlights: ['Silk Mark Certified', 'Includes unstitched blouse piece'],
      blousePieceIncluded: true
    });
    setEditingProduct(null);
    setIsCreatingProduct(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setProductForm(prod);
    setEditingProduct(prod);
    setIsCreatingProduct(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.title || !productForm.price) {
      showToast('Title and price are required.', 'error');
      return;
    }
    const slug = (productForm.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const discountPercent = Math.round(
      (((productForm.originalPrice || productForm.price) - productForm.price) /
        (productForm.originalPrice || productForm.price)) *
        100
    );

    const toSave: Product = {
      ...(productForm as Product),
      slug,
      discountPercent: discountPercent > 0 ? discountPercent : undefined
    };

    if (editingProduct) {
      updateProduct(toSave);
    } else {
      addProduct(toSave);
    }
    setIsCreatingProduct(false);
    setEditingProduct(null);
  };

  // ----------------------------------------------------
  // STORE SETTINGS STATE
  // ----------------------------------------------------
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSettings(settingsForm);
  };

  // ----------------------------------------------------
  // SEO & ANALYTICS SETTINGS (FIRESTORE)
  // ----------------------------------------------------
  const [seoForm, setSeoForm] = useState<SeoSettings>(DEFAULT_SEO_SETTINGS);
  const [isSeoSaving, setIsSeoSaving] = useState(false);
  const [seoSuccessMessage, setSeoSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchSeoSettingsFromFirestore().then((res) => {
      setSeoForm(res);
    });
  }, []);

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSeoSaving(true);
    setSeoSuccessMessage(null);
    try {
      await saveSeoSettingsToFirestore(seoForm);
      addAuditLog(
        'SEO Settings Updated',
        'SEO & Analytics',
        `Persisted defaultTitle, meta description, and OpenGraph tags to Cloud Firestore (doc: settings/seo)`
      );
      showToast('SEO & Analytics settings persisted to Cloud Firestore successfully!', 'success');
      setSeoSuccessMessage('Published live to Cloud Firestore doc "settings/seo". Changes take effect immediately without code modification.');
      setTimeout(() => setSeoSuccessMessage(null), 7000);
    } catch {
      showToast('Failed to save SEO settings to Firestore.', 'error');
    } finally {
      setIsSeoSaving(false);
    }
  };

  const handleResetSeoDefaults = () => {
    if (window.confirm('Reset SEO & Analytics settings to Sree Sathya Sai Silks verified factory defaults?')) {
      setSeoForm(DEFAULT_SEO_SETTINGS);
      saveSeoSettingsToFirestore(DEFAULT_SEO_SETTINGS);
      showToast('Reset to default SEO configuration.', 'info');
    }
  };

  // ----------------------------------------------------
  // METRICS & COMPUTED
  // ----------------------------------------------------
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'low' | 'out'>('all');

  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.total : 0), 0);
    const totalOrdersCount = orders.length;
    const aov = totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0;
    const threshold = lowStockThreshold || 3;
    const lowStockItems = products.filter((p) => p.stockCount <= threshold);
    const outOfStockItems = products.filter((p) => p.stockCount === 0 || !p.inStock);
    const pendingOrders = orders.filter((o) => o.orderStatus === 'confirmed' || o.orderStatus === 'processing');
    const pendingBackInStock = backInStockRequests.filter((r) => !r.notified);

    return { totalRevenue, totalOrdersCount, aov, lowStockItems, outOfStockItems, pendingOrders, pendingBackInStock };
  }, [orders, products, lowStockThreshold, backInStockRequests]);

  // Export full JSON backup
  const handleExportBackup = () => {
    const data = {
      timestamp: new Date().toISOString(),
      storeSettings,
      categories,
      banners,
      products,
      orders,
      customers,
      reviews,
      enquiries,
      subscribers
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sreesathyasaisilks-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast('Database backup downloaded successfully.', 'success');
  };

  // Filtered Lists
  const filteredProducts = products.filter(
    (p) =>
      p.title.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredOrders = orders.filter(
    (o) =>
      o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.shippingAddress.fullName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.shippingAddress.phone.includes(orderSearch)
  );

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(categorySearch.toLowerCase()) ||
    c.slug.toLowerCase().includes(categorySearch.toLowerCase())
  );

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-[#E6D7C3] flex items-center justify-center p-6">
        <div className="bg-[#F2E9DC] p-8 rounded-2xl border border-[#C85A3E]/40 shadow-sm max-w-sm w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#5A6B44] text-[#C85A3E] mx-auto flex items-center justify-center shadow-xs">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-stone-900 text-base">Verifying Administrator Access</h3>
            <p className="text-xs text-stone-500 mt-1">Connecting securely to Sree Sathya Sai Silks Firebase Auth...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-root min-h-screen bg-[#E6D7C3] text-stone-900 pb-20">
      {/* Top Admin Header */}
      <header className="bg-[#0D3B4E] text-white border-b-2 border-[#C85A3E] px-4 sm:px-6 py-3.5 sm:py-4 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Mobile Drawer Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="lg:hidden p-1.5 bg-[#48573A] hover:bg-stone-700 text-[#C85A3E] rounded-lg transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsAdminView(false);
                navigate('/');
              }}
              className="p-1.5 px-3 bg-[#48573A] hover:bg-stone-700 text-stone-300 hover:text-white rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Storefront</span>
            </button>
            <span className="text-stone-700 hidden sm:inline">|</span>
            <div className="flex items-center gap-2">
              <img
                src="/assets/brand/logo.png"
                alt="Sree Sathya Sai Silks Logo"
                className="w-7 h-7 rounded-full object-contain bg-[#F2E9DC] border border-[#C85A3E]/40"
              />
              <h1 className="text-base sm:text-lg font-serif font-bold tracking-wider text-[#E6D7C3]">
                Sree Sathya Sai Silks Admin Portal
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto text-xs">
            {currentUser && isAuthorized && (
              <span className="hidden md:inline-block px-2.5 py-1 rounded-full bg-[#48573A] text-stone-300 border border-stone-700 font-mono text-[11px]">
                {currentUser.email}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Storefront Sync</span>
            </span>
            <button
              type="button"
              onClick={handleExportBackup}
              className="px-3 py-1 bg-[#48573A] hover:bg-stone-700 text-stone-300 rounded-lg transition-colors flex items-center gap-1.5 font-medium cursor-pointer"
              title="Download full JSON database backup"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Backup</span>
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={async () => {
                  await signOutAdmin();
                  setIsAdminView(false);
                  setIsAuthorized(false);
                  setShowLoginModal(true);
                  showToast('Signed out of Admin Portal', 'info');
                }}
                className="px-3 py-1 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800/80 rounded-lg transition-colors flex items-center gap-1.5 font-medium cursor-pointer"
                title="Sign out of admin"
              >
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Admin Workspace with Sidebar Navigation */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* SIDEBAR NAVIGATION (Desktop: column, Mobile: slide-in drawer) */}
          <aside
            className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#F2E9DC] p-4 shadow-2xl transition-transform duration-300 lg:static lg:block lg:w-auto lg:p-0 lg:shadow-none lg:bg-transparent lg:col-span-3 space-y-4 ${
              isMobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            }`}
          >
            {/* Mobile Drawer Header with Close */}
            <div className="flex items-center justify-between pb-3 border-b border-[#C85A3E]/40 lg:hidden">
              <span className="font-serif font-bold text-stone-900 text-sm">Admin Navigation</span>
              <button
                type="button"
                onClick={() => setIsMobileNavOpen(false)}
                className="p-1 rounded-lg text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#0D3B4E] rounded-2xl border border-[#C85A3E] p-3 shadow-2xs">
              <div className="p-2 border-b border-white/15 mb-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6D7C3]">
                  Navigation &amp; Controls
                </p>
              </div>

              <nav className="space-y-1">
                {/* 1. Overview */}
                <button
                  onClick={() => setActiveSection('overview')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'overview'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>1. Overview &amp; Analytics</span>
                </button>

                {/* 2. Banner Manager */}
                <button
                  onClick={() => setActiveSection('banners')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'banners'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>2. Banner Manager (Shop/Home)</span>
                </button>

                {/* 3. Categories & Collections */}
                <button
                  onClick={() => setActiveSection('categories')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'categories'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <FolderTree className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>3. Circular Categories</span>
                </button>

                {/* 4. Products */}
                <button
                  onClick={() => setActiveSection('bulk')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'bulk'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <UploadCloud className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>Bulk Uploads</span>
                </button>

                <button
                  onClick={() => setActiveSection('products')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'products'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Package className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>4. Product Catalogue</span>
                  <span className="ml-auto font-calibri text-xs px-2 py-0.5 rounded-full bg-[#E6D7C3] text-stone-700 font-bold border border-[#C85A3E]/40">
                    {products.length}
                  </span>
                </button>

                {/* 5. Inventory */}
                <button
                  onClick={() => setActiveSection('inventory')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'inventory'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Boxes className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>5. Inventory &amp; Stock</span>
                  {metrics.lowStockItems.length > 0 && (
                    <span className="ml-auto font-calibri text-xs px-2 py-0.5 rounded-full bg-rose-600 text-white font-bold flex items-center gap-1 shadow-xs animate-pulse">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{metrics.lowStockItems.length} Low</span>
                    </span>
                  )}
                </button>

                {/* 6. Orders */}
                <button
                  onClick={() => setActiveSection('orders')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'orders'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ShoppingBag className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>6. Orders &amp; Fulfilment</span>
                  <span className="ml-auto font-calibri text-xs px-2 py-0.5 rounded-full bg-[#E6D7C3] text-stone-700 font-bold border border-[#C85A3E]/40">
                    {orders.length}
                  </span>
                </button>

                {/* 7. PhonePe Live Payment Control Centre */}
                <button
                  onClick={() => setActiveSection('payments')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'payments'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>7. Online Payments</span>
                  <span className="ml-auto text-[10px] px-2 py-0.5 bg-purple-100 text-[#0D3B4E] border border-purple-200 rounded-full font-bold">
                    Live
                  </span>
                </button>

                {/* 8. Shiprocket Courier Fulfilment Centre */}
                <button
                  onClick={() => setActiveSection('shipping')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'shipping'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Truck className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>8. Shipping &amp; Dispatch</span>
                  <span className="ml-auto text-[10px] px-2 py-0.5 bg-blue-100 text-[#0D3B4E] border border-blue-200 rounded-full font-bold">
                    Air &amp; AWB
                  </span>
                </button>

                {/* 9. Customers */}
                <button
                  onClick={() => setActiveSection('customers')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'customers'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Users className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>9. Customers Directory</span>
                  <span className="ml-auto font-calibri text-xs px-2 py-0.5 rounded-full bg-[#E6D7C3] text-stone-700 font-bold border border-[#C85A3E]/40">
                    {customers.length}
                  </span>
                </button>

                {/* 10. Contact Enquiries */}
                <button
                  onClick={() => setActiveSection('enquiries')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'enquiries'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <MessageSquare className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>10. Enquiries &amp; Bridal Desk</span>
                  <span className="ml-auto font-calibri text-xs px-2 py-0.5 rounded-full bg-[#E6D7C3] text-stone-700 font-bold border border-[#C85A3E]/40">
                    {enquiries.length}
                  </span>
                </button>

                {/* 11. Reviews */}
                <button
                  onClick={() => setActiveSection('reviews')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'reviews'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Star className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>11. Customer Reviews</span>
                </button>

                {/* 12. Settings */}
                <button
                  onClick={() => setActiveSection('settings')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                    activeSection === 'settings'
                      ? 'bg-[#5A6B44] text-white shadow-xs font-semibold'
                      : 'text-[#E6D7C3] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Settings className="w-4.5 h-4.5 text-[#E6D7C3] shrink-0" />
                  <span>12. Store &amp; Brand Settings</span>
                </button>
              </nav>
            </div>
          </aside>

          {/* Backdrop for mobile drawer */}
          {isMobileNavOpen && (
            <div
              onClick={() => setIsMobileNavOpen(false)}
              className="fixed inset-0 z-30 bg-black/50 backdrop-blur-xs lg:hidden"
            />
          )}

          {/* MAIN WORKSPACE CONTENT */}
          <main className="lg:col-span-9 space-y-6">
            {/* ---------------------------------------------------------------- */}
            {/* SECTION 1: OVERVIEW & ANALYTICS */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'overview' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Metric Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  <div className="bg-[#F2E9DC] p-4 sm:p-5 rounded-2xl border border-[#C85A3E]/40 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Total Revenue
                    </span>
                    <p className="text-xl sm:text-2xl font-numeric font-bold text-stone-900 mt-1">
                      ₹{metrics.totalRevenue.toLocaleString('en-IN')}
                    </p>
                    <span className="text-[11px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
                      <span>Live verified orders</span>
                    </span>
                  </div>

                  <div className="bg-[#F2E9DC] p-4 sm:p-5 rounded-2xl border border-[#C85A3E]/40 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Total Orders
                    </span>
                    <p className="text-xl sm:text-2xl font-numeric font-bold text-stone-900 mt-1 tracking-tight">
                      {metrics.totalOrdersCount}
                    </p>
                    <span className="text-[11px] text-stone-500 font-medium mt-1">
                      <span className="font-numeric font-bold">{metrics.pendingOrders.length}</span> pending dispatch
                    </span>
                  </div>

                  <div className="bg-[#F2E9DC] p-4 sm:p-5 rounded-2xl border border-[#C85A3E]/40 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Average Order Value
                    </span>
                    <p className="text-xl sm:text-2xl font-numeric font-bold text-stone-900 mt-1">
                      ₹{metrics.aov.toLocaleString('en-IN')}
                    </p>
                    <span className="text-[11px] text-stone-500 font-medium mt-1">
                      Handloom silks &amp; couture
                    </span>
                  </div>

                  <div className="bg-[#F2E9DC] p-4 sm:p-5 rounded-2xl border border-[#C85A3E]/40 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Active Categories
                    </span>
                    <p className="text-xl sm:text-2xl font-numeric font-bold text-stone-900 mt-1">
                      {categories.filter((c) => c.isActive).length}
                    </p>
                    <span className="text-[11px] text-stone-500 font-medium mt-1">
                      Circular visual hierarchy
                    </span>
                  </div>
                </div>

                {/* AUTOMATED LOW-STOCK NOTIFICATION SYSTEM (OVERVIEW HIGHLIGHT) */}
                {metrics.lowStockItems.length > 0 && (
                  <div className="bg-amber-50/80 border-2 border-amber-300 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4 animate-in fade-in duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0 animate-bounce">
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase tracking-widest text-amber-900 font-bold">
                              Automated Inventory Alert System
                            </span>
                            <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900 border border-amber-300">
                              Configured: &le; {lowStockThreshold} units
                            </span>
                          </div>
                          <h3 className="text-base font-serif font-bold text-amber-950 mt-0.5">
                            {metrics.lowStockItems.length} Boutique {metrics.lowStockItems.length === 1 ? 'Creation Requires' : 'Creations Require'} Urgent Restocking
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-amber-800 font-medium hidden sm:inline">
                          Threshold:
                        </span>
                        <div className="flex items-center gap-1 bg-[#F2E9DC] p-1 rounded-xl border border-amber-300">
                          {[2, 3, 5, 8].map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setLowStockThreshold(t)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                                lowStockThreshold === t
                                  ? 'bg-amber-900 text-white shadow-xs'
                                  : 'text-amber-800 hover:bg-amber-50'
                              }`}
                            >
                              &le;{t} pcs
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSection('inventory')}
                          className="px-3.5 py-1.5 bg-amber-900 hover:bg-amber-950 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
                        >
                          Manage All &rarr;
                        </button>
                      </div>
                    </div>

                    {/* Low Stock Items Grid with 1-Click Restock */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {metrics.lowStockItems.slice(0, 6).map((item) => {
                        const isOut = item.stockCount === 0 || !item.inStock;
                        return (
                          <div
                            key={item.id}
                            className={`p-3 rounded-xl border flex items-center justify-between gap-3 bg-[#F2E9DC] shadow-2xs ${
                              isOut ? 'border-rose-300 ring-1 ring-rose-200' : 'border-amber-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={optimizedImageUrl(item.image || '', 320)}
                                alt={item.title}
                                className="w-10 h-12 rounded-lg object-cover border border-[#C85A3E]/40 shrink-0"
                              />
                              <div className="min-w-0">
                                <span className="font-bold text-xs text-stone-900 truncate block">
                                  {item.title}
                                </span>
                                <span className="text-[10px] text-stone-500 block truncate">
                                  SKU: {item.sku}
                                </span>
                                <span
                                  className={`inline-block text-[10px] font-bold px-1.5 py-0.2 rounded-md mt-0.5 ${
                                    isOut
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {isOut ? '🚨 0 units (Sold Out)' : `⚠️ Only ${item.stockCount} left`}
                                </span>
                              </div>
                            </div>

                            {/* 1-Click Restock buttons */}
                            <div className="flex flex-col gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = {
                                    ...item,
                                    stockCount: item.stockCount + 5,
                                    inStock: true
                                  };
                                  updateProduct(updated);
                                  addAuditLog(
                                    'Quick Restock',
                                    'Inventory',
                                    `Restocked +5 units for ${item.title} (New count: ${updated.stockCount})`
                                  );
                                  showToast(`Restocked +5 units for ${item.title}`, 'success');
                                }}
                                className="px-2 py-1 bg-[#5A6B44] hover:bg-[#5A6B44] text-white text-[10px] font-bold rounded-md transition-colors cursor-pointer"
                              >
                                +5 Add
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = {
                                    ...item,
                                    stockCount: item.stockCount + 10,
                                    inStock: true
                                  };
                                  updateProduct(updated);
                                  addAuditLog(
                                    'Quick Restock',
                                    'Inventory',
                                    `Restocked +10 units for ${item.title} (New count: ${updated.stockCount})`
                                  );
                                  showToast(`Restocked +10 units for ${item.title}`, 'success');
                                }}
                                className="px-2 py-1 bg-[#E6D7C3] hover:bg-[#DCCAB2] text-stone-800 border border-[#C85A3E]/60 text-[10px] font-bold rounded-md transition-colors cursor-pointer"
                              >
                                +10 Add
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quick Shortcuts & Management Tiles */}
                <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-serif font-bold text-stone-900">
                        Quick Content &amp; Banner Controls
                      </h3>
                      <p className="text-xs text-stone-500">
                        Update storefront banners and categories without code modification or redeployments.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBannerPlacement('shopHero');
                        setActiveSection('banners');
                      }}
                      className="p-4 rounded-xl border border-[#C85A3E]/40 hover:border-[#5A6B44] text-left transition-all hover:shadow-xs group cursor-pointer bg-[#E6D7C3]"
                    >
                      <ImageIcon className="w-5 h-5 text-[#5A6B44] mb-2 group-hover:scale-110 transition-transform" />
                      <h4 className="text-xs font-bold text-stone-900">Edit Shop Hero Banner</h4>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Update headline, photography, and CTA destination for `/shop`.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('categories')}
                      className="p-4 rounded-xl border border-[#C85A3E]/40 hover:border-[#5A6B44] text-left transition-all hover:shadow-xs group cursor-pointer bg-[#E6D7C3]"
                    >
                      <FolderTree className="w-5 h-5 text-[#0D3B4E] mb-2 group-hover:scale-110 transition-transform" />
                      <h4 className="text-xs font-bold text-stone-900">Manage Circular Categories</h4>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Add, reorder, upload images, and control Home &amp; Shop visibility.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAddProducts(true);
                        setActiveSection('products');
                      }}
                      className="p-4 rounded-xl border border-[#C85A3E]/40 hover:border-[#5A6B44] text-left transition-all hover:shadow-xs group cursor-pointer bg-[#E6D7C3]"
                    >
                      <Plus className="w-5 h-5 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
                      <h4 className="text-xs font-bold text-stone-900">Add New Product</h4>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Publish new silk sarees, lehengas, and festive ethnic pieces.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Recent Orders Overview */}
                <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-serif font-bold text-stone-900">
                      Recent Orders Pipeline
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveSection('orders')}
                      className="text-xs font-semibold text-[#5A6B44] hover:underline cursor-pointer"
                    >
                      View All Orders &rarr;
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#C85A3E]/40 text-stone-500 uppercase tracking-wider text-[10px]">
                          <th className="py-2.5 px-3">Order ID</th>
                          <th className="py-2.5 px-3">Customer</th>
                          <th className="py-2.5 px-3">Amount</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#C85A3E]/25">
                        {orders.slice(0, 5).map((order) => (
                          <tr key={order.id} className="hover:bg-[#E6D7C3]">
                            <td className="py-3 px-3 font-semibold text-stone-900">
                              {order.id}
                            </td>
                            <td className="py-3 px-3">
                              <span className="font-medium text-stone-900 block">
                                {order.shippingAddress.fullName}
                              </span>
                              <span className="text-[10px] text-stone-500">
                                {order.shippingAddress.city}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-semibold text-stone-900">
                              ₹{order.total.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  order.orderStatus === 'delivered'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : order.orderStatus === 'shipped'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {order.orderStatus}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedUnifiedOrder(order)}
                                className="text-[#0D3B4E] hover:text-[#0D3B4E] font-semibold underline cursor-pointer"
                              >
                                Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 2: BANNER MANAGER (SHOP HERO & HOME HERO) */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'banners' && (
              <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#C85A3E]/40 gap-3">
                  <div>
                    <h2 className="text-lg font-serif font-bold text-stone-900">
                      Storefront Banner Manager
                    </h2>
                    <p className="text-xs text-stone-500">
                      Configure campaign imagery, responsive crops, headings, and CTAs. Changes persist and render live.
                    </p>
                  </div>

                  {/* Banner Placement Tabs */}
                  <div className="flex items-center gap-2 bg-[#E6D7C3] p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleSelectBannerPlacement('shopHero')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        selectedBannerPlacement === 'shopHero'
                          ? 'bg-[#5A6B44] text-white shadow-xs'
                          : 'text-stone-700 hover:text-stone-950'
                      }`}
                    >
                      Shop Hero Banner (/shop)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectBannerPlacement('homeHero')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        selectedBannerPlacement === 'homeHero'
                          ? 'bg-[#5A6B44] text-white shadow-xs'
                          : 'text-stone-700 hover:text-stone-950'
                      }`}
                    >
                      Homepage Campaign
                    </button>
                  </div>
                </div>

                {/* Banner Edit Form */}
                <form onSubmit={handleSaveBanner} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Eyebrow */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                        Eyebrow / Campaign Tag
                      </label>
                      <input
                        type="text"
                        value={bannerForm.eyebrow}
                        onChange={(e) => setBannerForm({ ...bannerForm, eyebrow: e.target.value })}
                        placeholder="e.g. EXPLORE THE COLLECTION"
                        className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#C85A3E]"
                      />
                    </div>

                    {/* Headline */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                        Main Headline
                      </label>
                      <input
                        type="text"
                        value={bannerForm.title}
                        onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                        placeholder="e.g. Discover the Art of Indian Ethnic Fashion"
                        className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#C85A3E]"
                        required
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                      Supporting Description
                    </label>
                    <textarea
                      rows={3}
                      value={bannerForm.description}
                      onChange={(e) => setBannerForm({ ...bannerForm, description: e.target.value })}
                      placeholder="e.g. Explore sarees, bridal lehengas and elegant ethnic collections for every occasion."
                      className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#C85A3E]"
                    />
                  </div>

                  {/* Desktop & Mobile Upload Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-[#E6D7C3] rounded-2xl border border-[#C85A3E]/40">
                    <ImageUploadField
                      label="Desktop Campaign Banner"
                      value={bannerForm.imageDesktop}
                      onChange={(url) => setBannerForm({ ...bannerForm, imageDesktop: url })}
                      folder="banners"
                      aspectRatioLabel="2000x800 (16:9 / 2:1 Wide)"
                      helpText="Wide hero landscape photography for desktop & laptops"
                    />

                    <ImageUploadField
                      label="Mobile Responsive Banner"
                      value={bannerForm.imageMobile}
                      onChange={(url) => setBannerForm({ ...bannerForm, imageMobile: url })}
                      folder="banners"
                      aspectRatioLabel="1000x1200 (Portrait / 4:5)"
                      helpText="Dedicated vertical crop for smartphones & tablets"
                    />
                  </div>

                  {/* CTA Buttons */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                        Primary CTA Label &amp; Link
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={bannerForm.ctaText}
                          onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })}
                          placeholder="Explore Collections"
                          className="w-1/2 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                        />
                        <input
                          type="text"
                          value={bannerForm.ctaLink}
                          onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })}
                          placeholder="#collection-grid"
                          className="w-1/2 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                        Secondary CTA Label &amp; Link (Optional)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={bannerForm.secondaryCtaText || ''}
                          onChange={(e) => setBannerForm({ ...bannerForm, secondaryCtaText: e.target.value })}
                          placeholder="Bridal Consultation"
                          className="w-1/2 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                        />
                        <input
                          type="text"
                          value={bannerForm.secondaryCtaLink || ''}
                          onChange={(e) => setBannerForm({ ...bannerForm, secondaryCtaLink: e.target.value })}
                          placeholder="#bridal-consultation"
                          className="w-1/2 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Active Toggle */}
                  <div className="flex items-center gap-3 p-3 bg-[#E6D7C3] rounded-xl border border-[#C85A3E]/40">
                    <input
                      type="checkbox"
                      id="bannerIsActive"
                      checked={bannerForm.isActive}
                      onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })}
                      className="w-4 h-4 accent-stone-900 rounded cursor-pointer"
                    />
                    <label htmlFor="bannerIsActive" className="text-xs font-semibold text-stone-900 cursor-pointer">
                      Enable and display this banner on the storefront
                    </label>
                  </div>

                  {/* Live Preview Card */}
                  <div className="border border-[#C85A3E]/40 rounded-2xl p-4 bg-[#E6D7C3]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-2">
                      Live Storefront Preview
                    </span>
                    <div className="relative rounded-2xl overflow-hidden bg-[#5A6B44] text-white min-h-[220px] sm:min-h-[260px] p-6 flex flex-col justify-end">
                      <img
                        src={optimizedImageUrl(bannerForm.imageDesktop || '', 320)}
                        alt="Preview"
                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />
                      <div className="relative z-10 space-y-2 max-w-lg">
                        <span className="text-[10px] font-bold tracking-[0.2em] text-[#C85A3E] uppercase">
                          {bannerForm.eyebrow}
                        </span>
                        <h3 className="font-serif text-xl sm:text-2xl font-bold leading-tight">
                          {bannerForm.title}
                        </h3>
                        <p className="text-xs text-stone-200 line-clamp-2">
                          {bannerForm.description}
                        </p>
                        <div className="pt-2">
                          <span className="inline-block px-4 py-2 bg-[#F2E9DC] text-stone-950 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-xs">
                            {bannerForm.ctaText}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#5A6B44] hover:bg-[#5A6B44] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-all flex items-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save &amp; Publish Banner</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 3: CATEGORIES & COLLECTIONS */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'categories' && (
              <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#C85A3E]/40 gap-3">
                  <div>
                    <h2 className="text-lg font-serif font-bold text-stone-900">
                      Circular Category System Manager
                    </h2>
                    <p className="text-xs text-stone-500">
                      Manage circular categories, upload square imagery (1:1), reorder, and configure Home/Shop visibility.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenCreateCategory}
                    className="px-4 py-2 bg-[#5A6B44] hover:bg-[#5A6B44] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Category</span>
                  </button>
                </div>

                {/* Categories Table & Circular Preview */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={categorySearch}
                        onChange={(e) => setCategorySearch(e.target.value)}
                        placeholder="Search category name or slug..."
                        className="w-full pl-9 pr-4 py-2 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-[#C85A3E]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                    {filteredCategories.map((cat) => {
                      // Check if any product references this category
                      const refCount = products.filter(
                        (p) =>
                          p.category.toLowerCase() === cat.slug.toLowerCase() ||
                          p.category.toLowerCase() === cat.id.toLowerCase()
                      ).length;

                      return (
                        <div
                          key={cat.id}
                          className="bg-[#E6D7C3] border border-[#C85A3E]/40 rounded-2xl p-4 flex flex-col justify-between hover:shadow-sm transition-all"
                        >
                          <div className="flex items-start gap-3.5">
                            {/* Circular Image Preview */}
                            <div className="w-16 h-16 rounded-full aspect-square overflow-hidden bg-[#DCCAB2] ring-2 ring-[#5A6B44]/20 shrink-0">
                              <img
                                src={optimizedImageUrl(cat.imageUrl || '', 320)}
                                alt={cat.name}
                                className="w-full h-full object-cover object-top"
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-serif font-bold text-stone-900 truncate">
                                  {cat.name}
                                </h4>
                                <span className="text-[10px] px-1.5 py-0.2 bg-[#DCCAB2] text-stone-700 rounded-md font-mono">
                                  #{cat.sortOrder}
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-500 font-mono mt-0.5 truncate">
                                slug: /{cat.slug}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[10px]">
                                <span
                                  className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                    cat.isActive
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-[#DCCAB2] text-stone-600'
                                  }`}
                                >
                                  {cat.isActive ? 'Active' : 'Disabled'}
                                </span>
                                {cat.showOnShop && (
                                  <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                                    Shop
                                  </span>
                                )}
                                {cat.showOnHome && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-medium">
                                    Home
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 mt-3 border-t border-[#C85A3E]/40 flex items-center justify-between text-xs">
                            <span className="text-[11px] text-stone-500 font-medium">
                              {refCount} Product{refCount !== 1 ? 's' : ''} Assigned
                            </span>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEditCategory(cat)}
                                className="p-1.5 hover:bg-[#DCCAB2] text-stone-700 rounded-lg transition-colors cursor-pointer"
                                title="Edit Category"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat)}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                  refCount > 0
                                    ? 'text-stone-300 hover:text-stone-400 cursor-not-allowed'
                                    : 'text-rose-600 hover:bg-rose-50'
                                }`}
                                title={
                                  refCount > 0
                                    ? `Cannot delete: ${refCount} product(s) assigned`
                                    : 'Delete category'
                                }
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Category Create/Edit Modal */}
                {isCreatingCategory && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                    <div className="bg-[#F2E9DC] rounded-3xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
                      <div className="flex items-center justify-between pb-3 border-b border-[#C85A3E]/40">
                        <h3 className="text-base font-serif font-bold text-stone-900">
                          {editingCategory ? 'Edit Category' : 'Create New Circular Category'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setIsCreatingCategory(false)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-stone-900 hover:bg-[#E6D7C3]"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <form onSubmit={handleSaveCategory} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              Category Name
                            </label>
                            <input
                              type="text"
                              value={categoryForm.name}
                              onChange={(e) =>
                                setCategoryForm({
                                  ...categoryForm,
                                  name: e.target.value,
                                  slug: categoryForm.slug || e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                                })
                              }
                              placeholder="e.g. Pure Silk Sarees"
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                              required
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              URL Slug
                            </label>
                            <input
                              type="text"
                              value={categoryForm.slug}
                              onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                              placeholder="e.g. sarees"
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                              required
                            />
                          </div>
                        </div>

                        {/* Circular Image Upload */}
                        <div className="p-4 bg-[#E6D7C3] rounded-2xl border border-[#C85A3E]/40">
                          <ImageUploadField
                            label="Category Circular Image (1:1 Aspect Ratio)"
                            value={categoryForm.imageUrl}
                            onChange={(url) => setCategoryForm({ ...categoryForm, imageUrl: url })}
                            folder="categories"
                            isCircular={true}
                            aspectRatioLabel="1:1 (Square Crop)"
                            helpText="Upload a crisp square photo. It will display in the circular category carousel with title below."
                          />
                        </div>

                        {/* Description & Subtitle */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              Tag Badge (Optional)
                            </label>
                            <input
                              type="text"
                              value={categoryForm.tag || ''}
                              onChange={(e) => setCategoryForm({ ...categoryForm, tag: e.target.value })}
                              placeholder="e.g. Silk Mark Certified"
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              Display Count Label
                            </label>
                            <input
                              type="text"
                              value={categoryForm.countLabel || ''}
                              onChange={(e) => setCategoryForm({ ...categoryForm, countLabel: e.target.value })}
                              placeholder="e.g. 420+ Designs"
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                            />
                          </div>
                        </div>

                        {/* Sort Order & Visibility Controls */}
                        <div className="grid grid-cols-3 gap-3 p-3 bg-[#E6D7C3] rounded-xl border border-[#C85A3E]/40">
                          <div>
                            <label className="text-[11px] font-bold text-stone-700 block mb-1">
                              Display Order
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={categoryForm.sortOrder}
                              onChange={(e) =>
                                setCategoryForm({ ...categoryForm, sortOrder: parseInt(e.target.value) || 1 })
                              }
                              className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-lg px-2.5 py-1.5 text-xs text-stone-900"
                            />
                          </div>

                          <div className="flex flex-col justify-end">
                            <label className="flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={categoryForm.showOnShop}
                                onChange={(e) => setCategoryForm({ ...categoryForm, showOnShop: e.target.checked })}
                                className="w-4 h-4 accent-stone-900 rounded"
                              />
                              <span>Show on Shop</span>
                            </label>
                          </div>

                          <div className="flex flex-col justify-end">
                            <label className="flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={categoryForm.showOnHome}
                                onChange={(e) => setCategoryForm({ ...categoryForm, showOnHome: e.target.checked })}
                                className="w-4 h-4 accent-stone-900 rounded"
                              />
                              <span>Show on Home</span>
                            </label>
                          </div>
                        </div>

                        {/* Active Checkbox */}
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="catActive"
                            checked={categoryForm.isActive}
                            onChange={(e) => setCategoryForm({ ...categoryForm, isActive: e.target.checked })}
                            className="w-4 h-4 accent-stone-900 rounded cursor-pointer"
                          />
                          <label htmlFor="catActive" className="text-xs font-semibold text-stone-900 cursor-pointer">
                            Category is Active and browsable by customers
                          </label>
                        </div>

                        <div className="flex justify-end gap-2.5 pt-3 border-t border-[#C85A3E]/40">
                          <button
                            type="button"
                            onClick={() => setIsCreatingCategory(false)}
                            className="px-4 py-2 bg-[#E6D7C3] hover:bg-[#DCCAB2] text-stone-700 text-xs font-semibold rounded-full"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 bg-[#5A6B44] hover:bg-[#5A6B44] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-xs cursor-pointer"
                          >
                            Save Category
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 4: PRODUCT CATALOGUE */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'products' && (
              <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#C85A3E]/40 gap-3">
                  <div>
                    <h2 className="text-lg font-serif font-bold text-stone-900">
                      Product Catalogue Manager
                    </h2>
                    <p className="text-xs text-stone-500">
                      Manage ethnic creations, silk sarees, pricing, and stock.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAddProducts(true)}
                    className="px-4 py-2 bg-[#5A6B44] hover:bg-[#48573A] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Product</span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search by title, SKU, or category..."
                      className="w-full pl-9 pr-4 py-2 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl text-xs text-stone-900"
                    />
                  </div>
                </div>

                {/* Products Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#C85A3E]/40 text-stone-500 uppercase tracking-wider text-[10px]">
                        <th className="py-2.5 px-3">Product</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Price</th>
                        <th className="py-2.5 px-3">Stock</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C85A3E]/25">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-[#E6D7C3]">
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={optimizedImageUrl(p.image || '', 320)}
                                alt={p.title}
                                className="w-10 h-13 rounded-lg object-cover shrink-0 border border-[#C85A3E]/40"
                              />
                              <div>
                                <span className="font-semibold text-stone-900 block line-clamp-1">
                                  {p.title}
                                </span>
                                <span className="text-[10px] text-stone-500 font-mono">
                                  SKU: {p.sku}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 capitalize font-medium text-stone-700">
                            {p.category}
                          </td>
                          <td className="py-3 px-3 font-semibold text-stone-900">
                            ₹{p.price.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                p.stockCount > 3
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : p.stockCount > 0
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {p.stockCount} in stock
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                updateProduct({ ...p, isDraft: !p.isDraft });
                                showToast(p.isDraft ? `"${p.title}" is now live on the website.` : `"${p.title}" hidden from customers (draft).`, 'success');
                              }}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer border ${
                                p.isDraft
                                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              }`}
                              title={p.isDraft ? 'Draft — click to publish' : 'Live — click to hide'}
                            >
                              {p.isDraft ? 'Draft · Publish' : 'Live'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEditProduct(p)}
                              className="p-1.5 hover:bg-[#DCCAB2] text-stone-700 rounded-lg transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Delete "${p.title}"?`)) {
                                  deleteProduct(p.id);
                                }
                              }}
                              className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Product Create/Edit Modal */}
                {isCreatingProduct && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                    <div className="bg-[#F2E9DC] rounded-3xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
                      <div className="flex items-center justify-between pb-3 border-b border-[#C85A3E]/40">
                        <h3 className="text-base font-serif font-bold text-stone-900">
                          {editingProduct ? 'Edit Product' : 'Add New Ethnic Creation'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setIsCreatingProduct(false)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-stone-900"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <form onSubmit={handleSaveProduct} className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                            Title
                          </label>
                          <input
                            type="text"
                            value={productForm.title || ''}
                            onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                            className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                            required
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              SKU
                            </label>
                            <input
                              type="text"
                              value={productForm.sku || ''}
                              onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                              required
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              Price (₹)
                            </label>
                            <input
                              type="number"
                              value={productForm.price || ''}
                              onChange={(e) =>
                                setProductForm({ ...productForm, price: parseInt(e.target.value) || 0 })
                              }
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                              required
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              Original MRP (₹)
                            </label>
                            <input
                              type="number"
                              value={productForm.originalPrice || ''}
                              onChange={(e) =>
                                setProductForm({ ...productForm, originalPrice: parseInt(e.target.value) || 0 })
                              }
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              Category
                            </label>
                            <select
                              value={productForm.category || 'sarees'}
                              onChange={(e) => {
                                const selectedCat = categories.find((c) => c.slug === e.target.value);
                                setProductForm({
                                  ...productForm,
                                  category: e.target.value,
                                  categoryLabel: selectedCat?.name || e.target.value
                                });
                              }}
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                            >
                              {categories.map((c) => (
                                <option key={c.id} value={c.slug}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              Stock Units
                            </label>
                            <input
                              type="number"
                              value={productForm.stockCount || 0}
                              onChange={(e) => {
                                const count = parseInt(e.target.value) || 0;
                                setProductForm({ ...productForm, stockCount: count, inStock: count > 0 });
                              }}
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                              Fabric
                            </label>
                            <input
                              type="text"
                              value={productForm.fabric || ''}
                              onChange={(e) => setProductForm({ ...productForm, fabric: e.target.value })}
                              placeholder="Pure Silk"
                              className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                            />
                          </div>
                        </div>

                        {/* Product Primary Image & Gallery */}
                        <div className="p-4 bg-[#E6D7C3] rounded-2xl border border-[#C85A3E]/40 space-y-3">
                          <ImageUploadField
                            label="Primary Product Image (Cover Photography)"
                            value={productForm.image || ''}
                            onChange={(url) => setProductForm({ ...productForm, image: url })}
                            folder="products"
                            aspectRatioLabel="3:4 / 4:5 Portrait"
                            helpText="Upload editorial cover photo. Shown on product cards and category pages."
                          />

                          {/* Additional Gallery Images */}
                          <div className="pt-2 border-t border-[#C85A3E]/40">
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block mb-2">
                              Gallery &amp; Detail Drape Images ({productForm.additionalImages?.length || 0})
                            </label>
                            <div className="flex flex-wrap gap-2 items-center mb-2">
                              {productForm.additionalImages?.map((imgUrl, idx) => (
                                <div key={idx} className="relative w-16 h-20 rounded-xl overflow-hidden border border-[#C85A3E]/60 bg-[#F2E9DC] group">
                                  <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = (productForm.additionalImages || []).filter((_, i) => i !== idx);
                                      setProductForm({ ...productForm, additionalImages: updated });
                                    }}
                                    className="absolute top-1 right-1 p-0.5 bg-rose-900/80 hover:bg-rose-900 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Remove image"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                            <ImageUploadField
                              label="Upload New Gallery Image"
                              value=""
                              onChange={(url) => {
                                if (url) {
                                  const current = productForm.additionalImages || [];
                                  setProductForm({ ...productForm, additionalImages: [...current, url] });
                                }
                              }}
                              folder="products"
                              aspectRatioLabel="Gallery Photo"
                              helpText="Upload close-ups of zari, pallu, fabric weave, or blouse piece."
                            />
                          </div>
                        </div>

                        {/* DYNAMIC SIZES & PRODUCT VARIANTS MANAGER */}
                        <div className="p-4 bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/60 space-y-3">
                          <div className="flex items-center justify-between pb-2 border-b border-[#C85A3E]/40">
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                                Product Sizes &amp; Variants
                              </h4>
                              <p className="text-[11px] text-stone-500">
                                Configure specific size cuts, colors, individual SKUs and variant stock.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const defaultSize = productForm.category === 'sarees' ? 'Free Size (5.5m + 0.8m Blouse)' : 'M';
                                const newVariant: ProductVariant = {
                                  id: `var-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                                  size: defaultSize,
                                  colorName: productForm.colors?.[0]?.name || 'Standard Color',
                                  sku: `${productForm.sku || 'SSS'}-${defaultSize.slice(0, 3).toUpperCase()}`,
                                  price: productForm.price || 9999,
                                  originalPrice: productForm.originalPrice || 12999,
                                  stockCount: 3,
                                  inStock: true
                                };
                                const updatedVariants = [...(productForm.variants || []), newVariant];
                                const totalStock = updatedVariants.reduce((sum, v) => sum + (v.stockCount || 0), 0);
                                setProductForm({
                                  ...productForm,
                                  variants: updatedVariants,
                                  stockCount: totalStock,
                                  inStock: totalStock > 0
                                });
                              }}
                              className="px-3 py-1 bg-[#F2E9DC] hover:bg-[#F3E5D0] text-[#0D3B4E] border border-[#C85A3E]/40 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Variant</span>
                            </button>
                          </div>

                          {(!productForm.variants || productForm.variants.length === 0) ? (
                            <div className="p-3 bg-[#E6D7C3] rounded-xl text-center text-xs text-stone-500">
                              No specific variants configured yet. Standard stock applies. Click "Add Variant" to configure individual sizes (S, M, L, XL or custom saree cuts).
                            </div>
                          ) : (
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                              {productForm.variants.map((variant, vIdx) => (
                                <div key={variant.id} className="p-2.5 bg-[#E6D7C3] border border-[#C85A3E]/40 rounded-xl grid grid-cols-6 gap-2 items-center text-xs">
                                  <div className="col-span-1">
                                    <label className="text-[10px] font-bold uppercase text-stone-500 block">Size</label>
                                    <input
                                      type="text"
                                      value={variant.size}
                                      onChange={(e) => {
                                        const nextVariants = [...(productForm.variants || [])];
                                        nextVariants[vIdx].size = e.target.value;
                                        setProductForm({ ...productForm, variants: nextVariants });
                                      }}
                                      className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-md px-2 py-1 text-xs"
                                    />
                                  </div>
                                  <div className="col-span-2">
                                    <label className="text-[10px] font-bold uppercase text-stone-500 block">Variant SKU</label>
                                    <input
                                      type="text"
                                      value={variant.sku}
                                      onChange={(e) => {
                                        const nextVariants = [...(productForm.variants || [])];
                                        nextVariants[vIdx].sku = e.target.value;
                                        setProductForm({ ...productForm, variants: nextVariants });
                                      }}
                                      className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-md px-2 py-1 text-xs"
                                    />
                                  </div>
                                  <div className="col-span-1">
                                    <label className="text-[10px] font-bold uppercase text-stone-500 block">Price (₹)</label>
                                    <input
                                      type="number"
                                      value={variant.price}
                                      onChange={(e) => {
                                        const nextVariants = [...(productForm.variants || [])];
                                        nextVariants[vIdx].price = parseInt(e.target.value) || 0;
                                        setProductForm({ ...productForm, variants: nextVariants });
                                      }}
                                      className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-md px-2 py-1 text-xs"
                                    />
                                  </div>
                                  <div className="col-span-1">
                                    <label className="text-[10px] font-bold uppercase text-stone-500 block">Stock</label>
                                    <input
                                      type="number"
                                      value={variant.stockCount}
                                      onChange={(e) => {
                                        const nextVariants = [...(productForm.variants || [])];
                                        const count = parseInt(e.target.value) || 0;
                                        nextVariants[vIdx].stockCount = count;
                                        nextVariants[vIdx].inStock = count > 0;
                                        const totalStock = nextVariants.reduce((sum, v) => sum + (v.stockCount || 0), 0);
                                        setProductForm({
                                          ...productForm,
                                          variants: nextVariants,
                                          stockCount: totalStock,
                                          inStock: totalStock > 0
                                        });
                                      }}
                                      className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-md px-2 py-1 text-xs"
                                    />
                                  </div>
                                  <div className="col-span-1 text-right pt-3">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const nextVariants = (productForm.variants || []).filter((_, i) => i !== vIdx);
                                        const totalStock = nextVariants.reduce((sum, v) => sum + (v.stockCount || 0), 0);
                                        setProductForm({
                                          ...productForm,
                                          variants: nextVariants,
                                          stockCount: totalStock,
                                          inStock: totalStock > 0
                                        });
                                      }}
                                      className="p-1 text-rose-600 hover:bg-rose-50 rounded-md"
                                      title="Remove variant"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                            Description
                          </label>
                          <textarea
                            rows={3}
                            value={productForm.description || ''}
                            onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                            className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs text-stone-900"
                          />
                        </div>

                        <div className="flex justify-end gap-2.5 pt-3 border-t border-[#C85A3E]/40">
                          <button
                            type="button"
                            onClick={() => setIsCreatingProduct(false)}
                            className="px-4 py-2 bg-[#E6D7C3] hover:bg-[#DCCAB2] text-stone-700 text-xs font-semibold rounded-full"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 bg-[#5A6B44] hover:bg-[#5A6B44] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-xs cursor-pointer"
                          >
                            Save Product
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 5: INVENTORY & AUTOMATED LOW-STOCK NOTIFICATION SYSTEM */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'inventory' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Main Inventory Card */}
                <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-6">
                  {/* Header & Configurable Threshold Control */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#C85A3E]/40">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-serif font-bold text-stone-900">
                          Inventory &amp; Automated Low-Stock System
                        </h2>
                        {metrics.lowStockItems.length > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1 animate-pulse">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            <span>{metrics.lowStockItems.length} Low Stock Alert</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Configure threshold limits to automatically flag scarce creations, trigger restock badges, and fulfill patron waitlists.
                      </p>
                    </div>

                    {/* CONFIGURABLE LOW-STOCK THRESHOLD SETTING */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 bg-[#E6D7C3] p-3 rounded-2xl border border-[#C85A3E]/40">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-[#5A6B44]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-stone-800">
                          Alert Threshold:
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-xl overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setLowStockThreshold(Math.max(1, lowStockThreshold - 1))}
                            className="px-2.5 py-1 text-stone-600 hover:bg-[#E6D7C3] font-bold text-xs"
                            title="Decrease threshold"
                          >
                            -
                          </button>
                          <span className="px-3 py-1 text-xs font-bold text-stone-900 tabular-nums">
                            &le; {lowStockThreshold} pcs
                          </span>
                          <button
                            type="button"
                            onClick={() => setLowStockThreshold(Math.min(25, lowStockThreshold + 1))}
                            className="px-2.5 py-1 text-stone-600 hover:bg-[#E6D7C3] font-bold text-xs"
                            title="Increase threshold"
                          >
                            +
                          </button>
                        </div>

                        {/* Quick Preset Buttons */}
                        <div className="flex items-center gap-1">
                          {[2, 3, 5, 8].map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => {
                                setLowStockThreshold(t);
                                showToast(`Alert threshold set to <= ${t} units`, 'info');
                              }}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                                lowStockThreshold === t
                                  ? 'bg-[#5A6B44] text-white shadow-xs'
                                  : 'bg-[#F2E9DC] text-stone-700 border border-[#C85A3E]/40 hover:border-[#C85A3E]'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Filter Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                      <button
                        type="button"
                        onClick={() => setInventoryFilter('all')}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                          inventoryFilter === 'all'
                            ? 'bg-[#5A6B44] text-white shadow-xs'
                            : 'bg-[#E6D7C3] text-stone-700 hover:bg-[#DCCAB2]'
                        }`}
                      >
                        All Creations ({products.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setInventoryFilter('low')}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 cursor-pointer ${
                          inventoryFilter === 'low'
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Low Stock (&le;{lowStockThreshold}) ({metrics.lowStockItems.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setInventoryFilter('out')}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 cursor-pointer ${
                          inventoryFilter === 'out'
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'bg-rose-50 text-rose-900 border border-rose-200 hover:bg-rose-100'
                        }`}
                      >
                        <span>🚨 Sold Out ({metrics.outOfStockItems.length})</span>
                      </button>
                    </div>

                    <span className="text-[11px] text-stone-500">
                      Showing {
                        (inventoryFilter === 'all'
                          ? products
                          : inventoryFilter === 'low'
                          ? metrics.lowStockItems
                          : metrics.outOfStockItems
                        ).length
                      } items
                    </span>
                  </div>

                  {/* Product Inventory Table / Rows */}
                  <div className="divide-y divide-[#C85A3E]/25">
                    {(inventoryFilter === 'all'
                      ? products
                      : inventoryFilter === 'low'
                      ? metrics.lowStockItems
                      : metrics.outOfStockItems
                    ).map((p) => {
                      const isOutOfStock = p.stockCount === 0 || !p.inStock;
                      const isLowStock = p.stockCount <= lowStockThreshold && !isOutOfStock;

                      return (
                        <div
                          key={p.id}
                          className={`py-3.5 px-3 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                            isOutOfStock
                              ? 'bg-rose-50/50 border-l-4 border-l-rose-600'
                              : isLowStock
                              ? 'bg-amber-50/40 border-l-4 border-l-amber-500'
                              : 'hover:bg-[#E6D7C3]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={optimizedImageUrl(p.image || '', 320)}
                              alt={p.title}
                              className="w-12 h-14 rounded-lg object-cover border border-[#C85A3E]/40 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-stone-900 truncate">
                                  {p.title}
                                </span>
                                {isOutOfStock ? (
                                  <span className="px-2 py-0.2 rounded-full text-[10px] font-bold uppercase bg-rose-100 text-rose-800 shrink-0 border border-rose-200">
                                    🚨 Out of Stock
                                  </span>
                                ) : isLowStock ? (
                                  <span className="px-2 py-0.2 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800 shrink-0 border border-amber-200 flex items-center gap-1">
                                    <AlertTriangle className="w-2.5 h-2.5" />
                                    <span>Low Stock Warning</span>
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.2 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 shrink-0">
                                    Normal
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-stone-500 block mt-0.5">
                                SKU: {p.sku} · Category: {p.categoryLabel} · ₹{p.price.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>

                          {/* Quick Adjust & Stepper Controls */}
                          <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                            {/* Stepper */}
                            <div className="flex items-center gap-1.5 bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-lg p-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const newStock = Math.max(0, p.stockCount - 1);
                                  updateProduct({ ...p, stockCount: newStock, inStock: newStock > 0 });
                                }}
                                className="w-7 h-7 rounded flex items-center justify-center text-xs font-bold hover:bg-[#E6D7C3] cursor-pointer"
                                title="Subtract 1 unit"
                              >
                                -
                              </button>
                              <span className="w-10 text-center font-bold text-xs text-stone-900 tabular-nums">
                                {p.stockCount}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newStock = p.stockCount + 1;
                                  updateProduct({ ...p, stockCount: newStock, inStock: true });
                                }}
                                className="w-7 h-7 rounded flex items-center justify-center text-xs font-bold hover:bg-[#E6D7C3] cursor-pointer"
                                title="Add 1 unit"
                              >
                                +
                              </button>
                            </div>

                            {/* 1-Click Restock Presets */}
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  const newStock = p.stockCount + 5;
                                  updateProduct({ ...p, stockCount: newStock, inStock: true });
                                  addAuditLog('Inventory Restocked', 'Inventory', `Added +5 units to ${p.title} (New stock: ${newStock})`);
                                  showToast(`Restocked +5 units for ${p.title}`, 'success');
                                }}
                                className="px-2.5 py-1.5 bg-[#5A6B44] hover:bg-[#5A6B44] text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                                title="Quick Restock +5 units"
                              >
                                +5
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const newStock = p.stockCount + 10;
                                  updateProduct({ ...p, stockCount: newStock, inStock: true });
                                  addAuditLog('Inventory Restocked', 'Inventory', `Added +10 units to ${p.title} (New stock: ${newStock})`);
                                  showToast(`Restocked +10 units for ${p.title}`, 'success');
                                }}
                                className="px-2.5 py-1.5 bg-[#E6D7C3] hover:bg-[#DCCAB2] text-stone-800 border border-[#C85A3E]/60 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                                title="Quick Restock +10 units"
                              >
                                +10
                              </button>
                              {p.stockCount > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateProduct({ ...p, stockCount: 0, inStock: false });
                                    addAuditLog('Inventory Depleted', 'Inventory', `Set ${p.title} stock to 0 (Simulating Out of Stock)`);
                                    showToast(`${p.title} set to Out of Stock`, 'info');
                                  }}
                                  className="px-2 py-1.5 text-stone-400 hover:text-rose-600 text-[10px] font-semibold"
                                  title="Mark Out of Stock (0 units)"
                                >
                                  Zero
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* PATRON BACK-IN-STOCK WAITLIST (FIRESTORE SYNCED) */}
                <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#C85A3E]/40">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-serif font-bold text-stone-900">
                          Patron Back-in-Stock Alert Requests
                        </h3>
                        <span className="px-2 py-0.2 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Firestore <code className="font-mono">back_in_stock_requests</code>
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Requests collected from the "Email Me When Available" form on out-of-stock creations.
                      </p>
                    </div>

                    <span className="text-xs font-semibold text-stone-700">
                      {backInStockRequests.length} Total Registered {backInStockRequests.length === 1 ? 'Request' : 'Requests'}
                    </span>
                  </div>

                  {backInStockRequests.length === 0 ? (
                    <div className="text-center py-8 bg-[#E6D7C3] rounded-xl border border-[#C85A3E]/40 text-xs text-stone-500">
                      No patrons currently waiting for back-in-stock items. Requests submitted from out-of-stock product pages will appear here.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#C85A3E]/40 text-stone-500 uppercase tracking-wider text-[10px]">
                            <th className="py-2.5 px-3">Patron Email &amp; Contact</th>
                            <th className="py-2.5 px-3">Requested Creation</th>
                            <th className="py-2.5 px-3">Size Requested</th>
                            <th className="py-2.5 px-3">Requested On</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#C85A3E]/25">
                          {backInStockRequests.map((req) => (
                            <tr key={req.id} className="hover:bg-[#E6D7C3]">
                              <td className="py-3 px-3">
                                <span className="font-bold text-stone-900 block font-mono text-xs">
                                  {req.customerEmail}
                                </span>
                                {req.customerPhone && (
                                  <span className="text-[10px] text-stone-500 flex items-center gap-1 mt-0.5">
                                    <Phone className="w-2.5 h-2.5 text-stone-400" />
                                    <span>{req.customerPhone}</span>
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3">
                                <div className="flex items-center gap-2">
                                  <img
                                    src={req.productImage}
                                    alt={req.productTitle}
                                    className="w-8 h-10 rounded object-cover border border-[#C85A3E]/40 shrink-0"
                                  />
                                  <div className="max-w-xs">
                                    <span className="font-medium text-stone-900 block truncate">
                                      {req.productTitle}
                                    </span>
                                    <span className="text-[10px] text-stone-400 font-mono">
                                      SKU: {req.productSku}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-3 font-medium text-stone-700">
                                {req.requestedSize || 'Standard / Any'}
                              </td>
                              <td className="py-3 px-3 text-stone-500 text-[11px]">
                                {req.requestedAt}
                              </td>
                              <td className="py-3 px-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    req.notified
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {req.notified ? 'Notified' : 'Waiting for Restock'}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-right">
                                {!req.notified ? (
                                  <button
                                    type="button"
                                    onClick={() => markBackInStockNotified(req.id)}
                                    className="px-3 py-1 bg-[#5A6B44] hover:bg-[#48573A] text-white text-[10px] font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer shadow-2xs"
                                  >
                                    Send Restock Alert
                                  </button>
                                ) : (
                                  <span className="text-[11px] text-emerald-700 font-semibold flex items-center justify-end gap-1">
                                    <CheckCircle className="w-3.5 h-3.5" />
                                    <span>Dispatched</span>
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 6: ORDERS & FULFILMENT */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'orders' && (
              <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-6 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-4 border-b border-[#C85A3E]/40">
                  <div>
                    <h2 className="text-lg font-serif font-bold text-stone-900">
                      Orders &amp; Courier Fulfilment
                    </h2>
                    <p className="text-xs text-stone-500">
                      Update order tracking numbers, verify payment status, and dispatch shipments.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {orders.map((o) => (
                    <div
                      key={o.id}
                      className="border border-[#C85A3E]/40 rounded-2xl p-4 sm:p-5 bg-[#E6D7C3] space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#C85A3E]/40">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-stone-900">{o.id}</span>
                            <span className="text-[10px] text-stone-500">{o.date}</span>
                            {o.whatsappAlert?.status === 'sent' && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 flex items-center gap-1" title={`WhatsApp Alert sent to ${o.whatsappAlert.recipient}`}>
                                <CheckCircle className="w-3 h-3" />
                                <span>WhatsApp Notified</span>
                              </span>
                            )}
                            {o.whatsappAlert?.status === 'failed' && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 flex items-center gap-1" title={o.whatsappAlert.error || 'Alert dispatch failed'}>
                                <AlertTriangle className="w-3 h-3" />
                                <span>WhatsApp Alert Failed</span>
                              </span>
                            )}
                            {(!o.whatsappAlert || o.whatsappAlert.status === 'queued') && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 flex items-center gap-1" title="Alert queued for WhatsApp dispatch">
                                <span>WhatsApp Queued</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-stone-600 mt-0.5">
                            Customer: <strong>{o.shippingAddress.fullName}</strong> ({o.shippingAddress.phone}) ·{' '}
                            {o.shippingAddress.city}, {o.shippingAddress.state}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUnifiedOrder(o)}
                            className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-[#0D3B4E] border border-purple-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                            title="Open order payment & shipping details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </button>
                          <span className="font-calibri font-bold text-base text-stone-900">
                            ₹{o.total.toLocaleString('en-IN')}
                          </span>
                          <select
                            value={o.orderStatus}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value as any)}
                            className="bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-lg text-xs font-semibold py-1 px-2.5 text-stone-800"
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-2">
                        {o.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs text-stone-700">
                            <span>
                              {item.product.title} ({item.selectedColor}, {item.selectedSize}) × {item.quantity}
                            </span>
                            <span className="font-semibold text-stone-900">
                              ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Tracking number update */}
                      <div className="pt-2 flex items-center gap-2 text-xs">
                        <Truck className="w-3.5 h-3.5 text-stone-500" />
                        <span className="text-stone-500">Tracking:</span>
                        <input
                          type="text"
                          defaultValue={o.trackingNumber || ''}
                          placeholder="Assign Courier Tracking AWB..."
                          onBlur={(e) => {
                            if (e.target.value !== o.trackingNumber) {
                              updateOrderStatus(o.id, o.orderStatus, e.target.value);
                            }
                          }}
                          className="bg-[#F2E9DC] border border-[#C85A3E]/60 rounded px-2 py-0.5 text-xs text-stone-800"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 7: CUSTOMERS */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'customers' && (
              <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-4 animate-in fade-in duration-200">
                <h2 className="text-lg font-serif font-bold text-stone-900 pb-3 border-b border-[#C85A3E]/40">
                  Customers Directory
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#C85A3E]/40 text-stone-500 uppercase tracking-wider text-[10px]">
                        <th className="py-2.5 px-3">Name</th>
                        <th className="py-2.5 px-3">Contact</th>
                        <th className="py-2.5 px-3">City</th>
                        <th className="py-2.5 px-3">Total Orders</th>
                        <th className="py-2.5 px-3 text-right">Lifetime Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C85A3E]/25">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-[#E6D7C3]">
                          <td className="py-3 px-3 font-semibold text-stone-900">{c.name}</td>
                          <td className="py-3 px-3 text-stone-600">
                            <div>{c.email}</div>
                            <div className="text-[10px] text-stone-500">{c.phone}</div>
                          </td>
                          <td className="py-3 px-3 text-stone-700">{c.city}</td>
                          <td className="py-3 px-3 font-medium">{c.ordersCount}</td>
                          <td className="py-3 px-3 text-right font-bold text-stone-900">
                            ₹{c.totalSpent.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 8: CONTACT ENQUIRIES */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'enquiries' && (
              <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-4 animate-in fade-in duration-200">
                <h2 className="text-lg font-serif font-bold text-stone-900 pb-3 border-b border-[#C85A3E]/40">
                  Customer Enquiries &amp; Bridal Styling Desk
                </h2>

                <div className="space-y-3">
                  {enquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="border border-[#C85A3E]/40 rounded-xl p-4 bg-[#E6D7C3] space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-stone-900">{enq.name}</span>
                          <span className="text-[10px] text-stone-500">· {enq.date}</span>
                        </div>
                        <select
                          value={enq.status}
                          onChange={(e) => updateEnquiryStatus(enq.id, e.target.value as any)}
                          className="text-xs bg-[#F2E9DC] border border-[#C85A3E]/60 rounded px-2 py-0.5 font-medium"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                      <p className="text-xs text-stone-800 italic">"{enq.message}"</p>
                      <div className="flex items-center gap-4 text-[11px] text-stone-600 pt-1">
                        <span>Phone: <a href={`tel:${enq.phone}`} className="font-semibold underline">{enq.phone}</a></span>
                        {enq.email && <span>Email: {enq.email}</span>}
                        <span className="capitalize px-1.5 py-0.5 rounded bg-[#DCCAB2] text-stone-700 text-[10px] font-bold">
                          {enq.type.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 9: REVIEWS */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'reviews' && (
              <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-4 animate-in fade-in duration-200">
                <h2 className="text-lg font-serif font-bold text-stone-900 pb-3 border-b border-[#C85A3E]/40">
                  Customer Reviews Moderation
                </h2>

                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-xl border border-[#C85A3E]/40 bg-[#E6D7C3] flex justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-stone-900">{rev.author}</span>
                          <span className="text-[10px] text-stone-500">({rev.city}) · {rev.date}</span>
                          <span className="text-amber-500 font-bold text-xs">★ {rev.rating}/5</span>
                        </div>
                        <p className="text-xs text-stone-800">"{rev.comment}"</p>
                        <span className="text-[10px] text-stone-500 block">Product: {rev.productTitle}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteReview(rev.id)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg self-start cursor-pointer"
                        title="Delete Review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}



            {/* ---------------------------------------------------------------- */}
            {/* SECTION 11: STORE SETTINGS */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'settings' && (
              <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-6 animate-in fade-in duration-200">
                <h2 className="text-lg font-serif font-bold text-stone-900 pb-3 border-b border-[#C85A3E]/40">
                  Store &amp; Brand Settings
                </h2>

                <form onSubmit={handleSaveSettings} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                        Brand Name
                      </label>
                      <input
                        type="text"
                        value={settingsForm.brandName}
                        onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                        className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="text"
                        value={settingsForm.phone}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                        Support Email
                      </label>
                      <input
                        type="email"
                        value={settingsForm.email}
                        onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                        className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                        Free Shipping Threshold (₹)
                      </label>
                      <input
                        type="number"
                        value={settingsForm.freeShippingThreshold}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, freeShippingThreshold: parseInt(e.target.value) || 0 })
                        }
                        className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                      Physical Boutique Address
                    </label>
                    <input
                      type="text"
                      value={settingsForm.address}
                      onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                      className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                      Announcement Bar Notice
                    </label>
                    <input
                      type="text"
                      value={settingsForm.announcementBarText}
                      onChange={(e) => setSettingsForm({ ...settingsForm, announcementBarText: e.target.value })}
                      className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="flex justify-end pt-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#5A6B44] hover:bg-[#5A6B44] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-xs cursor-pointer"
                    >
                      Save Store Settings
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 7: PHONEPE LIVE PAYMENT CONTROL CENTRE */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'bulk' && (
              <BulkUploadsCentre showToast={showToast} onCatalogChanged={reloadCatalog} />
            )}

            {activeSection === 'payments' && (
              <PhonePeControlCentre
                orders={orders}
                replaceOrder={replaceOrder}
                onUpdateOrder={(updatedOrder) => {
                  updateOrderStatus(updatedOrder.id, updatedOrder.orderStatus);
                }}
                onOpenOrderDetail={(order) => setSelectedUnifiedOrder(order)}
                showToast={showToast}
              />
            )}

            {/* ---------------------------------------------------------------- */}
            {/* SECTION 8: SHIPROCKET COURIER FULFILMENT CENTRE */}
            {/* ---------------------------------------------------------------- */}
            {activeSection === 'shipping' && (
              <ShippingCentre
                orders={orders}
                replaceOrder={replaceOrder}
                onOpenOrderDetail={(order) => setSelectedUnifiedOrder(order)}
                showToast={showToast}
              />
            )}
          </main>
        </div>
      </div>

      {/* Admin Login Modal (Forces authentication before granting access) */}
      <AdminLoginModal
        isOpen={showLoginModal || (!isAuthChecking && !isAuthorized)}
        onClose={() => {
          setShowLoginModal(false);
          setIsAdminView(false);
          navigate('/');
        }}
        onSuccess={() => {
          setIsAuthorized(true);
          setShowLoginModal(false);
          showToast('Welcome to Sree Sathya Sai Silks Admin Portal', 'success');
        }}
      />

      {/* Unified Order Detail Modal (Order -> PhonePe -> Shiprocket -> Delivery) */}
      <UnifiedOrderDetailModal
        order={selectedUnifiedOrder}
        onClose={() => setSelectedUnifiedOrder(null)}
        onUpdateStatus={(orderId, status, tracking) => {
          updateOrderStatus(orderId, status, tracking);
        }}
      />
      {showAddProducts && (
        <AddProductsPanel
          categories={categories.filter((c) => c.isActive !== false).map((c) => ({ id: c.id, name: c.name }))}
          onClose={() => setShowAddProducts(false)}
          onSaved={reloadCatalog}
          showToast={showToast}
        />
      )}
    </div>
  );
};
