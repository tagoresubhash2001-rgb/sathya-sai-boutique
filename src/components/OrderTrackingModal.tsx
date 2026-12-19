import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { X, Search, Truck, CheckCircle2, Clock, PackageCheck, AlertCircle } from 'lucide-react';
import { BoutiqueImage } from './shared/BoutiqueImage';

export const OrderTrackingModal: React.FC = () => {
  const { isTrackingOpen, setIsTrackingOpen, orders, trackOrderFromFirestore } = useCart();
  const [searchInput, setSearchInput] = useState('SSS-2026-89421');
  const [searchedOrder, setSearchedOrder] = useState<any>(orders[0] || null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isTrackingOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const clean = searchInput.trim().toUpperCase();
    if (!clean) return;

    setIsLoading(true);
    try {
      const match = await trackOrderFromFirestore(clean);
      if (match) {
        setSearchedOrder(match);
      } else {
        setErrorMessage(`No order found matching "${searchInput}" in Firestore. Please check your Order ID.`);
        setSearchedOrder(null);
      }
    } catch {
      setErrorMessage('Could not connect to tracking service.');
    } finally {
      setIsLoading(false);
    }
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div className="bg-[#FBF6EF] max-w-2xl w-full rounded-none shadow-2xl border border-[#9F263E]/40 overflow-hidden relative space-y-6 p-6 sm:p-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#9F263E]/40 pb-4">
          <div className="flex items-center gap-2.5">
            <Truck className="w-5 h-5 text-[#173F35]" />
            <h3 className="text-xl font-serif font-semibold text-stone-900">
              Live Order & Shipment Tracking
            </h3>
          </div>
          <button
            onClick={() => setIsTrackingOpen(false)}
            className="p-1 text-stone-500 hover:text-stone-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search input */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Enter Order ID (e.g. SSS-2026-89421) or 10-digit Phone"
            className="flex-1 px-4 py-2.5 border border-[#9F263E]/60 rounded text-xs focus:outline-none focus:border-[#171719]"
          />
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#171719] hover:bg-[#6E1724] text-white text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
          >
            Track Order
          </button>
        </form>

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Searched Order Details */}
        {searchedOrder && (
          <div className="space-y-6 pt-2">
            {/* Status bar */}
            <div className="bg-[#F3E9DC] p-4 border border-[#9F263E]/40 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <span className="text-stone-500">Order ID:</span>
                <span className="font-mono font-bold text-stone-900 ml-1.5">{searchedOrder.id}</span>
              </div>
              <div>
                <span className="text-stone-500">AWB Courier:</span>
                <span className="font-mono font-bold text-stone-900 ml-1.5">
                  {searchedOrder.trackingNumber || 'Processing in Tirupati'}
                </span>
              </div>
              <div>
                <span className="text-stone-500">Status:</span>
                <span className="font-semibold uppercase text-emerald-800 ml-1.5">
                  {searchedOrder.orderStatus}
                </span>
              </div>
            </div>

            {/* Visual Stepper */}
            <div className="relative pt-4 pb-2">
              <div className="grid grid-cols-4 text-center text-xs relative">
                {/* Connecting line */}
                <div className="absolute top-4 left-[12%] right-[12%] h-0.5 bg-[#EADDCB] -z-0" />

                {[
                  { id: 'confirmed', label: 'Order Placed', time: searchedOrder.date },
                  { id: 'processing', label: 'Quality Inspected', time: 'Varadaraja Nagar Store' },
                  { id: 'shipped', label: 'In Transit', time: 'Standard Courier' },
                  { id: 'delivered', label: 'Delivered', time: searchedOrder.estimatedDelivery },
                ].map((step) => {
                  const state = getStepState(searchedOrder.orderStatus, step.id);
                  return (
                    <div key={step.id} className="flex flex-col items-center relative z-10 space-y-1.5">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                          state === 'completed'
                            ? 'bg-[#173F35] text-[#9F263E]'
                            : 'bg-[#FBF6EF] border-2 border-[#9F263E]/60 text-stone-400'
                        }`}
                      >
                        {state === 'completed' ? <CheckCircle2 className="w-5 h-5 text-[#9F263E]" /> : <Clock className="w-4 h-4" />}
                      </div>
                      <span className="font-semibold text-stone-900 text-[11px]">{step.label}</span>
                      <span className="text-[10px] text-stone-500">{step.time}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Items summary */}
            <div className="border-t border-[#9F263E]/40 pt-4 space-y-3">
              <h4 className="text-xs uppercase tracking-wider text-stone-500 font-semibold">
                Shipment Ensembles
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {searchedOrder.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between text-xs p-2 bg-[#F3E9DC] border border-[#9F263E]/25">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 overflow-hidden border border-[#9F263E]/40 shrink-0">
                        <BoutiqueImage
                          src={item.product.image}
                          alt=""
                          fallbackTitle={item.product.title}
                          variant="thumbnail"
                          aspectRatio="auto"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-serif font-semibold text-stone-900">{item.product.title}</p>
                        <p className="text-[11px] text-stone-500">
                          Qty: {item.quantity} · Size: {item.selectedSize} · Shade: {item.selectedColor}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-stone-900 tabular-nums">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery address snippet */}
            <div className="border-t border-[#9F263E]/40 pt-4 text-xs text-stone-600 flex justify-between">
              <div>
                <span className="font-semibold text-stone-800">Delivering to:</span>
                <p>
                  {searchedOrder.shippingAddress.fullName}, {searchedOrder.shippingAddress.addressLine1},{' '}
                  {searchedOrder.shippingAddress.city} - {searchedOrder.shippingAddress.pincode}
                </p>
              </div>
              <div className="text-right">
                <span className="font-semibold text-stone-800">Payment:</span>
                <p className="uppercase">{searchedOrder.paymentMethod} ({searchedOrder.paymentStatus})</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
