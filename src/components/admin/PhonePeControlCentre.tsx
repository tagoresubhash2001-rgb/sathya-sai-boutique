import React, { useState, useMemo } from 'react';
import { Order, PhonePePaymentRecord } from '../../types';
import { verifyOnlinePayment } from '../../services/paymentService';
import {
  CreditCard,
  CheckCircle,
  Clock,
  AlertTriangle,
  RotateCcw,
  Search,
  Filter,
  ArrowUpRight,
  ShieldCheck,
  TrendingUp,
  Receipt,
  Smartphone,
  Check,
  X,
  ExternalLink,
  Eye
} from 'lucide-react';

interface PhonePeControlCentreProps {
  orders: Order[];
  onUpdateOrder: (order: Order) => void;
  onOpenOrderDetail?: (order: Order) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const PhonePeControlCentre: React.FC<PhonePeControlCentreProps> = ({
  orders,
  onUpdateOrder,
  onOpenOrderDetail,
  showToast
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PAYMENT_SUCCESS' | 'PAYMENT_PENDING' | 'PAYMENT_ERROR' | 'REFUNDED'>('ALL');
  const [isVerifying, setIsVerifying] = useState<string | null>(null);
  const [refundModalOrder, setRefundModalOrder] = useState<Order | null>(null);
  const [refundReason, setRefundReason] = useState('Customer Request - Size/Fit Adjustment');
  const [refundAmount, setRefundAmount] = useState<number>(0);
  const [isProcessingRefund, setIsProcessingRefund] = useState(false);

  // Extract PhonePe payment records from orders (synthesize or use recorded phonePe payload)
  const phonePeTransactions = useMemo(() => {
    return orders.filter((order) => order.paymentMethod !== 'cod').map((order) => {
      if (order.phonePe) {
        return { order, phonePe: order.phonePe };
      }
      // Generate standard PhonePe ledger object for orders placed via gateway/online
      const isPaid = order.paymentStatus === 'paid';
      const record: PhonePePaymentRecord = {
        merchantTransactionId: '—',
        phonePeTransactionId: '—',
        amount: order.total,
        status: isPaid ? 'PAYMENT_SUCCESS' : 'PAYMENT_PENDING',
        paymentInstrument: {
          type: order.paymentMethod === 'upi' ? 'UPI_INTENT' : order.paymentMethod === 'card' ? 'CARD' : order.paymentMethod === 'netbanking' ? 'NETBANKING' : 'COD',
          utr: undefined
        },
        initiatedAt: order.date,
        completedAt: isPaid ? order.date : undefined,
        recheckCount: 0
      };
      return { order, phonePe: record };
    });
  }, [orders]);

  // Metrics
  const metrics = useMemo(() => {
    let successCount = 0;
    let pendingCount = 0;
    let failedCount = 0;
    let refundedCount = 0;
    let totalSuccessVolume = 0;
    let totalPendingVolume = 0;
    let totalRefundedVolume = 0;

    phonePeTransactions.forEach(({ phonePe }) => {
      if (phonePe.status === 'PAYMENT_SUCCESS') {
        successCount++;
        totalSuccessVolume += phonePe.amount;
      } else if (phonePe.status === 'PAYMENT_PENDING') {
        pendingCount++;
        totalPendingVolume += phonePe.amount;
      } else if (phonePe.status === 'PAYMENT_ERROR') {
        failedCount++;
      } else if (phonePe.status === 'REFUNDED' || phonePe.status === 'REFUND_PENDING') {
        refundedCount++;
        totalRefundedVolume += phonePe.refundAmount || phonePe.amount;
      }
    });

    const totalAttempts = phonePeTransactions.length;
    const successRate = totalAttempts > 0 ? Math.round((successCount / totalAttempts) * 100) : 100;

    return {
      totalAttempts,
      successCount,
      pendingCount,
      failedCount,
      refundedCount,
      totalSuccessVolume,
      totalPendingVolume,
      totalRefundedVolume,
      successRate
    };
  }, [phonePeTransactions]);

  // Filtered transactions
  const filteredList = useMemo(() => {
    return phonePeTransactions.filter(({ order, phonePe }) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        phonePe.merchantTransactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        phonePe.phonePeTransactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.shippingAddress.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.shippingAddress.phone.includes(searchTerm);

      if (!matchesSearch) return false;
      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'REFUNDED') {
        return phonePe.status === 'REFUNDED' || phonePe.status === 'REFUND_PENDING';
      }
      return phonePe.status === statusFilter;
    });
  }, [phonePeTransactions, searchTerm, statusFilter]);

