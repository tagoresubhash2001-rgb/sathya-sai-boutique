import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { saveOrderToFirestore } from '../services/firebase';
import { verifyOnlinePayment, PaymentVerificationResult } from '../services/paymentService';
import { Order } from '../types';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  ShoppingBag,
  Truck,
  ExternalLink
} from 'lucide-react';

export const PaymentCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { orders, setOrders, clearCart, setIsTrackingOpen, showToast } = useCart();

  const merchantOrderId = searchParams.get('merchantOrderId') || '';
  const orderId = searchParams.get('orderId') || '';

  const [status, setStatus] = useState<'checking' | 'success' | 'failed' | 'pending_timeout'>('checking');
  const [verificationData, setVerificationData] = useState<PaymentVerificationResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const pollCountRef = useRef(0);
  const isCompleteRef = useRef(false);

  useEffect(() => {
    if (!merchantOrderId) {
      setStatus('failed');
      setErrorMessage('Missing transaction reference in callback URL.');
      return;
    }

    let intervalId: any = null;

    const checkStatus = async () => {
      pollCountRef.current += 1;
      try {
        const result = await verifyOnlinePayment(merchantOrderId);
        setVerificationData(result);

        if (result.state === 'SUCCESS') {
          isCompleteRef.current = true;
          clearInterval(intervalId);
          setStatus('success');
          handlePaymentSuccess(result);
          return;
        }

        if (result.state === 'FAILED' || result.state === 'CANCELLED' || result.state === 'EXPIRED') {
          isCompleteRef.current = true;
          clearInterval(intervalId);
          setStatus('failed');
          setErrorMessage(result.error || 'Payment was declined or cancelled at the gateway.');
          return;
        }

        // After 15 polling attempts (approx 30 seconds), if still pending:
        if (pollCountRef.current >= 15) {
          clearInterval(intervalId);
          setStatus('pending_timeout');
        }
      } catch (err: any) {
        if (pollCountRef.current >= 15) {
          clearInterval(intervalId);
          setStatus('pending_timeout');
        }
      }
    };

    // Immediate first check
    checkStatus();

    // Poll every 2 seconds
    intervalId = setInterval(() => {
      if (!isCompleteRef.current) {
        checkStatus();
      }
    }, 2000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [merchantOrderId]);

  const handlePaymentSuccess = (result: PaymentVerificationResult) => {
    try {
      const savedOrdersRaw = localStorage.getItem('sss_orders');
      let currentOrders: Order[] = savedOrdersRaw ? JSON.parse(savedOrdersRaw) : orders;

      // Find matched pending order
      const targetOrderId = result.orderId || orderId;
      let matchedIndex = currentOrders.findIndex((o) => o.id === targetOrderId);

      if (matchedIndex > -1) {
        const updatedOrder: Order = {
          ...currentOrders[matchedIndex],
          paymentStatus: 'paid',
          orderStatus: 'confirmed',
          phonePe: {
            merchantTransactionId: result.merchantOrderId,
            phonePeTransactionId: result.phonePeTransactionId || '',
            amount: result.amount || currentOrders[matchedIndex].total,
            status: 'PAYMENT_SUCCESS',
            paymentState: 'SUCCESS',
            paymentInstrument: {
              type: (result.paymentMode as any) || 'UPI_INTENT',
              utr: result.utr,
            },
            initiatedAt: currentOrders[matchedIndex].date,
            completedAt: new Date().toISOString(),
            recheckCount: pollCountRef.current,
            verifiedByServer: true,
          },
        };

        currentOrders[matchedIndex] = updatedOrder;
        setOrders([...currentOrders]);
        localStorage.setItem('sss_orders', JSON.stringify(currentOrders));
        saveOrderToFirestore(updatedOrder).catch((e) => console.warn('Firestore sync failed:', e));
        setConfirmedOrder(updatedOrder);
      }

      // Clear bag on confirmed payment
      clearCart();
      showToast('Payment confirmed successfully via Razorpay!', 'success');
    } catch (err) {
      console.warn('Error saving confirmed order:', err);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#F3E9DC] flex items-center justify-center p-4 sm:p-8">
      <div className="bg-[#FBF6EF] max-w-xl w-full rounded-3xl shadow-xl border border-[#9F263E]/40 p-6 sm:p-10 text-center animate-in fade-in duration-300">
        {/* 1. CHECKING STATUS */}
        {status === 'checking' && (
          <div className="space-y-6 py-8">
            <div className="relative w-20 h-20 mx-auto">
              <div className="w-20 h-20 border-4 border-[#9F263E]/40 border-t-[#8B1E2D] rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center text-[#173F35]">
                <ShieldCheck className="w-8 h-8" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-bold text-stone-900">
                Verifying Payment
              </h2>
              <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
                Confirming your payment securely with Razorpay. Please do not refresh or press back.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 bg-[#F3E9DC] text-stone-600 px-3 py-1.5 rounded-full text-xs font-mono">
              <span>Order Ref: {orderId || merchantOrderId}</span>
            </div>
          </div>
        )}

        {/* 2. SUCCESS CONFIRMATION */}
        {status === 'success' && (
          <div className="space-y-6 py-4 animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-emerald-50 border-2 border-emerald-500 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-sm">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-800 bg-emerald-100/80 px-3 py-1 rounded-full border border-emerald-300">
                Payment Verified &amp; Confirmed
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 pt-1">
                Thank You for Your Order!
              </h2>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Your payment has been successfully received via Razorpay. Our team in Tirupati is now preparing your order.
              </p>
            </div>

            {/* Transaction Receipt Card */}
            <div className="bg-[#F3E9DC] border border-[#9F263E]/40 rounded-2xl p-5 text-left text-xs space-y-2.5">
              <div className="flex justify-between border-b border-[#9F263E]/40 pb-2">
                <span className="text-stone-500">Order Reference</span>
                <span className="font-mono font-bold text-stone-900">{orderId || confirmedOrder?.id}</span>
              </div>
              <div className="flex justify-between border-b border-[#9F263E]/40 pb-2">
                <span className="text-stone-500">Amount Paid</span>
                <span className="font-bold text-stone-900 font-numeric">
                  ₹{(verificationData?.amount || confirmedOrder?.total || 0).toLocaleString('en-IN')}
                </span>
              </div>
              {verificationData?.phonePeTransactionId && (
                <div className="flex justify-between border-b border-[#9F263E]/40 pb-2">
                  <span className="text-stone-500">Razorpay Payment ID</span>
                  <span className="font-mono text-purple-900 font-semibold">{verificationData.phonePeTransactionId}</span>
                </div>
              )}
              {verificationData?.utr && (
                <div className="flex justify-between border-b border-[#9F263E]/40 pb-2">
                  <span className="text-stone-500">Bank UTR Reference</span>
                  <span className="font-mono font-bold text-emerald-800">{verificationData.utr}</span>
                </div>
              )}
              <div className="flex justify-between text-[11px] text-stone-500 pt-1">
                <span>Payment Mode</span>
                <span className="font-semibold text-stone-700">{verificationData?.paymentMode || 'Official UPI / Gateway'}</span>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  navigate('/');
                  setIsTrackingOpen(true);
                }}
                className="flex-1 py-3 px-5 bg-[#171719] hover:bg-[#171719] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <Truck className="w-4 h-4" />
                <span>Track Your Order</span>
              </button>

              <Link
                to="/shop"
                className="flex-1 py-3 px-5 bg-[#FBF6EF] border border-[#9F263E]/60 hover:border-[#171719] text-stone-800 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Continue Shopping</span>
              </Link>
            </div>
          </div>
        )}

        {/* 3. FAILED STATE */}
        {status === 'failed' && (
          <div className="space-y-6 py-6 animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-rose-50 border-2 border-rose-400 rounded-full flex items-center justify-center mx-auto text-rose-600 shadow-sm">
              <XCircle className="w-12 h-12" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-rose-800 bg-rose-100 px-3 py-1 rounded-full border border-rose-200">
                Payment Not Completed
              </span>
              <h2 className="font-serif text-2xl font-bold text-stone-900 pt-1">
                Transaction Was Not Completed
              </h2>
              <p className="text-xs text-stone-600 max-w-sm mx-auto">
                {errorMessage || 'Your payment was not completed or was cancelled. If any amount was debited, it will be automatically refunded by your bank within 24-48 hours.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/shop"
                className="flex-1 py-3 px-5 bg-[#171719] hover:bg-[#171719] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry from Shop</span>
              </Link>

              <a
                href="https://wa.me/917780668564"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-5 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
              >
                <span>Help on WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* 4. PENDING TIMEOUT */}
        {status === 'pending_timeout' && (
          <div className="space-y-6 py-6 animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-amber-50 border-2 border-amber-400 rounded-full flex items-center justify-center mx-auto text-amber-600 shadow-sm">
              <Clock className="w-12 h-12" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-200">
                Payment Pending Bank Confirmation
              </span>
              <h2 className="font-serif text-2xl font-bold text-stone-900 pt-1">
                Transaction in Progress
              </h2>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Your payment is currently being processed by your bank and Razorpay. Once the gateway confirms settlement, your order will update to confirmed automatically.
              </p>
            </div>

            <div className="bg-[#F3E9DC] border border-[#9F263E]/40 rounded-2xl p-4 text-xs font-mono text-stone-700">
              Reference: {orderId || merchantOrderId}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 py-3 px-5 bg-[#171719] hover:bg-[#171719] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Re-Check Status</span>
              </button>

              <Link
                to="/shop"
                className="flex-1 py-3 px-5 bg-[#FBF6EF] border border-[#9F263E]/60 hover:border-[#171719] text-stone-800 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
              >
                <span>Return to Store</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
