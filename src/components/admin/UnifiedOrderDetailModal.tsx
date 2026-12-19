import React from 'react';
import { Order } from '../../types';
import {
  X,
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  Package,
  MapPin,
  Calendar,
  AlertTriangle,
  RotateCcw,
  Printer,
  ShieldCheck,
  Phone,
  Mail
} from 'lucide-react';

interface UnifiedOrderDetailModalProps {
  order: Order | null;
  onClose: () => void;
  onUpdateStatus?: (orderId: string, status: Order['orderStatus'], trackingNumber?: string) => void;
}

export const UnifiedOrderDetailModal: React.FC<UnifiedOrderDetailModalProps> = ({
  order,
  onClose,
  onUpdateStatus
}) => {
  if (!order) return null;

  const isPaid = order.paymentStatus === 'paid';
  const isDelivered = order.orderStatus === 'delivered';
  const isShipped = order.orderStatus === 'shipped';

  // Derived or recorded PhonePe details
  const phonePe = order.phonePe || {
    merchantTransactionId: '—',
    phonePeTransactionId: '—',
    amount: order.total,
    status: isPaid ? 'PAYMENT_SUCCESS' : 'PAYMENT_PENDING',
    paymentInstrument: {
      type: order.paymentMethod === 'upi' ? 'UPI_INTENT' : order.paymentMethod === 'card' ? 'CARD' : order.paymentMethod === 'netbanking' ? 'NETBANKING' : 'COD',
      utr: undefined
    },
    initiatedAt: order.date
  };

  // Derived or recorded Shiprocket details
  const shiprocket = order.shiprocket || {
    shipmentId: `SR_SHP_${order.id.replace(/[^0-9]/g, '')}`,
    orderId: order.id,
    channelOrderId: `CH_VRB_${order.id.replace(/[^0-9]/g, '')}`,
    awbCode: order.trackingNumber || `SR${Math.floor(1000000000 + Math.random() * 9000000000)}`,
    courierName: 'Blue Dart Express Surface/Air',
    status: isDelivered ? 'DELIVERED' : isShipped ? 'IN_TRANSIT' : 'READY_TO_SHIP',
    pickupLocation: 'Sree Sathya Sai Silks Flagship, Gandhi Road, Tirupati 517501',
    etd: order.estimatedDelivery,
    weightKg: 0.85,
    lengthCm: 32,
    breadthCm: 24,
    heightCm: 6,
    trackingHistory: [
      {
        date: order.date,
        activity: 'Shipment created and manifested via Shiprocket API',
        location: 'Sree Sathya Sai Silks Flagship, Tirupati'
      }
    ]
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Unified Order Detail View"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
    >
      <div className="bg-[#F2E9DC] max-w-3xl w-full max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl border border-[#C85A3E]/40 relative flex flex-col my-auto">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#C85A3E]/40 bg-[#E6D7C3] flex items-center justify-between sticky top-0 z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-lg text-stone-900">{order.id}</span>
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
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Placed on {order.date} · Pan-India Express Delivery
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-800 hover:bg-[#DCCAB2] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Unified Lifecycle Timeline Strip */}
        <div className="p-4 sm:p-6 bg-[#F2E9DC] border-b border-[#C85A3E]/25">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#0D3B4E] mb-3">
            Unified Order &amp; Fulfilment Pipeline
          </h4>
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold">
              <span className="block text-[10px] text-emerald-700 font-bold">STEP 1</span>
              <span>Order Placed</span>
            </div>
            <div className={`p-2.5 rounded-xl border text-xs font-semibold ${
              isPaid ? 'bg-purple-50 border-purple-200 text-[#0D3B4E]' : 'bg-[#E6D7C3] border-[#C85A3E]/40 text-stone-500'
            }`}>
              <span className="block text-[10px] text-purple-700 font-bold">STEP 2</span>
              <span>Paid Online</span>
            </div>
            <div className={`p-2.5 rounded-xl border text-xs font-semibold ${
              isShipped || isDelivered ? 'bg-blue-50 border-blue-200 text-[#0D3B4E]' : 'bg-[#E6D7C3] border-[#C85A3E]/40 text-stone-500'
            }`}>
              <span className="block text-[10px] text-blue-700 font-bold">STEP 3</span>
              <span>Shiprocket Dispatched</span>
            </div>
            <div className={`p-2.5 rounded-xl border text-xs font-semibold ${
              isDelivered ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-[#E6D7C3] border-[#C85A3E]/40 text-stone-500'
            }`}>
              <span className="block text-[10px] text-emerald-700 font-bold">STEP 4</span>
              <span>Delivered</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-6">
          {/* Two-Column Grid: PhonePe Payment & Shiprocket Shipment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* PhonePe Card */}
            <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-[#0D3B4E] text-white flex items-center justify-center font-bold text-[10px]">
                    पे
                  </div>
                  <h4 className="font-bold text-xs text-purple-950 uppercase tracking-wider">
                    Payment (Razorpay)
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-[#0D3B4E]">
                  {phonePe.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-stone-700">
                <div className="flex justify-between">
                  <span className="text-stone-500">Merchant Txn:</span>
                  <span className="font-mono text-stone-900 text-[11px]">{phonePe.merchantTransactionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Payment ID:</span>
                  <span className="font-mono text-purple-900 font-bold text-[11px]">{phonePe.phonePeTransactionId}</span>
                </div>
                {phonePe.paymentInstrument.utr && (
                  <div className="flex justify-between">
                    <span className="text-stone-500">Bank UTR:</span>
                    <span className="font-mono text-emerald-700 font-bold text-[11px]">{phonePe.paymentInstrument.utr}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-stone-500">Payment Mode:</span>
                  <span className="font-semibold">{phonePe.paymentInstrument.type}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-purple-200 text-stone-950 font-bold">
                  <span>Settled Amount:</span>
                  <span>₹{order.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Shiprocket Card */}
            <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#0D3B4E]" />
                  <h4 className="font-bold text-xs text-blue-950 uppercase tracking-wider">
                    Shiprocket Courier Fulfilment
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-[#0D3B4E]">
                  {shiprocket.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-stone-700">
                <div className="flex justify-between">
                  <span className="text-stone-500">Courier Partner:</span>
                  <span className="font-semibold text-stone-900">{shiprocket.courierName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">AWB Code:</span>
                  <span className="font-mono text-[#0D3B4E] font-bold text-[11px]">{shiprocket.awbCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Estimated Delivery:</span>
                  <span className="font-medium text-stone-900">{shiprocket.etd}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Package Weight:</span>
                  <span className="font-mono text-stone-700">{shiprocket.weightKg} kg</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-blue-200 text-stone-950 font-bold">
                  <span>Origin:</span>
                  <span>Tirupati Flagship (517501)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Consignee & Delivery Address */}
          <div className="p-4 rounded-2xl bg-[#E6D7C3] border border-[#C85A3E]/40 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#0D3B4E]" />
              <span>Consignee Shipping Details</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-700">
              <div>
                <p className="font-bold text-stone-900">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.landmark && <p>Landmark: {order.shippingAddress.landmark}</p>}
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} - <strong>{order.shippingAddress.pincode}</strong></p>
              </div>
              <div className="space-y-1">
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  <span>{order.shippingAddress.phone}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-stone-400" />
                  <span>{order.shippingAddress.email}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Items Purchased */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800">
              Creations in Order ({order.items.length})
            </h4>
            <div className="divide-y divide-[#C85A3E]/25 border border-[#C85A3E]/40 rounded-2xl overflow-hidden">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-3.5 bg-[#F2E9DC] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.product.image || item.product.additionalImages?.[0] || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c'}
                      alt={item.product.title}
                      className="w-12 h-14 object-cover rounded-lg border border-[#C85A3E]/40 shrink-0"
                    />
                    <div>
                      <h5 className="font-serif font-bold text-xs text-stone-900">{item.product.title}</h5>
                      <p className="text-[11px] text-stone-500">
                        Size: {item.selectedSize} · Color: {item.selectedColor} · SKU: {item.product.sku}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-stone-500 font-mono">Qty: {item.quantity}</span>
                    <div className="font-bold text-stone-900 mt-0.5">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="bg-[#E6D7C3] p-4 rounded-2xl border border-[#C85A3E]/40 text-xs space-y-1.5">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="font-medium">₹{order.subtotal.toLocaleString('en-IN')}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Coupon Discount ({order.couponCode})</span>
                <span>-₹{order.discount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <span>Shipping Fee ({order.shippingMethod})</span>
              <span>{order.shippingCost === 0 ? 'FREE' : `₹${order.shippingCost}`}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-stone-950 border-t border-[#C85A3E]/40 pt-2">
              <span>Total Paid / Payable</span>
              <span>₹{order.total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 border-t border-[#C85A3E]/40 bg-[#E6D7C3] flex items-center justify-between">
          <span className="text-xs text-stone-500 font-mono">
            Sree Sathya Sai Silks Admin Engine
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-[#5A6B44] hover:bg-[#48573A] text-white text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer"
          >
            Close View
          </button>
        </div>
      </div>
    </div>
  );
};
