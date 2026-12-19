import React, { useState } from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { Bell, CheckCircle2, Mail, Phone, Sparkles, Loader2, ShieldCheck } from 'lucide-react';

interface BackInStockFormProps {
  product: Product;
  selectedSize?: string;
  onSuccess?: () => void;
}

export const BackInStockForm: React.FC<BackInStockFormProps> = ({
  product,
  selectedSize,
  onSuccess
}) => {
  const { addBackInStockRequest } = useCart();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sizePreference, setSizePreference] = useState(selectedSize || product.sizes[0] || 'Free Size');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const ok = await addBackInStockRequest({
        productId: product.id,
        productTitle: product.title,
        productSku: product.sku,
        productImage: product.image,
        customerEmail: email.trim(),
        customerPhone: phone.trim() || undefined,
        requestedSize: sizePreference
      });

      if (ok) {
        setSubmitted(true);
        if (onSuccess) onSuccess();
      }
    } catch {
      setError('Unable to register request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-emerald-50 border border-emerald-200/90 rounded-2xl p-4 sm:p-5 text-center space-y-2 animate-in fade-in duration-300">
        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        </div>
        <h4 className="text-sm font-serif font-bold text-emerald-950">
          Priority Restock Waitlist Confirmed!
        </h4>
        <p className="text-xs text-emerald-800 max-w-sm mx-auto">
          We will email <strong className="font-semibold">{email}</strong> the exact moment our master weavers finish the next yardage of <span className="italic">"{product.title}"</span>.
        </p>
        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-medium">
          <ShieldCheck className="w-3 h-3" />
          <span>Synced with Cloud Firestore · Tirupati Flagship Alerts</span>
        </span>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] border border-[#E8D8C4] rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#8B1E2D]/10 text-[#8B1E2D] flex items-center justify-center shrink-0 mt-0.5">
          <Bell className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#8B1E2D]">
              Sold Out · Restock In Progress
            </span>
            <span className="text-[9px] px-1.5 py-0.2 bg-white text-[#8B6B3D] border border-[#E8D8C4] rounded-full font-bold">
              Priority Alert
            </span>
          </div>
          <h4 className="text-sm font-serif font-bold text-stone-900 mt-0.5">
            Email Me When Available
          </h4>
          <p className="text-xs text-stone-600 mt-0.5">
            This artisanal creation is currently woven to order. Enter your contact details below to receive instant notification when restocked.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        {/* Email Address */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-stone-700 uppercase tracking-wider block">
            Email Address *
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. yourname@example.com"
              className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-[#8B1E2D]"
              required
            />
          </div>
        </div>

        {/* Optional WhatsApp / Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-stone-700 uppercase tracking-wider block">
              WhatsApp / Mobile (Optional)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 77806 68564"
                className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-[#8B1E2D]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-stone-700 uppercase tracking-wider block">
              Preferred Size / Cut
            </label>
            <select
              value={sizePreference}
              onChange={(e) => setSizePreference(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-[#8B1E2D]"
            >
              {product.sizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="text-rose-600 text-[11px] font-medium">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 bg-stone-900 hover:bg-[#8B1E2D] disabled:bg-stone-400 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Joining Waitlist...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Notify Me When Available</span>
            </>
          )}
        </button>

        <p className="text-[10px] text-stone-500 text-center">
          No spam guarantee. You will only be contacted when this specific saree or ensemble is ready at Sree Sathya Sai Silks Tirupati.
        </p>
      </form>
    </div>
  );
};
