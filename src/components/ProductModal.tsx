import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { X, Heart, ShieldCheck, Truck, Check, Share2, Ruler, MessageSquare, ArrowRight } from 'lucide-react';
import { BackInStockForm } from './BackInStockForm';
import { BoutiqueImage } from './shared/BoutiqueImage';

export const ProductModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    selectedProduct,
    setSelectedProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setIsCheckoutOpen,
    showToast,
  } = useCart();

  if (!selectedProduct) return null;

  const [activeImage, setActiveImage] = useState<string>(selectedProduct.image);
  const [selectedSize, setSelectedSize] = useState<string>(selectedProduct.sizes[0] || 'Free Size');
  const [selectedColor, setSelectedColor] = useState<string>(selectedProduct.colors[0]?.name || 'Standard');
  const [quantity, setQuantity] = useState<number>(1);
  const [pincode, setPincode] = useState<string>('');
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);

  // Multi-attribute variant matching selectedSize AND selectedColor
  const activeVariant =
    selectedProduct.variants?.find(
      (v) =>
        v.size.toLowerCase() === selectedSize.toLowerCase() &&
        (!v.colorName || !selectedColor || v.colorName.toLowerCase() === selectedColor.toLowerCase())
    ) ||
    selectedProduct.variants?.find((v) => v.size.toLowerCase() === selectedSize.toLowerCase()) ||
    selectedProduct.variants?.[0];

  const displayPrice = activeVariant ? activeVariant.price : selectedProduct.price;
  const displayStock = activeVariant ? activeVariant.stockCount : selectedProduct.stockCount;
  const isAvailable = activeVariant
    ? (activeVariant.stockCount > 0 && activeVariant.inStock)
    : (selectedProduct.stockCount > 0 && selectedProduct.inStock);

  const images = [selectedProduct.image, ...(selectedProduct.additionalImages || [])];
  const isSaved = isInWishlist(selectedProduct.id);

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pincode.trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      setPincodeResult('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    if (cleanPin.startsWith('522')) {
      setPincodeResult(' Tirupati region: Delivered Tomorrow via local express dispatch!');
    } else if (['500', '560', '600', '400', '110'].some((prefix) => cleanPin.startsWith(prefix))) {
      setPincodeResult('⚡ Fast Delivery: Estimated delivery in 2–3 business days.');
    } else {
      setPincodeResult('📦 Standard Delivery: Estimated delivery in 3–5 business days.');
    }
  };

  const handleBuyNow = () => {
    const toAdd = {
      ...selectedProduct,
      price: displayPrice,
      sku: activeVariant ? activeVariant.sku : selectedProduct.sku,
    };
    addToCart(toAdd, selectedSize, selectedColor, quantity, activeVariant?.id);
    setSelectedProduct(null);
    setIsCheckoutOpen(true);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: selectedProduct.title,
        text: `Check out this gorgeous ${selectedProduct.title} from Sree Sathya Sai Silks Tirupati`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('Product link copied to clipboard!', 'info');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-[#F2E9DC] max-w-4xl w-full max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl border border-[#C85A3E]/40 relative flex flex-col md:flex-row">
        {/* Close Button */}
        <button
          onClick={() => setSelectedProduct(null)}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-[#F2E9DC] text-stone-700 hover:text-stone-950 shadow-sm transition-transform active:scale-90"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Gallery */}
        <div className="md:w-1/2 p-6 bg-[#E6D7C3] border-r border-[#C85A3E]/40 flex flex-col">
          <div className="relative aspect-[4/5] bg-[#DCCAB2] rounded-xl overflow-hidden mb-4 border border-[#C85A3E]/40 shadow-2xs">
            <BoutiqueImage
              src={activeImage}
              alt={selectedProduct.title}
              fallbackTitle={selectedProduct.title}
              fallbackCategory={selectedProduct.categoryLabel || selectedProduct.category}
              fallbackSku={selectedProduct.sku}
              variant="pdp-hero"
              aspectRatio="4/5"
              className="w-full h-full object-cover object-top transition-all duration-300"
            />
            {selectedProduct.discountPercent && (
              <span className="absolute top-3 left-3 bg-[#5A6B44] text-white text-xs font-bold px-2.5 py-1 rounded-md tracking-wider uppercase shadow-xs">
                {selectedProduct.discountPercent}% Off
              </span>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`w-16 h-20 shrink-0 border-2 rounded-lg overflow-hidden transition-all ${
                    activeImage === img ? 'border-[#5A6B44] shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <BoutiqueImage
                    src={img}
                    alt=""
                    fallbackTitle={`${i + 1}`}
                    fallbackCategory={selectedProduct.categoryLabel}
                    variant="thumbnail"
                    aspectRatio="auto"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Store Guarantee note */}
          <div className="mt-6 pt-4 border-t border-[#C85A3E]/40 text-xs text-stone-500 space-y-2">
            <div className="flex items-center gap-2 text-stone-700">
              <ShieldCheck className="w-4 h-4 text-[#0D3B4E] shrink-0" />
              <span>100% Pure Mulberry Handloom Silk &amp; Tested Zari Guarantee</span>
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <Truck className="w-4 h-4 text-[#0D3B4E] shrink-0" />
              <span>Direct dispatch from Sree Sathya Sai Silks Varadaraja Nagar, Tirupati</span>
            </div>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase Module */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Header: SubCategory & SKU */}
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span className="uppercase tracking-widest text-[#0D3B4E] font-medium">
                {selectedProduct.subCategory || selectedProduct.categoryLabel}
              </span>
              <span className="font-mono text-stone-400">SKU: {selectedProduct.sku}</span>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-serif text-stone-900 leading-snug">
              {selectedProduct.title}
            </h2>

            {/* Price block with dynamic variant price */}
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-bold text-stone-900 font-numeric">
                ₹{displayPrice.toLocaleString('en-IN')}
              </span>
              {selectedProduct.originalPrice > displayPrice && (
                <>
                  <span className="text-sm text-stone-400 line-through font-numeric">
                    ₹{selectedProduct.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-emerald-800 font-semibold font-numeric">
                    Save ₹{(selectedProduct.originalPrice - displayPrice).toLocaleString('en-IN')}
                  </span>
                </>
              )}
            </div>

            <p className="text-xs text-stone-500">Inclusive of all taxes · Free delivery above ₹1,999</p>

            <div className="border-t border-[#C85A3E]/40 pt-4 space-y-4">
              {/* Color variant */}
              {selectedProduct.colors.length > 0 && (
                <div>
                  <label className="text-xs font-semibold text-stone-800 uppercase tracking-wider block mb-2">
                    Shade / Color: <span className="font-normal text-stone-600">{selectedColor}</span>
                  </label>
                  <div className="flex items-center gap-2.5">
                    {selectedProduct.colors.map((color) => (
                      <button
                        key={color.name}
                        onClick={() => setSelectedColor(color.name)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                          selectedColor === color.name ? 'border-[#5A6B44] scale-110' : 'border-white shadow-sm'
                        }`}
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      >
                        {selectedColor === color.name && (
                          <Check className="w-3.5 h-3.5 text-white drop-shadow-sm" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-stone-800 uppercase tracking-wider">
                    Select Size:
                  </label>
                  <button
                    onClick={() => setShowSizeGuide(!showSizeGuide)}
                    className="text-xs text-[#0D3B4E] hover:text-[#0D3B4E] underline flex items-center gap-1"
                  >
                    <Ruler className="w-3 h-3" />
                    <span>Size Guide</span>
                  </button>
                </div>

                {showSizeGuide && (
                  <div className="p-3 bg-[#E6D7C3] rounded text-xs text-stone-700 mb-3 space-y-1">
                    <p className="font-semibold text-stone-900">Standard Indian Sizing (Bust/Chest in inches):</p>
                    <p>XS: 34" · S: 36" · M: 38" · L: 40" · XL: 42" · XXL: 44"</p>
                    <p className="text-stone-500 italic">Sarees are standard 5.5m length + 0.8m unstitched matching blouse piece.</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {selectedProduct.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                        selectedSize === size
                          ? 'border-[#5A6B44] bg-[#5A6B44] text-white shadow-xs'
                          : 'border-[#C85A3E]/60 bg-[#F2E9DC] text-stone-800 hover:border-[#C85A3E] active:scale-95'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold text-stone-800 uppercase tracking-wider">Quantity:</span>
                <div className="flex items-center border border-[#C85A3E]/60 bg-[#F2E9DC] rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-stone-600 hover:bg-[#E6D7C3] text-sm font-semibold active:scale-90 transition-transform"
                  >
                    -
                  </button>
                  <span className="px-3 py-1.5 text-xs font-medium tabular-nums">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(selectedProduct.stockCount, quantity + 1))}
                    className="px-3 py-1.5 text-stone-600 hover:bg-[#E6D7C3] text-sm font-semibold active:scale-90 transition-transform"
                  >
                    +
                  </button>
                </div>

                <span className="text-xs text-stone-500">
                  {displayStock < 5 ? (
                    <span className="text-rose-700 font-medium">Only {displayStock} pieces remaining!</span>
                  ) : (
                    <span>In Stock ({displayStock} available)</span>
                  )}
                </span>
              </div>

              {/* Primary Actions */}
              {!isAvailable || displayStock <= 0 ? (
                <div className="pt-1">
                  <BackInStockForm product={selectedProduct} selectedSize={selectedSize} />
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={() => {
                      const toAdd = {
                        ...selectedProduct,
                        price: displayPrice,
                        sku: activeVariant ? activeVariant.sku : selectedProduct.sku,
                      };
                      addToCart(toAdd, selectedSize, selectedColor, quantity, activeVariant?.id);
                    }}
                    className="flex-1 py-3.5 bg-[#5A6B44] hover:bg-[#48573A] active:scale-95 text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Add to Bag</span>
                  </button>

                  <button
                    onClick={handleBuyNow}
                    className="flex-1 py-3.5 bg-[#5A6B44] hover:bg-[#701622] active:scale-95 text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Buy Now</span>
                  </button>

                  <button
                    onClick={() => toggleWishlist(selectedProduct.id)}
                    aria-label="Wishlist"
                    className={`p-3.5 border rounded-lg transition-all active:scale-95 flex items-center justify-center ${
                      isSaved ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-[#C85A3E]/60 hover:border-[#C85A3E] text-stone-700'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-current text-[#48573A]' : ''}`} />
                  </button>

                  <button
                    onClick={handleShare}
                    aria-label="Share product"
                    className="p-3.5 border border-[#C85A3E]/60 hover:border-[#C85A3E] text-stone-700 rounded-lg transition-all active:scale-95 flex items-center justify-center"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Full Product Page Route Link */}
              <button
                type="button"
                onClick={() => {
                  const targetSlug = selectedProduct.slug || selectedProduct.id;
                  setSelectedProduct(null);
                  navigate(`/product/${targetSlug}`);
                }}
                className="w-full py-2.5 px-4 bg-[#E6D7C3] hover:bg-[#F2E9DC] text-stone-900 border border-[#C85A3E]/40 text-xs font-semibold rounded-full flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>View Full Dedicated Product Page &amp; Reviews</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#0D3B4E]" />
              </button>

              {/* WhatsApp direct assist */}
              <a
                href={`https://wa.me/917780668564?text=Hi%20Sree%20Sathya%20Sai%20Silks,%20I%20am%20interested%20in%20${encodeURIComponent(selectedProduct.title)}%20(SKU:%20${selectedProduct.sku}).%20Can%20we%20do%20a%20quick%20video%20drape%20call?`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 bg-[#E8F5E9] hover:bg-[#C8E6C9] active:scale-[0.99] text-[#1B5E20] border border-[#A5D6A7] text-xs font-medium flex items-center justify-center gap-2 transition-all rounded-full"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat on WhatsApp for Video Drape or Custom Stitching</span>
              </a>

              {/* Pincode Serviceability Check */}
              <div className="pt-2">
                <form onSubmit={handlePincodeCheck} className="flex gap-2">
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter 6-digit delivery pincode (e.g. 517501)"
                    maxLength={6}
                    className="flex-1 px-3 py-2 text-xs border border-[#C85A3E]/60 rounded-lg focus:outline-none focus:border-[#5A6B44]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#E6D7C3] hover:bg-[#DCCAB2] active:scale-95 text-stone-800 text-xs font-semibold rounded-lg transition-all"
                  >
                    Check
                  </button>
                </form>
                {pincodeResult && (
                  <p className="text-xs text-stone-700 mt-2 font-medium bg-[#E6D7C3] p-2 border border-[#C85A3E]/40">
                    {pincodeResult}
                  </p>
                )}
              </div>
            </div>

            {/* Specifications Accordion / Details */}
            <div className="border-t border-[#C85A3E]/40 pt-4 text-xs space-y-2 text-stone-600">
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold text-stone-800">Fabric:</span>
                <span className="col-span-2">{selectedProduct.fabric}</span>
              </div>
              {selectedProduct.weave && (
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold text-stone-800">Weave / Craft:</span>
                  <span className="col-span-2">{selectedProduct.weave}</span>
                </div>
              )}
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold text-stone-800">Work Type:</span>
                <span className="col-span-2">{selectedProduct.workType}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold text-stone-800">Occasion:</span>
                <span className="col-span-2">{selectedProduct.occasion}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold text-stone-800">Wash Care:</span>
                <span className="col-span-2">{selectedProduct.washCare}</span>
              </div>
              {selectedProduct.blousePieceIncluded !== undefined && (
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold text-stone-800">Blouse Piece:</span>
                  <span className="col-span-2">
                    {selectedProduct.blousePieceIncluded ? 'Included (Unstitched 80cm)' : 'Not Included / Stitched Ensembles'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