  // Re-check payment status with the Razorpay server (real API call)
  const handleRecheckStatus = async (order: Order, currentPhonePe: PhonePePaymentRecord) => {
    const ref = currentPhonePe.merchantTransactionId;
    if (!ref || ref === '—') {
      showToast(`No Razorpay reference stored for ${order.id}. Check the Razorpay Dashboard.`, 'error');
      return;
    }
    setIsVerifying(order.id);
    try {
      const result = await verifyOnlinePayment(ref);
      if (result.success && result.state === 'SUCCESS') {
        const updatedOrder: Order = {
          ...order,
          paymentStatus: 'paid',
          phonePe: {
            ...currentPhonePe,
            phonePeTransactionId: result.phonePeTransactionId || currentPhonePe.phonePeTransactionId,
            status: 'PAYMENT_SUCCESS',
            paymentState: 'SUCCESS',
            completedAt: currentPhonePe.completedAt || new Date().toISOString(),
            recheckCount: (currentPhonePe.recheckCount || 0) + 1,
            lastRecheckAt: new Date().toLocaleTimeString('en-IN'),
            paymentInstrument: {
              ...currentPhonePe.paymentInstrument,
              type: (result.paymentMode as any) || currentPhonePe.paymentInstrument.type,
              utr: result.utr || currentPhonePe.paymentInstrument.utr,
            },
            verifiedByServer: true,
          },
        };
        onUpdateOrder(updatedOrder);
        showToast(`Razorpay confirmed payment for ${order.id}.`, 'success');
      } else {
        showToast(`Razorpay status for ${order.id}: ${result.state}${result.error ? ' — ' + result.error : ''}`, 'info');
      }
    } catch (err: any) {
      showToast(`Could not reach payment server: ${err.message}`, 'error');
    } finally {
      setIsVerifying(null);
    }
  };

  // Open refund modal
  const handleOpenRefund = (order: Order, phonePe: PhonePePaymentRecord) => {
    setRefundModalOrder(order);
    setRefundAmount(phonePe.amount);
    setRefundReason('Customer Request - Size/Fit Adjustment');
  };

