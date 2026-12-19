import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useSEO } from '../hooks/useSEO';
import { ProductCard } from '../components/ProductCard';
import { CustomerReviews } from '../components/CustomerReviews';
import { BackInStockForm } from '../components/BackInStockForm';
import { RelatedProducts } from '../components/RelatedProducts';
import { BoutiqueImage } from '../components/shared/BoutiqueImage';
import {
  Heart,
  ShoppingBag,
  Star,
  Check,
  Truck,
  ShieldCheck,
  RotateCcw,
  MessageCircle,
  Share2,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  Scissors,
  MapPin,
  CheckCircle2,
  ZoomIn,
  X,
  ChevronLeft
} from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    products,
    reviews,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setIsCartOpen,
    setIsCheckoutOpen,
    showToast
  } = useCart();

  // Find product by slug or id
  const product = products.find((p) => p.slug === slug || p.id === slug);

  useSEO({
    title: product
      ? `${product.title} | Sree Sathya Sai Silks Tirupati`
      : 'Creation Details | Sree Sathya Sai Silks',
    description: product
      ? `${product.description} Handcrafted in ${product.fabric}. ₹${product.price.toLocaleString('en-IN')}. Available at Sree Sathya Sai Silks, Tirupati.`
      : 'Explore handcrafted Indian ethnic creations at Sree Sathya Sai Silks.'
  });

  const [activeImage, setActiveImage] = useState<string>(() => product?.image || '');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'fabric' | 'shipping'>('details');
  const [pincode, setPincode] = useState('');
  const [deliveryEstimate, setDeliveryEstimate] = useState<string | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isLightboxOpen) {
        setIsLightboxOpen(false);
      }
    };
    if (isLightboxOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLightboxOpen]);

  useEffect(() => {
    if (product) {
      setActiveImage(product.image);
      setSelectedSize(product.sizes[0] || 'Standard');
      setSelectedColor(product.colors[0]?.name || 'Standard');
      setQuantity(1);
      setDeliveryEstimate(null);
      setIsLightboxOpen(false);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 bg-[#FAF9F5]">
        <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">
          Creation Not Found
        </h2>
        <p className="text-xs text-stone-500 mb-6 max-w-md">
          The requested saree or ensemble might have been archived or is temporarily out of stock at our Tirupati boutique.
        </p>
        <Link
          to="/shop"
          className="px-8 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-stone-800 transition-colors"
        >
          Browse All Collections
        </Link>
      </div>
    );
  }

  const isSaved = isInWishlist(product.id);
  // Multi-attribute variant resolution: evaluate size AND colorName
  const activeVariant =
    product.variants?.find(
      (v) =>
        v.size.toLowerCase() === selectedSize.toLowerCase() &&
        (!v.colorName || !selectedColor || v.colorName.toLowerCase() === selectedColor.toLowerCase())
    ) ||
    product.variants?.find((v) => v.size.toLowerCase() === selectedSize.toLowerCase()) ||
    product.variants?.[0];

  const effectivePrice = activeVariant ? activeVariant.price : product.price;
  const effectiveStock = activeVariant ? activeVariant.stockCount : product.stockCount;
  const isOutOfStock = activeVariant
    ? (activeVariant.stockCount <= 0 || !activeVariant.inStock)
    : (!product.inStock || product.stockCount <= 0);

  const allImages = [
    ...(activeVariant?.image && activeVariant.image !== product.image ? [activeVariant.image] : []),
    product.image,
    ...(product.additionalImages || [])
  ];

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const productWithVariantPrice = {
      ...product,
      price: effectivePrice,
      sku: activeVariant ? activeVariant.sku : product.sku
    };
    addToCart(productWithVariantPrice, selectedSize, selectedColor, quantity, activeVariant?.id);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    const productWithVariantPrice = {
      ...product,
      price: effectivePrice,
      sku: activeVariant ? activeVariant.sku : product.sku
    };
    addToCart(productWithVariantPrice, selectedSize, selectedColor, quantity, activeVariant?.id);
    setIsCheckoutOpen(true);
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode || pincode.trim().length !== 6) {
      showToast('Please enter a valid 6-digit Indian postal pincode.', 'error');
      return;
    }
    if (pincode.startsWith('522')) {
      setDeliveryEstimate('Same-Day / Next-Day Delivery available in Tirupati area.');
    } else if (pincode.startsWith('500') || pincode.startsWith('520') || pincode.startsWith('530')) {
      setDeliveryEstimate('Fast Delivery within 2 business days.');
    } else {
      setDeliveryEstimate('Standard Delivery within 3 to 5 business days.');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: product.title,
          text: `Check out this handcrafted creation at Sree Sathya Sai Silks: ${product.title}`,
          url: window.location.href
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('Product link copied to clipboard!', 'info');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] py-6 sm:py-12 pb-28 sm:pb-16 animate-in fade-in duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs text-stone-500 flex-wrap">
          <Link to="/" className="hover:text-stone-900 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link to="/shop" className="hover:text-stone-900 transition-colors">
            Shop
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link
            to={`/shop?category=${product.category}`}
            className="hover:text-stone-900 transition-colors capitalize"
          >
            {product.categoryLabel}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-stone-900 font-semibold truncate max-w-[180px] sm:max-w-sm">
            {product.title}
          </span>
        </nav>

        {/* Top Product Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: RESPONSIVE GALLERY */}
          <div className="lg:col-span-6 xl:col-span-6 space-y-3 sm:space-y-4">
            {/* Main Image in controlled container (max 540px on desktop) */}
            <div
              className="relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[3/4] max-h-[540px] w-full bg-stone-100 border border-stone-200/90 shadow-sm cursor-zoom-in group"
              onClick={() => setIsLightboxOpen(true)}
              role="button"
              tabIndex={0}
              aria-label="Click to enlarge garment image"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setIsLightboxOpen(true);
                }
              }}
            >
              <BoutiqueImage
                src={activeImage || product.image}
                alt={product.title}
                fallbackTitle={product.title}
                fallbackCategory={product.categoryLabel || product.category}
                fallbackSku={product.sku}
                variant="pdp-hero"
                aspectRatio="3/4"
                loading="eager"
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-102"
              />

              {/* Zoom pill indicator */}
              <div className="absolute bottom-3 left-3 bg-stone-900/80 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Tap to Enlarge</span>
              </div>

              {/* Status Badges */}
              {isOutOfStock ? (
                <span className="absolute top-3 left-3 bg-stone-950 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  Sold Out
                </span>
              ) : product.discountPercent && product.discountPercent > 0 ? (
                <span className="absolute top-3 left-3 bg-[#8B1E2D] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  {product.discountPercent}% OFF
                </span>
              ) : null}

              {/* Wishlist Button on image (stops propagation so click doesn't open lightbox) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(product.id);
                }}
                aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center transition-all shadow-md cursor-pointer ${
                  isSaved
                    ? 'bg-rose-50 text-[#8B1E2D] scale-105'
                    : 'bg-white/95 text-stone-700 hover:text-stone-950 active:scale-95'
                }`}
              >
                <Heart className={`w-5 h-5 ${isSaved ? 'fill-current text-[#8B1E2D]' : ''}`} />
              </button>
            </div>

            {/* Thumbnail Navigation Row */}
            {allImages.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-none pb-1">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                      activeImage === img
                        ? 'border-stone-900 ring-2 ring-stone-900/10'
                        : 'border-stone-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <BoutiqueImage
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      fallbackTitle={`${idx + 1}`}
                      fallbackCategory={product.categoryLabel}
                      variant="thumbnail"
                      aspectRatio="auto"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: DETAILS & ACTIONS */}
          <div className="lg:col-span-6 xl:col-span-6 space-y-6">
            <div className="space-y-2 border-b border-stone-200 pb-5">
              <div className="flex items-center justify-between text-xs text-stone-500 uppercase tracking-widest">
                <span className="text-[#8B6B3D] font-bold">{product.subCategory || product.categoryLabel}</span>
                <span>SKU: {product.sku}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 leading-snug">
                {product.title}
              </h1>

              {/* Rating Summary (Calculated from actual recorded reviews) */}
              {(() => {
                const productReviews = reviews.filter(
                  (r) => r.productId === product.id || r.productTitle.toLowerCase() === product.title.toLowerCase()
                );
                if (productReviews.length === 0) {
                  return (
                    <div className="flex items-center gap-2 pt-1 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1 text-[#8B6B3D] font-medium">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Fresh Boutique Addition</span>
                      </span>
                    </div>
                  );
                }
                const avg = +(productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1);
                return (
                  <div className="flex items-center gap-2 pt-1">
                    <div className="flex items-center text-[#C49746]">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < Math.floor(avg) ? 'fill-current text-[#C49746]' : 'text-stone-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-stone-800 tabular-nums">{avg}</span>
                    <span className="text-xs text-stone-400">({productReviews.length} {productReviews.length === 1 ? 'review' : 'reviews'})</span>
                  </div>
                );
              })()}

              {/* Price Row */}
              <div className="pt-3 flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-stone-950 font-numeric">
                  ₹{effectivePrice.toLocaleString('en-IN')}
                </span>
                {product.originalPrice > effectivePrice && (
                  <span className="text-base text-stone-400 line-through font-numeric">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
                {product.originalPrice > effectivePrice && (
                  <span className="text-xs font-bold text-[#8B1E2D] font-numeric">
                    Save ₹{(product.originalPrice - effectivePrice).toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              {effectiveStock > 0 && effectiveStock <= 5 && (
                <p className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md inline-block">
                  Only {effectiveStock} left in stock for size {selectedSize} — order soon!
                </p>
              )}
              <p className="text-[11px] text-stone-500">
                Inclusive of all taxes · Free insured express shipping across India
              </p>
            </div>

            {/* Color Swatch Selector */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-900">Color Variant:</span>
                  <span className="text-stone-600">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {product.colors.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      className={`min-h-[44px] flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs transition-all cursor-pointer ${
                        selectedColor === color.name
                          ? 'border-[#8B1E2D] bg-[#FAF2E6] font-semibold text-stone-900 ring-2 ring-[#8B1E2D]/15'
                          : 'border-stone-300 hover:border-stone-400 text-stone-700 bg-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-900">Size / Cut:</span>
                <span className="text-stone-500">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-h-[44px] px-4 py-2.5 text-xs rounded-full border transition-all cursor-pointer ${
                      selectedSize === size
                        ? 'border-stone-900 bg-stone-900 text-white font-semibold shadow-xs'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-stone-900">Quantity:</span>
              <div className="flex items-center border border-stone-300 rounded-full bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  aria-label="Decrease quantity"
                  className="w-8 h-8 flex items-center justify-center text-stone-600 hover:text-stone-950 font-bold active:scale-90 cursor-pointer"
                >
                  -
                </button>
                <span className="w-8 text-center text-xs font-semibold text-stone-900 tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  aria-label="Increase quantity"
                  className="w-8 h-8 flex items-center justify-center text-stone-600 hover:text-stone-950 font-bold active:scale-90 cursor-pointer"
                >
                  +
                </button>
              </div>
              <span className="text-xs text-stone-500">
                {product.inStock ? 'Available at Tirupati boutique' : 'Limited pieces remaining'}
              </span>
            </div>

            {/* Primary Action Buttons (Desktop & Tablet) */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`flex-1 min-h-[48px] py-3.5 text-xs font-bold uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer ${
                    isOutOfStock
                      ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                      : 'bg-stone-900 hover:bg-[#8B1E2D] active:scale-98 text-white'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? 'Sold Out' : 'Add to Bag'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className={`flex-1 min-h-[48px] py-3.5 text-xs font-bold uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer ${
                    isOutOfStock
                      ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      : 'bg-[#8B1E2D] hover:bg-[#721824] active:scale-98 text-white'
                  }`}
                >
                  <span>Buy Now</span>
                </button>

                {/* Share Button */}
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="w-12 h-12 rounded-full border border-stone-300 bg-white text-stone-700 hover:bg-stone-50 flex items-center justify-center transition-all cursor-pointer shrink-0"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {/* Direct WhatsApp Stylist Enquiry */}
              <a
                href={`https://wa.me/917780668564?text=${encodeURIComponent(
                  `Namaste Sree Sathya Sai Silks! I am interested in "${product.title}" (SKU: ${product.sku}, Price: ₹${product.price}). Can you share a live video preview or custom blouse options?`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] py-3 bg-[#FAF7F2] hover:bg-[#F3EFE6] border border-stone-300 text-stone-900 text-xs font-semibold uppercase tracking-wider rounded-full flex items-center justify-center gap-2 transition-all shadow-2xs"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366] fill-current" />
                <span>Enquire on WhatsApp (Live Video Drape)</span>
              </a>

              {/* Out of Stock Priority Waitlist Notification Form */}
              {isOutOfStock && (
                <div className="pt-2 animate-in fade-in duration-300">
                  <BackInStockForm product={product} selectedSize={selectedSize} />
                </div>
              )}
            </div>

            {/* Pincode & Delivery Checker */}
            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
                <Truck className="w-4 h-4 text-[#8B6B3D]" />
                <span>Check Delivery by Pincode:</span>
              </div>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 517501"
                  className="flex-1 bg-[#FAF9F5] border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-stone-900"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider rounded-xl hover:bg-stone-800 cursor-pointer"
                >
                  Check
                </button>
              </form>
              {deliveryEstimate && (
                <div className="flex items-center gap-2 text-xs text-emerald-800 pt-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{deliveryEstimate}</span>
                </div>
              )}
            </div>

            {/* Information Tabs */}
            <div className="border-t border-stone-200 pt-4 space-y-4">
              <div className="flex items-center gap-4 border-b border-stone-200 pb-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className={`pb-2 transition-colors cursor-pointer ${
                    activeTab === 'details' ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-400 hover:text-stone-800'
                  }`}
                >
                  Description
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('fabric')}
                  className={`pb-2 transition-colors cursor-pointer ${
                    activeTab === 'fabric' ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-400 hover:text-stone-800'
                  }`}
                >
                  Fabric &amp; Care
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('shipping')}
                  className={`pb-2 transition-colors cursor-pointer ${
                    activeTab === 'shipping' ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-400 hover:text-stone-800'
                  }`}
                >
                  Shipping &amp; Returns
                </button>
              </div>

              {activeTab === 'details' && (
                <div className="text-xs text-stone-600 leading-relaxed space-y-2 font-light">
                  <p>{product.description}</p>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] font-normal">
                    <div><strong>Occasion:</strong> {product.occasion}</div>
                    <div><strong>Zari / Work:</strong> {product.workType}</div>
                    <div><strong>Weave Type:</strong> {product.weave}</div>
                    <div><strong>Blouse Piece:</strong> {product.blousePieceIncluded ? 'Included' : 'Not Included'}</div>
                  </div>
                </div>
              )}

              {activeTab === 'fabric' && (
                <div className="text-xs text-stone-600 leading-relaxed space-y-2 font-light">
                  <p><strong>Primary Fabric:</strong> {product.fabric}</p>
                  <p><strong>Wash Care:</strong> {product.washCare}. Store wrapped in pure cotton muslin.</p>
                  <p><strong>Authenticity:</strong> Handpicked directly from Andhra and South Indian master weavers.</p>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="text-xs text-stone-600 leading-relaxed space-y-2 font-light">
                  <p>
                    <strong>Dispatched From:</strong> Sree Sathya Sai Silks, Gandhi Road, Varadaraja Nagar, Tirupati.
                  </p>
                  <p>
                    <strong>Delivery Timeline:</strong> Domestic shipping within 3–5 business days. International delivery available via DHL Express.
                  </p>
                  <p>
                    <strong>Returns &amp; Exchanges:</strong> 7-day hassle-free exchange on unused creations in original packaging.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Related Products / You May Also Admire (Scored Recommendation Engine) */}
        <RelatedProducts currentProduct={product} allProducts={products} maxItems={4} />

        {/* 4. New Arrivals from Sree Sathya Sai Silks Vault */}
        {(() => {
          const newVaultItems = products
            .filter((p) => p.id !== product.id && (p.badge === 'New' || p.collection === 'new-arrival'))
            .slice(0, 4);

          if (newVaultItems.length === 0) return null;

          return (
            <section aria-labelledby="new-arrivals-heading" className="pt-10 sm:pt-14 border-t border-stone-200/90">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 pb-3 border-b border-stone-100 gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-widest text-[#8B6B3D] font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Fresh Weaves From The Looms</span>
                  </div>
                  <h2 id="new-arrivals-heading" className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-stone-900 mt-1">
                    New Arrivals
                  </h2>
                </div>

                <Link
                  to="/shop?collection=new-arrival"
                  className="text-xs font-semibold uppercase tracking-wider text-stone-800 hover:text-[#8B1E2D] flex items-center gap-1.5 transition-colors cursor-pointer py-1"
                >
                  <span>Explore All New Arrivals</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                {newVaultItems.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </section>
          );
        })()}

        {/* 5. Customer Reviews & Ratings — Located strictly after product discovery sections */}
        <CustomerReviews product={product} />
      </div>

      {/* MOBILE STICKY BOTTOM PURCHASE BAR (< 15% Viewport Cap, Safe Area Compliant) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200/90 px-3 py-2 flex items-center justify-between gap-2 shadow-lg pb-safe">
        <div className="min-w-0 flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg overflow-hidden border border-stone-200 shrink-0">
            <BoutiqueImage
              src={product.image}
              alt=""
              fallbackTitle={product.title}
              fallbackCategory={product.categoryLabel}
              variant="thumbnail"
              aspectRatio="auto"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-stone-900 truncate">{product.title}</p>
            <p className="text-xs font-bold text-[#8B1E2D] font-numeric">
              ₹{product.price.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`min-h-[44px] px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all flex items-center gap-1 ${
              isOutOfStock
                ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                : 'bg-stone-900 text-white active:scale-95'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isOutOfStock ? 'Sold' : 'Add'}</span>
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isOutOfStock}
            className={`min-h-[44px] px-4 py-2 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all ${
              isOutOfStock
                ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                : 'bg-[#8B1E2D] text-white active:scale-95'
            }`}
          >
            Buy Now
          </button>
        </div>
      </div>

      {/* LIGHTBOX / ENLARGED IMAGE VIEWER MODAL (80-85% Viewport Constrained) */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged Garment Inspection Viewer"
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
        >
          {/* Top Bar with Product Title, Image Counter, and Close Button */}
          <div
            className="w-full max-w-5xl flex items-center justify-between pb-3 text-white px-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-stone-100 truncate max-w-md">
                {product.title}
              </h3>
              <p className="text-[11px] text-stone-400 font-mono">
                Pure Handloom Inspection View · {allImages.indexOf(activeImage) + 1} of {allImages.length}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close enlarged viewer (Esc)"
              className="p-2 rounded-full bg-white/10 hover:bg-white/25 text-white transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            >
              <X className="w-5 h-5" />
              <span className="hidden sm:inline">Close (Esc)</span>
            </button>
          </div>

          {/* Main Constrained Image Box: Desktop max 65vw/65vh, Tablet max 75vw/65vh, Mobile max 88vw/60vh */}
          <div
            className="relative flex items-center justify-center max-w-[88vw] max-h-[60vh] sm:max-w-[75vw] sm:max-h-[65vh] lg:max-w-[65vw] lg:max-h-[65vh] overflow-hidden rounded-2xl bg-stone-950 border border-stone-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <BoutiqueImage
              src={activeImage || product.image}
              alt={product.title}
              fallbackTitle={product.title}
              fallbackCategory={product.categoryLabel || product.category}
              fallbackSku={product.sku}
              variant="lightbox"
              aspectRatio="auto"
              className="max-w-[88vw] max-h-[60vh] sm:max-w-[75vw] sm:max-h-[65vh] lg:max-w-[65vw] lg:max-h-[65vh] w-auto h-auto object-contain select-none block"
            />

            {/* Previous Image Chevron (if multiple images) */}
            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const currentIndex = allImages.indexOf(activeImage);
                    const prevIndex = (currentIndex - 1 + allImages.length) % allImages.length;
                    setActiveImage(allImages[prevIndex]);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const currentIndex = allImages.indexOf(activeImage);
                    const nextIndex = (currentIndex + 1) % allImages.length;
                    setActiveImage(allImages[nextIndex]);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Thumbnail Strip inside Lightbox */}
          {allImages.length > 1 && (
            <div
              className="flex items-center gap-2 pt-3 max-w-xl overflow-x-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-12 h-16 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    activeImage === img
                      ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/30 scale-105'
                      : 'border-stone-700 opacity-60 hover:opacity-100'
                  }`}
                >
                  <BoutiqueImage
                    src={img}
                    alt=""
                    fallbackTitle={`${idx + 1}`}
                    fallbackCategory={product.categoryLabel}
                    variant="thumbnail"
                    aspectRatio="auto"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
