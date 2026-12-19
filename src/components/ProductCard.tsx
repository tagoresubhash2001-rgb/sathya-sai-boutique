import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Product } from '../types';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import { BoutiqueImage } from './shared/BoutiqueImage';

interface ProductCardProps {
  product: Product;
  onSelect?: () => void;
  priority?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect, priority = false }) => {
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, setSelectedProduct } = useCart();
  const isSaved = isInWishlist(product.id);
  const isOutOfStock = !product.inStock || product.stockCount <= 0;

  const handleCardClick = () => {
    if (onSelect) {
      onSelect();
    } else {
      navigate(`/product/${product.slug || product.id}`);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, product.sizes[0] || 'Standard', product.colors[0]?.name || 'Standard', 1);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedProduct(product);
  };

  return (
    <div
      role="article"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter') handleCardClick();
      }}
      className="group bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-2xl sm:rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#5A6B44]/20"
    >
      {/* 1. Standardized 3:4 Aspect Ratio Image with Disciplined BioCart Framing */}
      <div className="relative m-1.5 sm:m-2.5 rounded-xl sm:rounded-2xl overflow-hidden aspect-[3/4] bg-[#E6D7C3] shadow-2xs">
        <BoutiqueImage
          src={product.image}
          alt={product.title}
          fallbackTitle={product.title}
          fallbackCategory={product.categoryLabel || product.category}
          fallbackSku={product.sku}
          variant="product-card"
          aspectRatio="3/4"
          loading={priority ? 'eager' : 'lazy'}
          className="w-full h-full object-cover object-top group-hover:scale-106 transition-transform duration-700 ease-out"
        />

        {/* Badges: Out of Stock or Discount */}
        {isOutOfStock ? (
          <span className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 bg-[#5A6B44]/90 text-white text-[9px] sm:text-[10px] font-bold px-2 sm:px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs backdrop-blur-xs">
            Sold Out
          </span>
        ) : product.discountPercent && product.discountPercent > 0 ? (
          <span className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 bg-[#5A6B44] text-white text-[9px] sm:text-[10px] font-bold px-2 sm:px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
            {product.discountPercent}% OFF
          </span>
        ) : null}

        {/* Wishlist Button with >= 40-44px touch hitbox */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isSaved ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
          className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all shadow-xs cursor-pointer ${
            isSaved
              ? 'bg-rose-50 text-[#5A6B44] scale-105'
              : 'bg-white/90 text-stone-600 hover:bg-[#F2E9DC] hover:text-stone-900 active:scale-90'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isSaved ? 'fill-current text-[#5A6B44]' : ''}`} />
        </button>

        {/* Quick View Hover Strip (visible on hover or tablet/desktop) */}
        <div className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:flex items-center justify-center">
          <button
            type="button"
            onClick={handleQuickView}
            className="w-full py-1.5 sm:py-2 bg-white/95 text-stone-900 hover:bg-[#F2E9DC] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider rounded-full shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* 2. Metadata & Details */}
      <div className="px-2.5 sm:px-4 pb-3 sm:pb-4 pt-1 flex flex-col justify-between flex-1 space-y-2 sm:space-y-3">
        <div className="space-y-1">
          {/* Category & Fabric */}
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-stone-500 uppercase tracking-wider gap-1">
            <span className="truncate">{product.subCategory || product.categoryLabel}</span>
            <span className="text-[#0D3B4E] font-medium shrink-0 hidden xs:inline">{product.fabric.split(' ')[0]}</span>
          </div>

          {/* Product Title (2-line clamp with uniform height) */}
          <h3
            className="text-xs sm:text-sm font-serif font-bold text-stone-900 group-hover:text-[#0D3B4E] transition-colors line-clamp-2 leading-snug min-h-[2rem] sm:min-h-[2.5rem]"
            title={product.title}
          >
            {product.title}
          </h3>

          {/* Star Rating */}
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-stone-500 pt-0.5">
            <div className="flex items-center text-[#C85A3E]">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${
                    i < Math.floor(product.rating) ? 'fill-current text-[#C85A3E]' : 'text-stone-300'
                  }`}
                />
              ))}
            </div>
            <span className="font-semibold text-stone-800 ml-0.5 tabular-nums">{product.rating}</span>
            <span className="text-stone-400 hidden xs:inline">({product.reviewCount})</span>
          </div>
        </div>

        {/* 3. Price & Add to Cart Row */}
        <div className="pt-2 border-t border-[#C85A3E]/25 flex items-center justify-between gap-1.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="text-xs sm:text-base font-bold text-stone-900 font-numeric">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-[10px] sm:text-xs text-stone-400 line-through font-numeric">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <p className="text-[8px] sm:text-[10px] text-stone-400">Taxes incl.</p>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider rounded-full transition-all flex items-center gap-1 shrink-0 shadow-xs cursor-pointer ${
              isOutOfStock
                ? 'bg-[#DCCAB2] text-stone-500 cursor-not-allowed'
                : 'bg-[#5A6B44] hover:bg-[#5A6B44] active:scale-95 text-white'
            }`}
            title={isOutOfStock ? 'Currently out of stock' : 'Add to bag'}
          >
            <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span className="hidden xs:inline">{isOutOfStock ? 'Sold' : 'Add'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