  // Record a refund that was already processed in the Razorpay Dashboard
  const handleExecuteRefund = () => {
    if (!refundModalOrder) return;
    const prev: PhonePePaymentRecord = refundModalOrder.phonePe || {
      merchantTransactionId: '—',
      phonePeTransactionId: '—',
      amount: refundModalOrder.total,
      status: 'PAYMENT_SUCCESS' as const,
      paymentInstrument: { type: 'UPI_INTENT' as const },
      initiatedAt: refundModalOrder.date
    };
    const updatedOrder: Order = {
      ...refundModalOrder,
      orderStatus: 'cancelled',
      phonePe: {
        ...prev,
        status: 'REFUNDED',
        refundAmount,
        refundReason,
        refundInitiatedAt: new Date().toISOString()
      }
    };
    onUpdateOrder(updatedOrder);
    setRefundModalOrder(null);
    showToast(`Refund of ₹${refundAmount.toLocaleString('en-IN')} recorded for ${refundModalOrder.id}.`, 'success');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header with Live Status & Credentials Guard */}
      <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#C85A3E]/40">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#0D3B4E] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                ₹
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
                  <span>Online Payments (Razorpay)</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-[#0D3B4E] border border-purple-200">
                    Live
                  </span>
                </h2>
                <p className="text-xs text-stone-500">
                  Online orders paid through Razorpay. Re-check status with Razorpay; refunds are issued from the Razorpay Dashboard.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-[#0D3B4E] text-xs font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0D3B4E]" />
              <a href="https://dashboard.razorpay.com" target="_blank" rel="noreferrer" className="text-[11px] underline">Open Razorpay Dashboard</a>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Razorpay</span>
            </div>
          </div>
        </div>

        {/* 6 Key Performance Metric Tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 pt-4">
          {/* Total Transactions */}
          <div className="bg-[#E6D7C3] p-3.5 rounded-xl border border-[#C85A3E]/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
              Total Attempts
            </span>
            <p className="text-xl font-calibri font-bold text-stone-900 mt-1">
              {metrics.totalAttempts}
            </p>
            <span className="text-[10px] text-stone-500 font-medium">All payment channels</span>
          </div>

          {/* Confirmed Volume */}
          <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
              Settled Revenue
            </span>
            <p className="text-xl font-calibri font-bold text-emerald-900 mt-1">
              ₹{metrics.totalSuccessVolume.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-emerald-700 font-medium">
              <span className="font-calibri font-bold">{metrics.successCount}</span> verified payments
            </span>
          </div>

          {/* Success Rate */}
          <div className="bg-[#E6D7C3] p-3.5 rounded-xl border border-[#C85A3E]/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
              Success Rate
            </span>
            <p className="text-xl font-calibri font-bold text-stone-900 mt-1">
              {metrics.successRate}%
            </p>
            <span className="text-[10px] text-stone-500 font-medium">UPI Intent &amp; Cards</span>
          </div>

          {/* Pending Volume */}
          <div className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
              Pending Volume
            </span>
            <p className="text-xl font-calibri font-bold text-amber-900 mt-1">
              ₹{metrics.totalPendingVolume.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-amber-700 font-medium">
              <span className="font-calibri font-bold">{metrics.pendingCount}</span> awaiting capture
            </span>
          </div>

          {/* Failed Volume */}
          <div className="bg-rose-50/70 p-3.5 rounded-xl border border-rose-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 block">
              Failed Attempts
            </span>
            <p className="text-xl font-calibri font-bold text-rose-900 mt-1">
              {metrics.failedCount}
            </p>
            <span className="text-[10px] text-rose-700 font-medium">Bank declines / dropoffs</span>
          </div>

          {/* Refunds Disbursed */}
          <div className="bg-purple-50/70 p-3.5 rounded-xl border border-purple-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0D3B4E] block">
              Disbursed Refunds
            </span>
            <p className="text-xl font-calibri font-bold text-[#0D3B4E] mt-1">
              ₹{metrics.totalRefundedVolume.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-[#0D3B4E] font-medium">
              <span className="font-calibri font-bold">{metrics.refundedCount}</span> transactions returned
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-4 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Order ID, Payment ID, Customer Name, or Phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-[#0D3B4E]"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'ALL', label: 'All Txns' },
              { id: 'PAYMENT_SUCCESS', label: 'Successful' },
              { id: 'PAYMENT_PENDING', label: 'Pending' },
              { id: 'PAYMENT_ERROR', label: 'Failed' },
              { id: 'REFUNDED', label: 'Refunded' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#5A6B44] text-white shadow-2xs'
                  : 'bg-[#E6D7C3] hover:bg-[#DCCAB2] text-stone-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#C85A3E]/40 flex items-center justify-between">
          <h3 className="text-sm font-serif font-bold text-stone-900">
            Razorpay Payment Ledger ({filteredList.length} Transactions)
          </h3>
          <span className="text-[11px] text-stone-500 font-mono">
            Auto-synced with PG Webhooks
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#C85A3E]/40 bg-[#E6D7C3] text-stone-600 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Order &amp; Txn ID</th>
                <th className="py-3 px-4">Customer Details</th>
                <th className="py-3 px-4">Instrument / UTR</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C85A3E]/25">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-500 text-xs">
                    No online payments found matching "{searchTerm}".
                  </td>
                </tr>
              ) : (
                filteredList.map(({ order, phonePe }) => {
                  const isSuccess = phonePe.status === 'PAYMENT_SUCCESS';
                  const isPending = phonePe.status === 'PAYMENT_PENDING';
                  const isRefunded = phonePe.status === 'REFUNDED' || phonePe.status === 'REFUND_PENDING';

                  return (
                    <tr key={order.id} className="hover:bg-[#E6D7C3] transition-colors">
                      {/* Order & Txn */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-stone-900 flex items-center gap-1.5">
                          <span>{order.id}</span>
                          {onOpenOrderDetail && (
                            <button
                              type="button"
                              onClick={() => onOpenOrderDetail(order)}
                              className="text-stone-400 hover:text-stone-800"
                              title="View Unified Order Details"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-purple-800 font-semibold mt-0.5">
                          {phonePe.phonePeTransactionId}
                        </div>
                        <div className="font-mono text-[9px] text-stone-400">
                          Merchant: {phonePe.merchantTransactionId}
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-stone-900">
                          {order.shippingAddress.fullName}
                        </div>
                        <div className="text-[10px] text-stone-500">{order.shippingAddress.phone}</div>
                        <div className="text-[10px] text-stone-400">{order.shippingAddress.city}</div>
                      </td>

                      {/* Instrument / UTR */}
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-[#E6D7C3] text-stone-800 font-semibold text-[10px] inline-block mb-1">
                          {phonePe.paymentInstrument.type}
                        </span>
                        {phonePe.paymentInstrument.utr && (
                          <div className="text-[10px] font-mono text-emerald-800 font-medium">
                            UTR: {phonePe.paymentInstrument.utr}
                          </div>
                        )}
                        {phonePe.paymentInstrument.bankName && (
                          <div className="text-[10px] text-stone-500">{phonePe.paymentInstrument.bankName}</div>
                        )}
                        {phonePe.paymentInstrument.maskedCardNumber && (
                          <div className="text-[10px] text-stone-500">{phonePe.paymentInstrument.maskedCardNumber}</div>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4 font-bold text-stone-900 tabular-nums">
                        ₹{phonePe.amount.toLocaleString('en-IN')}
                        {phonePe.refundAmount && (
                          <div className="text-[10px] text-purple-700 font-medium">
                            -₹{phonePe.refundAmount.toLocaleString('en-IN')} refunded
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${
                            isSuccess
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : isPending
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : isRefunded
                              ? 'bg-purple-100 text-purple-800 border border-purple-200'
                              : 'bg-rose-100 text-rose-800 border border-rose-200'
                          }`}
                        >
                          {isSuccess && <CheckCircle className="w-3 h-3 text-emerald-700" />}
                          {isPending && <Clock className="w-3 h-3 text-amber-700 animate-spin" />}
                          {isRefunded && <RotateCcw className="w-3 h-3 text-purple-700" />}
                          <span>{phonePe.status.replace('_', ' ')}</span>
                        </span>
                      </td>

                      {/* Timestamp */}
                      <td className="py-3.5 px-4 text-stone-500 text-[11px] whitespace-nowrap">
                        <div>{order.date}</div>
                        {phonePe.lastRecheckAt && (
                          <div className="text-[9px] text-stone-400 font-mono">
                            Rechecked: {phonePe.lastRecheckAt}
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        {/* Status Check / Re-verify Button */}
                        <button
                          type="button"
                          onClick={() => handleRecheckStatus(order, phonePe)}
                          disabled={isVerifying === order.id}
                          className="px-2.5 py-1 bg-[#E6D7C3] hover:bg-[#DCCAB2] text-stone-800 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                          title="Re-check this payment with Razorpay"
                        >
                          <RotateCcw className={`w-3 h-3 ${isVerifying === order.id ? 'animate-spin' : ''}`} />
                          <span>{isVerifying === order.id ? 'Checking...' : 'Recheck'}</span>
                        </button>

                        {/* Refund Button for successful payments */}
                        {isSuccess && (
                          <button
                            type="button"
                            onClick={() => handleOpenRefund(order, phonePe)}
                            className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-[#0D3B4E] border border-purple-200 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer"
                            title="Record a refund issued in the Razorpay Dashboard"
                          >
                            Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PhonePe Refund Modal */}
      {refundModalOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in"
        >
          <div className="bg-[#F2E9DC] max-w-md w-full rounded-2xl p-6 shadow-2xl border border-[#C85A3E]/40 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#C85A3E]/40">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-[#0D3B4E]" />
                <h3 className="font-serif font-bold text-base text-stone-900">
                  Record Refund
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRefundModalOrder(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs text-purple-900 space-y-1">
              <p><strong>Order ID:</strong> {refundModalOrder.id}</p>
              <p><strong>Customer:</strong> {refundModalOrder.shippingAddress.fullName} ({refundModalOrder.shippingAddress.phone})</p>
              <p><strong>Original Total:</strong> ₹{refundModalOrder.total.toLocaleString('en-IN')}</p>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
              First process the refund in the{' '}
              <a href="https://dashboard.razorpay.com/app/payments" target="_blank" rel="noreferrer" className="underline font-semibold">Razorpay Dashboard</a>
              {' '}(Payments → select payment → Issue Refund). This button only records it on the order.
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                  Refund Amount (₹)
                </label>
                <input
                  type="number"
                  value={refundAmount}
                  max={refundModalOrder.total}
                  onChange={(e) => setRefundAmount(Math.min(refundModalOrder.total, Math.max(1, parseInt(e.target.value) || 0)))}
                  className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-stone-900 font-bold"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                  Reason for Refund
                </label>
                <select
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2 text-stone-900"
                >
                  <option value="Customer Request - Size/Fit Adjustment">Customer Request - Size/Fit Adjustment</option>
                  <option value="Fabric Customization Changed">Fabric Customization Changed</option>
                  <option value="Duplicate Payment Verification">Duplicate Payment Verification</option>
                  <option value="Customer Cancelled Before Dispatch">Customer Cancelled Before Dispatch</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#C85A3E]/40">
              <button
                type="button"
                onClick={() => setRefundModalOrder(null)}
                className="px-4 py-2 bg-[#E6D7C3] hover:bg-[#DCCAB2] text-stone-700 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteRefund}
                disabled={isProcessingRefund}
                className="px-5 py-2 bg-[#0D3B4E] hover:bg-[#0D3B4E] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {`Mark Refunded ₹${refundAmount.toLocaleString('en-IN')}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
