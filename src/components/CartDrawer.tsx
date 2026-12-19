import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { X, Trash2, ArrowRight, ShoppingBag, Tag, Check, Truck } from 'lucide-react';
import { BoutiqueImage } from './shared/BoutiqueImage';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    subtotal,
    discountAmount,
    shippingFee,
    finalTotal,
    appliedCoupon,
    couponError,
    applyCoupon,
    removeCoupon,
    amountNeededForFreeShipping,
    freeShippingThreshold,
    setIsCheckoutOpen,
    setActiveCategoryFilter,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');

  // Close drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  // Lock body scroll when cart is open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput) return;
    const ok = applyCoupon(couponInput);
    if (ok) setCouponInput('');
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-[#FBF6EF] h-full shadow-2xl flex flex-col justify-between border-l border-[#9F263E]/40 pt-safe pb-safe animate-in slide-in-from-right duration-250">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#9F263E]/40 flex items-center justify-between bg-[#F3E9DC]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-stone-800" />
            <h3 className="text-base sm:text-lg font-serif font-semibold text-stone-900">
              Shopping Bag ({cart.reduce((t, i) => t + i.quantity, 0)})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="w-10 h-10 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Indicator */}
        <div className="bg-[#F3E9DC] px-4 sm:px-5 py-3 border-b border-[#9F263E]/40 text-xs">
          <div className="flex items-center justify-between mb-1.5 font-medium text-stone-800">
            <span className="flex items-center gap-1.5 truncate">
              <Truck className="w-3.5 h-3.5 text-[#173F35] shrink-0" />
              <span className="truncate">
                {amountNeededForFreeShipping > 0
                  ? `Add ₹${amountNeededForFreeShipping.toLocaleString('en-IN')} for Free Shipping`
                  : 'Congratulations! Free Shipping Unlocked'}
              </span>
            </span>
            <span className="text-stone-500 tabular-nums shrink-0 ml-2">{freeShippingProgress}%</span>
          </div>
          <div className="w-full bg-[#EADDCB] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#8B6B3D] h-full transition-all duration-300"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#F3E9DC] flex items-center justify-center text-stone-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-base font-serif text-stone-800 font-bold">Your shopping bag is empty</h4>
                <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto leading-relaxed">
                  Explore our festive sarees, bridal lehengas, and designer kurta sets to find your perfect celebration weave.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  setActiveCategoryFilter('all');
                  navigate('/shop');
                }}
                className="px-6 py-2.5 bg-[#171719] text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-[#6E1724] transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div
                key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}-${idx}`}
                className="flex gap-3 sm:gap-4 pb-4 border-b border-[#9F263E]/25"
              >
                {/* Thumbnail */}
                <div className="w-16 h-20 sm:w-20 sm:h-24 bg-[#F3E9DC] shrink-0 rounded-xl overflow-hidden border border-[#9F263E]/40">
                  <BoutiqueImage
                    src={item.product.image}
                    alt={item.product.title}
                    fallbackTitle={item.product.title}
                    fallbackCategory={item.product.categoryLabel || item.product.category}
                    fallbackSku={item.product.sku}
                    variant="cart-item"
                    aspectRatio="auto"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <h4 className="text-xs font-semibold text-stone-900 leading-snug line-clamp-1 truncate">
                        {item.product.title}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.selectedSize, item.selectedColor)}
                        aria-label={`Remove ${item.product.title}`}
                        className="text-stone-400 hover:text-rose-700 transition-colors p-1.5 shrink-0"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-[11px] text-stone-500 space-x-1.5 truncate">
                      <span>Size: <strong>{item.selectedSize}</strong></span>
                      <span>·</span>
                      <span>Color: <strong>{item.selectedColor}</strong></span>
                    </div>

                    <div className="text-xs font-bold text-stone-900 tabular-nums">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>

                  {/* Quantity Stepper with Touch Targets >= 40px */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border border-[#9F263E]/60 bg-[#FBF6EF] rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-stone-600 hover:bg-[#F3E9DC] text-sm font-bold active:scale-90 transition-transform cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-xs font-medium font-numeric">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-stone-600 hover:bg-[#F3E9DC] text-sm font-bold active:scale-90 transition-transform cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-[10px] text-stone-400 font-numeric">
                      ₹{item.product.price.toLocaleString('en-IN')} each
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer & Calculations */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-[#9F263E]/40 bg-[#F3E9DC] space-y-3.5">
            {/* Coupon Code Section */}
            <div>
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Coupon <strong>{appliedCoupon.code}</strong> applied (-₹<span className="font-numeric">{discountAmount}</span>)</span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-stone-500 hover:text-stone-800 text-xs underline font-medium cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon code (e.g. SSSFIRST)"
                    className="flex-1 bg-[#FBF6EF] border border-[#9F263E]/60 rounded-xl px-3 py-2 text-xs text-stone-900 uppercase focus:outline-hidden focus:border-[#171719]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#171719] text-white text-xs font-semibold uppercase tracking-wider rounded-xl hover:bg-[#6E1724] cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponError && <p className="text-[11px] text-rose-600 mt-1">{couponError}</p>}
            </div>

            {/* Subtotals */}
            <div className="space-y-1.5 text-xs text-stone-600 border-t border-[#9F263E]/40 pt-3">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-numeric font-medium text-stone-900">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount</span>
                  <span className="font-numeric">-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-numeric font-medium text-stone-900">
                  {shippingFee === 0 ? 'FREE' : `₹${shippingFee.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-stone-950 border-t border-[#9F263E]/40 pt-2">
                <span>Total Amount</span>
                <span className="font-numeric text-base">₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Proceed to Checkout Action */}
            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full min-h-[48px] py-3.5 bg-[#171719] hover:bg-[#171719] active:scale-98 text-white text-xs font-bold uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
