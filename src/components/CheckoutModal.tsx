import React, { useState, useEffect } from 'react';
import { submitOrder } from '../services/ordersApi';
import { useCart } from '../context/CartContext';
import { OrderAddress, Order } from '../types';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  QrCode,
  Lock,
  Truck,
  ArrowLeft,
  Printer,
  RotateCcw,
  ExternalLink,
  AlertTriangle,
  Loader2,
  Check
} from 'lucide-react';
import {
  initiateOnlinePayment,
  PaymentInitiationResult
} from '../services/paymentService';

export const CheckoutModal: React.FC = () => {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingFee,
    finalTotal,
    appliedCoupon,
    isCheckoutOpen,
    setIsCheckoutOpen,
    placeOrder,
    setIsTrackingOpen,
    showToast,
    clearCart,
  } = useCart();

  const [step, setStep] = useState<'details' | 'payment' | 'confirmation'>('details');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Address State
  const [address, setAddress] = useState<OrderAddress>({
    fullName: '',
    phone: '',
    email: '',
    addressLine1: '',
    landmark: '',
    city: 'Tirupati',
    state: 'Andhra Pradesh',
    pincode: '517501',
  });

  const [shippingMethod] = useState<'standard'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'cod'>('upi');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCheckoutOpen && !isSubmitting) {
        setIsCheckoutOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCheckoutOpen, isSubmitting, setIsCheckoutOpen]);

  // Lock body scroll
  useEffect(() => {
    if (isCheckoutOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCheckoutOpen]);

  if (!isCheckoutOpen) return null;

  const validateAddress = () => {
    const errs: Record<string, string> = {};
    if (!address.fullName.trim()) errs.fullName = 'Please enter your full name';
    if (!address.phone.trim() || !/^\d{10}$/.test(address.phone.replace(/\D/g, ''))) {
      errs.phone = 'Valid 10-digit Indian phone number required';
    }
    if (!address.email.trim() || !address.email.includes('@')) {
      errs.email = 'Valid email address required for order updates';
    }
    if (!address.addressLine1.trim()) errs.addressLine1 = 'House/Street address required';
    if (!address.city.trim()) errs.city = 'City required';
    if (!address.pincode.trim() || !/^\d{6}$/.test(address.pincode.trim())) {
      errs.pincode = 'Valid 6-digit pincode required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateAddress()) {
      setStep('payment');
    }
  };

  // Primary action button handler: PAY NOW or CONFIRM COD
  const handlePayNow = async () => {
    if (isSubmitting) return;

    if (paymentMethod === 'cod') {
      setIsSubmitting(true);
      const order = placeOrder({
        shippingAddress: address,
        shippingMethod,
        shippingCost: shippingFee,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        couponCode: appliedCoupon?.code,
        keepCart: true,
      });
      const saved = await submitOrder(order);
      if (!saved.success) {
        const msg = saved.error || 'Could not place your order. Please try again.';
        setPaymentError(msg);
        showToast(msg, 'error');
        setIsSubmitting(false);
        return;
      }
      clearCart();
      setCreatedOrder(order);
      setIsSubmitting(false);
      setStep('confirmation');
      return;
    }

    // Online Payment via Razorpay Hosted Checkout (UPI / Cards / NetBanking)
    setIsSubmitting(true);
    setPaymentError(null);

    const orderRef = `SSS-2026-${Math.floor(10000 + Math.random() * 90000)}`;

    try {
      // 1. Create the order and save it on the store server (the server sets the amount to pay)
      const pendingOrder = placeOrder({
        shippingAddress: address,
        shippingMethod,
        shippingCost: shippingFee,
        paymentMethod,
        paymentStatus: 'pending',
        couponCode: appliedCoupon?.code,
        customOrderId: orderRef,
      });

      const saved = await submitOrder(pendingOrder);
      if (!saved.success) throw new Error(saved.error || 'Could not save your order. Please try again.');

      // 2. Create Razorpay hosted payment on backend
      const result = await initiateOnlinePayment({
        orderId: orderRef,
        amount: saved.total || finalTotal,
        customerName: address.fullName || 'Valued Patron',
        customerPhone: address.phone || '',
        customerEmail: (address as any).email || '',
      });

      if (result.success && result.redirectUrl) {
        showToast('Connecting securely to Razorpay...', 'info');
        // Redirect to Razorpay hosted checkout
        window.location.href = result.redirectUrl;
      } else {
        const errMsg = result.error || 'Payment gateway initialization failed. Please retry or choose Cash on Delivery.';
        setPaymentError(errMsg);
        showToast(errMsg, 'error');
        setIsSubmitting(false);
      }
    } catch (err: any) {
      const errMsg = err.message || 'Payment gateway connection error. Please try again.';
      setPaymentError(errMsg);
      showToast(errMsg, 'error');
      setIsSubmitting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Secure Checkout"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6 animate-in fade-in duration-200"
    >
      <div className="bg-[#FBF6EF] max-w-3xl w-full max-h-[94vh] overflow-y-auto rounded-2xl sm:rounded-3xl shadow-2xl border border-[#9F263E]/40 relative flex flex-col my-auto">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#9F263E]/40 bg-[#F3E9DC] flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2 sm:gap-3">
            <h2 className="text-base sm:text-xl font-serif font-bold text-stone-900 truncate">
              {step === 'confirmation' ? 'Order Confirmed' : 'Sree Sathya Sai Silks Secure Checkout'}
            </h2>
            <div className="hidden xs:flex items-center gap-1 text-[10px] sm:text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-medium">
              <Lock className="w-3 h-3" />
              <span>256-Bit SSL</span>
            </div>
            <div className="hidden sm:flex items-center gap-1 text-[10px] sm:text-[11px] text-[#173F35] bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200 font-medium">
              <ShieldCheck className="w-3 h-3" />
              <span>Razorpay Secure</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCheckoutOpen(false)}
            aria-label="Close checkout"
            className="w-10 h-10 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body based on step */}
        <div className="p-4 sm:p-6 sm:p-8 flex-1">
          {/* STEP 1: Details */}
          {step === 'details' && (
            <form onSubmit={handleContinueToPayment} noValidate className="space-y-6">
              <div>
                <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-stone-800 mb-3 sm:mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#171719] text-white text-xs flex items-center justify-center font-bold">1</span>
                  Delivery Address &amp; Contact
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs">
                  <div>
                    <label htmlFor="chk-fullname" className="block text-stone-700 font-semibold mb-1">
                      Full Name *
                    </label>
                    <input
                      id="chk-fullname"
                      type="text"
                      autoComplete="name"
                      required
                      value={address.fullName}
                      onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                      placeholder="e.g. Sravanthi Reddy"
                      className="w-full px-3 py-2.5 sm:py-2 bg-[#F3E9DC] border border-[#9F263E]/60 rounded-xl focus:border-[#171719] focus:outline-hidden"
                    />
                    {errors.fullName && <p className="text-[11px] text-rose-600 mt-1">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label htmlFor="chk-phone" className="block text-stone-700 font-semibold mb-1">
                      Phone Number (10 Digits) *
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      required
                      value={address.phone}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value.replace(/\D/g, '') })}
                      placeholder="e.g. 9848012345"
                      maxLength={10}
                      className="w-full px-3 py-2.5 sm:py-2 bg-[#F3E9DC] border border-[#9F263E]/60 rounded-xl focus:border-[#171719] focus:outline-hidden"
                    />
                    {errors.phone && <p className="text-[11px] text-rose-600 mt-1">{errors.phone}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="chk-email" className="block text-stone-700 font-semibold mb-1">
                      Email Address *
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={address.email}
                      onChange={(e) => setAddress({ ...address, email: e.target.value })}
                      placeholder="patron@gmail.com"
                      className="w-full px-3 py-2.5 sm:py-2 bg-[#F3E9DC] border border-[#9F263E]/60 rounded-xl focus:border-[#171719] focus:outline-hidden"
                    />
                    {errors.email && <p className="text-[11px] text-rose-600 mt-1">{errors.email}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="chk-address" className="block text-stone-700 font-semibold mb-1">
                      Flat, House No., Building, Street *
                    </label>
                    <input
                      id="chk-address"
                      type="text"
                      autoComplete="street-address"
                      required
                      value={address.addressLine1}
                      onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
                      placeholder="e.g. D.No 4-12-88, 2nd Line, Varadaraja Nagar"
                      className="w-full px-3 py-2.5 sm:py-2 bg-[#F3E9DC] border border-[#9F263E]/60 rounded-xl focus:border-[#171719] focus:outline-hidden"
                    />
                    {errors.addressLine1 && <p className="text-[11px] text-rose-600 mt-1">{errors.addressLine1}</p>}
                  </div>

                  <div>
                    <label htmlFor="chk-landmark" className="block text-stone-700 font-semibold mb-1">
                      Landmark (Optional)
                    </label>
                    <input
                      id="chk-landmark"
                      type="text"
                      value={address.landmark || ''}
                      onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                      placeholder="e.g. Gandhi Road"
                      className="w-full px-3 py-2.5 sm:py-2 bg-[#F3E9DC] border border-[#9F263E]/60 rounded-xl focus:border-[#171719] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label htmlFor="chk-city" className="block text-stone-700 font-semibold mb-1">
                      City / Town *
                    </label>
                    <input
                      id="chk-city"
                      type="text"
                      autoComplete="address-level2"
                      required
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      className="w-full px-3 py-2.5 sm:py-2 bg-[#F3E9DC] border border-[#9F263E]/60 rounded-xl focus:border-[#171719] focus:outline-hidden"
                    />
                    {errors.city && <p className="text-[11px] text-rose-600 mt-1">{errors.city}</p>}
                  </div>

                  <div>
                    <label htmlFor="chk-state" className="block text-stone-700 font-semibold mb-1">
                      State *
                    </label>
                    <select
                      id="chk-state"
                      value={address.state}
                      onChange={(e) => setAddress({ ...address, state: e.target.value })}
                      className="w-full px-3 py-2.5 sm:py-2 bg-[#FBF6EF] border border-[#9F263E]/60 rounded-xl focus:border-[#171719] focus:outline-hidden"
                    >
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="Telangana">Telangana</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Delhi">Delhi NCR</option>
                      <option value="Other States">Other Indian States</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="chk-pincode" className="block text-stone-700 font-semibold mb-1">
                      Pincode (6 Digits) *
                    </label>
                    <input
                      id="chk-pincode"
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      required
                      value={address.pincode}
                      onChange={(e) => setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })}
                      placeholder="e.g. 517501"
                      maxLength={6}
                      className="w-full px-3 py-2.5 sm:py-2 bg-[#F3E9DC] border border-[#9F263E]/60 rounded-xl focus:border-[#171719] focus:outline-hidden"
                    />
                    {errors.pincode && <p className="text-[11px] text-rose-600 mt-1">{errors.pincode}</p>}
                  </div>
                </div>
              </div>

              {/* Shipping Method */}
              <div className="border-t border-[#9F263E]/40 pt-5">
                <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-stone-800 mb-3 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#173F35]" />
                  Shipping Method
                </h3>
                <div className="p-3.5 border border-[#171719] bg-[#F3E9DC] rounded-2xl flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-stone-900">Standard Delivery</p>
                    <p className="text-stone-500">Delivered across India in 3–5 business days</p>
                  </div>
                  <p className="text-emerald-700 font-semibold text-sm">
                    {subtotal >= 1999 ? 'FREE' : '₹99'}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#9F263E]/40">
                <span className="text-xs text-stone-500 text-center sm:text-left">
                  Total Payable: <strong className="text-sm text-stone-900 font-numeric">₹{finalTotal.toLocaleString('en-IN')}</strong>
                </span>

                <button
                  type="submit"
                  className="min-h-[48px] px-8 py-3 bg-[#171719] hover:bg-[#171719] active:scale-95 text-white text-xs font-bold uppercase tracking-wider rounded-full transition-all shadow-md cursor-pointer"
                >
                  Continue to Payment
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Payment */}
          {step === 'payment' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#9F263E]/40 pb-3">
                <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-stone-800 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#171719] text-white text-xs flex items-center justify-center font-bold">2</span>
                  Select Payment Method
                </h3>
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="text-xs text-stone-500 hover:text-stone-900 flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Address</span>
                </button>
              </div>

              {/* Payment Method Selector */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  {
                    id: 'upi',
                    label: 'UPI / Online Payment',
                    sub: 'UPI, Cards, NetBanking & Wallets',
                    icon: <ShieldCheck className="w-5 h-5 text-[#173F35]" />
                  },
                  {
                    id: 'cod',
                    label: 'Cash on Delivery',
                    sub: 'Pay when delivered to your doorstep',
                    icon: <Truck className="w-5 h-5 text-stone-700" />
                  },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id as any)}
                    className={`min-h-[58px] p-3.5 rounded-2xl border flex flex-col items-start justify-center gap-1 transition-all cursor-pointer text-left ${
                      (paymentMethod === 'cod' && pm.id === 'cod') || (paymentMethod !== 'cod' && pm.id === 'upi')
                        ? 'border-[#171719] bg-[#F3E9DC] font-bold text-stone-900 ring-2 ring-[#6E1724]/10'
                        : 'border-[#9F263E]/40 bg-[#FBF6EF] text-stone-600 hover:border-[#9F263E]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {pm.icon}
                      <span className="font-semibold text-xs text-stone-900">{pm.label}</span>
                    </div>
                    <span className="text-[11px] text-stone-500 font-normal">{pm.sub}</span>
                  </button>
                ))}
              </div>

              {/* Payment Details Container */}
              <div className="bg-[#F3E9DC] border border-[#9F263E]/40 rounded-2xl p-4 sm:p-6 text-xs">
                {paymentMethod !== 'cod' ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[#9F263E]/40 pb-3">
                      <div>
                        <p className="font-serif font-bold text-sm text-stone-900">
                          Secure Payment via Razorpay
                        </p>
                        <p className="text-stone-500 text-[11px]">
                          256-bit SSL encrypted checkout powered by Razorpay
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-[#173F35] border border-purple-200 rounded-full font-semibold text-[11px]">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Razorpay Secure</span>
                      </div>
                    </div>

                    <div className="space-y-3 pt-1">
                      <p className="text-stone-700 leading-relaxed">
                        When you click <strong>Pay Now</strong>, you will be redirected to the secure Razorpay checkout page where you can complete payment with:
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-stone-800 text-[11px] font-medium pt-1">
                        <div className="bg-[#FBF6EF] border border-[#9F263E]/40 rounded-xl p-2.5 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#173F35]" />
                          <span>UPI (GPay, PhonePe)</span>
                        </div>
                        <div className="bg-[#FBF6EF] border border-[#9F263E]/40 rounded-xl p-2.5 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-600" />
                          <span>Paytm &amp; BHIM</span>
                        </div>
                        <div className="bg-[#FBF6EF] border border-[#9F263E]/40 rounded-xl p-2.5 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-600" />
                          <span>Credit &amp; Debit Cards</span>
                        </div>
                        <div className="bg-[#FBF6EF] border border-[#9F263E]/40 rounded-xl p-2.5 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-600" />
                          <span>Net Banking</span>
                        </div>
                      </div>

                      {paymentError && (
                        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl flex items-start gap-2 text-xs">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold">Payment Gateway Error</p>
                            <p className="text-[11px] text-rose-700 mt-0.5">{paymentError}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-stone-700 py-1">
                    <p className="font-semibold text-stone-900 text-sm">Cash on Delivery (COD) Available:</p>
                    <p className="text-stone-600">
                      Pay with cash or UPI to the courier delivery executive when your parcel arrives in Tirupati or anywhere across India.
                    </p>
                    <p className="text-stone-500 text-[11px]">
                      Please keep exact cash ready or use courier UPI QR to speed up doorstep handover.
                    </p>
                  </div>
                )}
              </div>

              {/* Order Total Review */}
              <div className="bg-[#FBF6EF] border border-[#9F263E]/40 rounded-2xl p-4 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span>Subtotal ({cart.length} creations)</span>
                  <span className="font-numeric font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Coupon Discount</span>
                    <span className="font-numeric">-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping (Standard Delivery)</span>
                  <span className="font-numeric font-medium">
                    {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-stone-950 border-t border-[#9F263E]/40 pt-2">
                  <span>Total Amount Due</span>
                  <span className="font-numeric text-base">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Place Order Primary CTA */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                <span className="text-xs text-stone-500 text-center sm:text-left flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#173F35]" />
                  <span>256-Bit SSL Encrypted &bull; Automated Verification</span>
                </span>

                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={isSubmitting}
                  className="min-h-[48px] px-8 py-3.5 bg-[#171719] hover:bg-[#6E1724] active:scale-95 text-white text-xs font-bold uppercase tracking-wider rounded-full transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Connecting to Razorpay...</span>
                    </>
                  ) : paymentMethod === 'cod' ? (
                    <span>
                      Confirm Cash on Delivery &bull;{' '}
                      <span className="font-numeric">₹{finalTotal.toLocaleString('en-IN')}</span>
                    </span>
                  ) : (
                    <span>
                      PAY NOW &bull;{' '}
                      <span className="font-numeric">₹{finalTotal.toLocaleString('en-IN')}</span>
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Confirmation */}
          {step === 'confirmation' && createdOrder && (
            <div className="text-center py-6 sm:py-8 space-y-5 animate-in fade-in">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <h3 className="font-serif text-2xl font-bold text-stone-900">
                  Thank You for Your Order!
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  Your order has been confirmed at Sree Sathya Sai Silks, Tirupati. A confirmation email and tracking link have been dispatched.
                </p>
              </div>

              <div className="bg-[#F3E9DC] border border-[#9F263E]/40 rounded-2xl p-4 sm:p-6 max-w-md mx-auto text-left text-xs space-y-2">
                <div className="flex justify-between border-b border-[#9F263E]/40 pb-2">
                  <span className="text-stone-500">Order Reference:</span>
                  <span className="font-mono font-bold text-stone-900">{createdOrder.id}</span>
                </div>
                {createdOrder.phonePe && (
                  <div className="flex justify-between border-b border-[#9F263E]/40 pb-2 text-stone-600">
                    <span>Payment ID:</span>
                    <span className="font-mono font-bold text-purple-900">{createdOrder.phonePe.phonePeTransactionId}</span>
                  </div>
                )}
                {createdOrder.phonePe?.paymentInstrument.utr && (
                  <div className="flex justify-between border-b border-[#9F263E]/40 pb-2 text-stone-600">
                    <span>Bank UTR:</span>
                    <span className="font-mono font-bold text-emerald-800">{createdOrder.phonePe.paymentInstrument.utr}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-stone-500">Customer:</span>
                  <span className="font-semibold text-stone-900">{createdOrder.shippingAddress.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Delivery To:</span>
                  <span className="text-stone-900">{createdOrder.shippingAddress.city}, {createdOrder.shippingAddress.state}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Payment:</span>
                  <span className="font-semibold uppercase text-emerald-700">
                    {createdOrder.paymentMethod} ({createdOrder.paymentStatus})
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#9F263E]/40 pt-2 font-bold text-stone-900">
                  <span>Grand Total:</span>
                  <span className="font-numeric text-sm">₹{createdOrder.total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-5 py-2.5 bg-[#F3E9DC] hover:bg-[#EADDCB] text-stone-800 font-semibold text-xs rounded-full flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsCheckoutOpen(false);
                    if (setIsTrackingOpen) setIsTrackingOpen(true);
                  }}
                  className="px-6 py-2.5 bg-[#171719] hover:bg-[#171719] text-white font-bold text-xs uppercase tracking-wider rounded-full transition-all shadow-md cursor-pointer"
                >
                  Track Order
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
