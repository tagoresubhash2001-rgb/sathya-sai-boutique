import React from 'react';
import { useCart } from '../context/CartContext';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { BoutiqueImage } from './shared/BoutiqueImage';

export const WishlistModal: React.FC = () => {
  const {
    wishlist,
    products,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    moveToCartFromWishlist,
    setSelectedProduct,
  } = useCart();

  if (!isWishlistOpen) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end animate-fade-in">
      <div className="w-full max-w-md bg-[#F2E9DC] h-full shadow-2xl flex flex-col justify-between border-l border-[#C85A3E]/40">
        <div className="p-5 border-b border-[#C85A3E]/40 flex items-center justify-between bg-[#E6D7C3]">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#48573A] fill-current" />
            <h3 className="text-lg font-serif font-semibold text-stone-900">
              Saved Wishlist ({savedProducts.length})
            </h3>
          </div>
          <button
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close wishlist"
            className="p-1.5 text-stone-500 hover:text-stone-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {savedProducts.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#E6D7C3] flex items-center justify-center text-stone-400">
                <Heart className="w-8 h-8" />
              </div>
              <h4 className="text-base font-serif text-stone-800">Your wishlist is empty</h4>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">
                Save your favourite bridal lehengas, silk sarees, and festive kurtis to revisit them anytime.
              </p>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div key={product.id} className="flex gap-4 pb-4 border-b border-[#C85A3E]/25 items-start">
                <div
                  onClick={() => {
                    setIsWishlistOpen(false);
                    setSelectedProduct(product);
                  }}
                  className="w-20 h-24 bg-[#E6D7C3] shrink-0 overflow-hidden border border-[#C85A3E]/40 cursor-pointer"
                >
                  <BoutiqueImage
                    src={product.image}
                    alt={product.title}
                    fallbackTitle={product.title}
                    fallbackCategory={product.categoryLabel}
                    fallbackSku={product.sku}
                    variant="thumbnail"
                    aspectRatio="auto"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 space-y-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-[#0D3B4E] font-semibold">
                    {product.subCategory || product.categoryLabel}
                  </span>
                  <h4
                    onClick={() => {
                      setIsWishlistOpen(false);
                      setSelectedProduct(product);
                    }}
                    className="text-xs font-semibold text-stone-900 line-clamp-1 cursor-pointer hover:text-[#0D3B4E]"
                  >
                    {product.title}
                  </h4>
                  <p className="text-xs font-semibold text-stone-900 tabular-nums">
                    ₹{product.price.toLocaleString('en-IN')}
                  </p>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => moveToCartFromWishlist(product.id)}
                      className="px-3 py-1.5 bg-[#5A6B44] hover:bg-[#48573A] text-white text-[11px] font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>Move to Bag</span>
                    </button>
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="p-1.5 text-stone-400 hover:text-rose-700 transition-colors"
                      title="Remove from wishlist"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-[#C85A3E]/40 bg-[#E6D7C3] text-center">
          <p className="text-[11px] text-stone-500">
            Items in wishlist remain saved in your browser session for easy checkout.
          </p>
        </div>
      </div>
    </div>
  );
};
