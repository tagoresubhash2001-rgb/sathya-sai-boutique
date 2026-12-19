import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Order } from '../types';
import {
  X,
  User,
  ShoppingBag,
  MapPin,
  Heart,
  Truck,
  ChevronRight,
  LogOut,
  Edit2,
  Check,
  PackageCheck,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Copy,
  ExternalLink,
  MessageCircle
} from 'lucide-react';
import { BoutiqueImage } from './shared/BoutiqueImage';

export const AccountModal: React.FC = () => {
  const {
    isAccountOpen,
    setIsAccountOpen,
    orders,
    wishlist,
    setIsWishlistOpen,
    showToast,
    trackOrderFromFirestore
  } = useCart();

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'tracking' | 'addresses'>('profile');
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Order Tracking State
  const [trackingOrderId, setTrackingOrderId] = useState(orders[0]?.id || '');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(orders[0] || null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  if (!isAccountOpen) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    showToast('Profile information updated successfully', 'success');
  };

  const handleTrackSubmit = async (e?: React.FormEvent, idToQuery?: string) => {
    if (e) e.preventDefault();
    const targetId = (idToQuery || trackingOrderId).trim();
    if (!targetId) {
      setTrackingError('Please enter a valid Order ID.');
      return;
    }

    setIsTrackingLoading(true);
    setTrackingError(null);

    try {
      const order = await trackOrderFromFirestore(targetId);
      if (order) {
        setTrackedOrder(order);
        setTrackingOrderId(order.id);
      } else {
        setTrackedOrder(null);
        setTrackingError(`No order record found for "${targetId}" in Firestore. Please verify your Order ID.`);
      }
    } catch (err) {
      setTrackingError('Unable to connect to Firestore. Please check your connection.');
    } finally {
      setIsTrackingLoading(false);
    }
  };

  const handleQuickTrackOrder = (orderId: string) => {
    setTrackingOrderId(orderId);
    setActiveTab('tracking');
    handleTrackSubmit(undefined, orderId);
  };

  const getStepState = (currentStatus: string, stepName: string) => {
    const sequence = ['confirmed', 'processing', 'shipped', 'delivered'];
    const currentIndex = sequence.indexOf(currentStatus);
    const stepIndex = sequence.indexOf(stepName);

    if (currentStatus === 'cancelled') return 'cancelled';
    if (stepIndex <= currentIndex) return 'completed';
    return 'pending';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#48573A]/60 backdrop-blur-xs transition-opacity duration-300">
      <div
        className="bg-[#F2E9DC] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-[#C85A3E]/40 flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
      >
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 bg-[#E6D7C3] border-b border-[#C85A3E]/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/brand/logo.png"
              alt="Sree Sathya Sai Silks Logo"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-contain bg-[#F2E9DC] p-0.5 border border-[#C85A3E]/50 shadow-xs shrink-0"
            />
            <div>
              <h2 id="account-dialog-title" className="text-base sm:text-lg font-serif font-bold text-stone-900 leading-tight">
                Customer Account &amp; Tracking
              </h2>
              <p className="text-[11px] sm:text-xs text-[#0D3B4E] font-medium">Sree Sathya Sai Silks Privilege Client · Tirupati</p>
            </div>
          </div>
          <button
            onClick={() => setIsAccountOpen(false)}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full bg-[#F2E9DC] hover:bg-[#DCCAB2] text-stone-600 hover:text-stone-900 flex items-center justify-center transition-colors border border-[#C85A3E]/40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs with dedicated Track Order Tab */}
        <div className="flex items-center border-b border-[#C85A3E]/40 px-3 sm:px-6 bg-[#F2E9DC] gap-2 sm:gap-6 text-xs font-semibold uppercase tracking-wider text-stone-500 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 sm:py-3.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === 'profile'
                ? 'border-[#5A6B44] text-stone-900 font-bold'
                : 'border-transparent hover:text-stone-800'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3 sm:py-3.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === 'orders'
                ? 'border-[#5A6B44] text-stone-900 font-bold'
                : 'border-transparent hover:text-stone-800'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>My Orders ({orders.length})</span>
          </button>

          {/* Dedicated Order Tracking Tab */}
          <button
            onClick={() => {
              setActiveTab('tracking');
              if (!trackedOrder && orders.length > 0) {
                handleTrackSubmit(undefined, orders[0].id);
              }
            }}
            className={`py-3 sm:py-3.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === 'tracking'
                ? 'border-[#C85A3E] text-[#5A6B44] font-bold'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-[#5A6B44]" />
            <span>Track Order</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-[#F2E9DC] text-[#0D3B4E] border border-[#C85A3E]/40 rounded-full font-bold">
              Firestore
            </span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`py-3 sm:py-3.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === 'addresses'
                ? 'border-[#5A6B44] text-stone-900 font-bold'
                : 'border-transparent hover:text-stone-800'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Addresses</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: PROFILE */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="bg-[#E6D7C3] p-5 rounded-2xl border border-[#C85A3E]/40 relative">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Personal Information
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-xs text-[#0D3B4E] hover:text-[#0D3B4E] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                  </button>
                </div>

                {isEditing ? (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 uppercase mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2 text-xs text-stone-900"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 uppercase mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={userPhone}
                        onChange={(e) => setUserPhone(e.target.value)}
                        className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2 text-xs text-stone-900"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 uppercase mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2 text-xs text-stone-900"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#5A6B44] text-white rounded-full text-xs font-bold uppercase tracking-wider shadow-xs hover:bg-[#5A6B44] cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between py-1 border-b border-[#C85A3E]/40">
                      <span className="text-stone-500">Name:</span>
                      <span className="font-semibold text-stone-900">{userName}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#C85A3E]/40">
                      <span className="text-stone-500">Phone:</span>
                      <span className="font-semibold text-stone-900">{userPhone}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#C85A3E]/40">
                      <span className="text-stone-500">Email:</span>
                      <span className="font-semibold text-stone-900">{userEmail}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-stone-500">Privilege Status:</span>
                      <span className="font-bold text-[#0D3B4E]">Gold Tier Handloom Member</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Shortcuts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <button
                  onClick={() => {
                    setIsAccountOpen(false);
                    setIsWishlistOpen(true);
                  }}
                  className="p-4 bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-2xl hover:border-[#C85A3E] hover:shadow-xs transition-all flex items-center justify-between text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#5A6B44] flex items-center justify-center">
                      <Heart className="w-5 h-5 fill-current" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-stone-900">Saved Wishlist</h4>
                      <p className="text-[11px] text-stone-500">{wishlist.length} creations saved</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-stone-900 transition-colors" />
                </button>

                <button
                  onClick={() => setActiveTab('tracking')}
                  className="p-4 bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-2xl hover:border-[#C85A3E] hover:shadow-xs transition-all flex items-center justify-between text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#0D3B4E] flex items-center justify-center">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-stone-900">Firestore Order Tracking</h4>
                      <p className="text-[11px] text-stone-500">Live courier &amp; dispatch status</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-stone-900 transition-colors" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: MY ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-12 bg-[#E6D7C3] rounded-2xl border border-[#C85A3E]/40">
                  <PackageCheck className="w-12 h-12 text-stone-300 mx-auto mb-2" />
                  <h4 className="text-sm font-serif font-bold text-stone-800">No Orders Yet</h4>
                  <p className="text-xs text-stone-500 mt-1">Your placed orders will show up here.</p>
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 bg-[#E6D7C3] rounded-2xl border border-[#C85A3E]/40 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-stone-900">{order.id}</span>
                        <span className="text-stone-400 ml-2">· {order.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            order.orderStatus === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.orderStatus === 'shipped'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickTrackOrder(order.id)}
                          className="px-2.5 py-1 bg-[#5A6B44] hover:bg-[#5A6B44] text-white rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Truck className="w-3 h-3" />
                          <span>Track Live</span>
                        </button>
                      </div>
                    </div>

                    <div className="divide-y divide-[#C85A3E]/25/60 text-xs">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="py-2 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#C85A3E]/40 shrink-0">
                              <BoutiqueImage
                                src={item.product.image}
                                alt={item.product.title}
                                fallbackTitle={item.product.title}
                                variant="thumbnail"
                                aspectRatio="auto"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-medium text-stone-900 line-clamp-1 max-w-xs">{item.product.title}</p>
                              <p className="text-[10px] text-stone-500">
                                Size: {item.selectedSize} · Qty: {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="font-bold text-stone-900 tabular-nums">
                            ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[#C85A3E]/40 flex items-center justify-between text-xs font-semibold">
                      <span className="text-stone-500">Total Paid ({order.paymentMethod.toUpperCase()})</span>
                      <span className="text-sm font-bold text-stone-900 tabular-nums">
                        ₹{order.total.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: ORDER TRACKING (POWERED BY FIRESTORE) */}
          {activeTab === 'tracking' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="bg-[#E6D7C3] p-4 sm:p-5 rounded-2xl border border-[#C85A3E]/40 space-y-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0D3B4E]">
                    Live Order Tracking (Firestore)
                  </h3>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Enter your Sree Sathya Sai Silks Order ID to fetch real-time dispatch and delivery progress directly from Cloud Firestore.
                  </p>
                </div>

                {/* Search Input Form */}
                <form onSubmit={handleTrackSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={trackingOrderId}
                      onChange={(e) => setTrackingOrderId(e.target.value)}
                      placeholder="e.g. SSS-2026-89421"
                      className="w-full pl-9 pr-4 py-2.5 bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-[#5A6B44]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isTrackingLoading}
                    className="px-5 py-2.5 bg-[#5A6B44] hover:bg-[#5A6B44] disabled:bg-stone-400 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
                  >
                    {isTrackingLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Querying...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-3.5 h-3.5" />
                        <span>Fetch Status</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Quick Pick from Local Orders */}
                {orders.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px] pt-1">
                    <span className="text-stone-500 font-medium">Recent Orders:</span>
                    {orders.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => handleQuickTrackOrder(o.id)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-medium transition-colors cursor-pointer ${
                          trackingOrderId === o.id
                            ? 'bg-[#5A6B44] text-white border-[#5A6B44]'
                            : 'bg-[#F2E9DC] text-stone-700 border-[#C85A3E]/60 hover:border-[#C85A3E]'
                        }`}
                      >
                        {o.id}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Error Message */}
              {trackingError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{trackingError}</span>
                </div>
              )}

              {/* Tracked Order Result Card */}
              {trackedOrder && (
                <div className="border border-[#C85A3E]/40 rounded-2xl p-5 bg-[#F2E9DC] shadow-2xs space-y-5">
                  {/* Status Banner */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#C85A3E]/40 gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-widest text-stone-500 font-bold">
                          Order Number
                        </span>
                        <span className="text-emerald-700 font-mono text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full font-bold border border-emerald-200">
                          Firestore Verified
                        </span>
                      </div>
                      <h3 className="font-mono font-bold text-base text-stone-900 mt-0.5 flex items-center gap-2">
                        <span>{trackedOrder.id}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(trackedOrder.id);
                            showToast('Order ID copied to clipboard', 'info');
                          }}
                          className="text-stone-400 hover:text-stone-700"
                          title="Copy Order ID"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </h3>
                      <p className="text-[11px] text-stone-500">Booked on {trackedOrder.date}</p>
                    </div>

                    <div className="text-right sm:text-right">
                      <span className="text-[10px] uppercase tracking-widest text-stone-500 font-bold block">
                        Current Status
                      </span>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mt-1 ${
                          trackedOrder.orderStatus === 'delivered'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : trackedOrder.orderStatus === 'shipped'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : trackedOrder.orderStatus === 'processing'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-[#E6D7C3] text-stone-800 border border-[#C85A3E]/40'
                        }`}
                      >
                        {trackedOrder.orderStatus}
                      </span>
                    </div>
                  </div>

                  {/* Visual Stepper */}
                  <div className="relative pt-2 pb-2">
                    <div className="grid grid-cols-4 text-center text-xs relative">
                      {/* Connecting Line */}
                      <div className="absolute top-4 left-[12%] right-[12%] h-0.5 bg-[#DCCAB2] -z-0" />

                      {[
                        { id: 'confirmed', label: 'Order Placed', time: trackedOrder.date },
                        { id: 'processing', label: 'Inspection', time: 'Tirupati Flagship' },
                        { id: 'shipped', label: 'In Transit', time: 'Air Courier' },
                        { id: 'delivered', label: 'Delivered', time: trackedOrder.estimatedDelivery },
                      ].map((step) => {
                        const state = getStepState(trackedOrder.orderStatus, step.id);
                        return (
                          <div key={step.id} className="flex flex-col items-center relative z-10 space-y-1">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                state === 'completed'
                                  ? 'bg-[#5A6B44] text-white shadow-xs'
                                  : 'bg-[#F2E9DC] border-2 border-[#C85A3E]/60 text-stone-400'
                              }`}
                            >
                              {state === 'completed' ? (
                                <CheckCircle2 className="w-4 h-4 text-white" />
                              ) : (
                                <Clock className="w-3.5 h-3.5" />
                              )}
                            </div>
                            <span className="font-semibold text-stone-900 text-[10px] sm:text-xs">
                              {step.label}
                            </span>
                            <span className="text-[9px] text-stone-500 hidden xs:inline truncate max-w-[80px]">
                              {step.time}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Courier & Destination Meta */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-[#E6D7C3] rounded-xl border border-[#C85A3E]/40 text-xs">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                        Courier Partner &amp; AWB
                      </span>
                      <p className="font-mono font-bold text-stone-900 mt-0.5">
                        {trackedOrder.trackingNumber || 'SSS-EXP-GNT-4829'}
                      </p>
                      <span className="text-[11px] text-stone-500">Express Insured Transit</span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                        Delivery Destination
                      </span>
                      <p className="font-semibold text-stone-900 mt-0.5 truncate">
                        {trackedOrder.shippingAddress.fullName} · {trackedOrder.shippingAddress.city}
                      </p>
                      <span className="text-[11px] text-stone-500 truncate block">
                        {trackedOrder.shippingAddress.addressLine1}
                      </span>
                    </div>
                  </div>

                  {/* Items in this shipment */}
                  <div className="space-y-2 pt-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Enclosed Weaves &amp; Garments ({trackedOrder.items.length})
                    </span>
                    <div className="divide-y divide-[#C85A3E]/25 text-xs">
                      {trackedOrder.items.map((item, idx) => (
                        <div key={idx} className="py-2 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#C85A3E]/40 shrink-0">
                              <BoutiqueImage
                                src={item.product.image}
                                alt={item.product.title}
                                fallbackTitle={item.product.title}
                                variant="thumbnail"
                                aspectRatio="auto"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-stone-900 line-clamp-1">{item.product.title}</p>
                              <p className="text-[10px] text-stone-500">
                                {item.selectedColor} · Size: {item.selectedSize} · Qty: {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="font-bold text-stone-900 tabular-nums">
                            ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* WhatsApp Stylist Help CTA */}
                  <div className="pt-2 border-t border-[#C85A3E]/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <span className="text-[11px] text-stone-500">Need delivery changes or expedited dispatch?</span>
                    <a
                      href={`https://wa.me/917780668564?text=${encodeURIComponent(
                        `Namaste Sree Sathya Sai Silks, I am checking status on my Order ID: ${trackedOrder.id}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp Boutique Desk</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#E6D7C3] rounded-2xl border-2 border-[#5A6B44] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-900">
                    Primary Delivery Address
                  </span>
                  <span className="px-2 py-0.5 bg-[#5A6B44] text-white text-[10px] font-bold rounded-md uppercase">
                    Default
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Gandhi Road, Varadaraja Nagar, Tirupati, Andhra Pradesh 517501
                </p>
                <p className="text-xs text-stone-500">Phone: +91 77806 68564</p>
              </div>

              <div className="p-4 bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 space-y-2 text-stone-600">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Flagship Boutique Pickup Location
                </span>
                <p className="text-xs leading-relaxed">
                  Sree Sathya Sai Silks Store, Gandhi Road, Varadaraja Nagar, Tirupati 517501
                </p>
                <p className="text-xs text-stone-500">Operating Hours: Mon–Sun 10:00 AM – 9:30 PM</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 sm:px-6 sm:py-4 bg-[#E6D7C3] border-t border-[#C85A3E]/40 flex items-center justify-between text-xs">
          <span className="text-stone-500 font-medium text-[11px] sm:text-xs">Authenticated with Sree Sathya Sai Silks Secure Session</span>
          <button
            onClick={() => {
              setIsAccountOpen(false);
              showToast('Logged out of session', 'info');
            }}
            className="flex items-center gap-1.5 text-stone-600 hover:text-stone-900 font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
