import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ArrowRight, Sparkles, Video, Scissors } from 'lucide-react';

export const CampaignBanner: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveCategoryFilter, setIsEnquiryOpen } = useCart();

  const handleExploreBridal = () => {
    setActiveCategoryFilter('lehengas');
    navigate('/shop');
  };

  return (
    <section className="py-16 bg-[#1C1917] text-[#FAF9F5] border-t border-b border-stone-800 relative overflow-hidden">
      <div className="absolute inset-0 bg-radial from-[#3B0D13]/40 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Visual feature with rounded corners */}
          <div className="lg:col-span-5 relative">
            <div className="aspect-[4/5] overflow-hidden rounded-3xl border border-stone-700/80 shadow-2xl relative bg-stone-900">
              <img
                src="/assets/banners/silk-fold.webp"
                alt="Sree Sathya Sai Silks Royal Muhurtham Edit"
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700 opacity-90"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-6 rounded-2xl">
                <span className="text-[11px] uppercase tracking-widest text-[#D4AF37] font-semibold">
                  Bridal Haute Couture
                </span>
                <h4 className="text-xl font-serif text-white font-semibold mt-1">
                  Emerald & Velvet Royal Trousseau
                </h4>
                <p className="text-xs text-stone-300 mt-1">
                  Handcrafted with zardozi and double can-can volume.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial narrative */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Couture Campaign · 2026</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-white leading-tight font-bold">
              The Royal Muhurtham Edit
            </h2>

            <p className="text-sm sm:text-base text-stone-300 font-light leading-relaxed max-w-xl">
              From the sacred looms of Dharmavaram to the royal kadwa workshops of Varanasi, each ensemble is a homage to centuries-old Telugu and Indian craftsmanship. We hand-select pure mulberry silks and authentic tested zari so you look majestic on your most memorable day.
            </p>

            {/* Feature Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-stone-900/80 border border-stone-800 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-semibold uppercase tracking-wider">
                  <Scissors className="w-4 h-4" />
                  <span>Custom Blouse Tailoring</span>
                </div>
                <p className="text-xs text-stone-400">
                  Maggam embroidery, deep-cut backs, and exact bespoke fit tailored at our Tirupati boutique.
                </p>
              </div>

              <div className="p-4 bg-stone-900/80 border border-stone-800 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-semibold uppercase tracking-wider">
                  <Video className="w-4 h-4" />
                  <span>Live Video Consultation</span>
                </div>
                <p className="text-xs text-stone-400">
                  Inspect the pallu shimmer and drape in high-definition over a personalized WhatsApp video call.
                </p>
              </div>
            </div>

            {/* Actions with BioCart Pill Button System */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                onClick={handleExploreBridal}
                className="px-8 py-3.5 bg-[#8B1E2D] hover:bg-[#A32335] text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-all flex items-center gap-2 shadow-lg active:scale-95 cursor-pointer"
              >
                <span>Explore Bridal Lehengas</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsEnquiryOpen(true)}
                className="px-8 py-3.5 bg-transparent hover:bg-stone-800 text-stone-200 border border-stone-600 text-xs font-medium uppercase tracking-wider rounded-full transition-colors active:scale-95 cursor-pointer"
              >
                Book Styling Consultation
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
