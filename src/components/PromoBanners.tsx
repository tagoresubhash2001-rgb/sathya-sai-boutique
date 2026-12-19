import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ArrowRight, } from 'lucide-react';

export const PromoBanners: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveCategoryFilter } = useCart();

  const handleNav = (cat: string) => {
    setActiveCategoryFilter(cat);
    navigate('/shop');
  };

  return (
    <section className="py-8 sm:py-10 bg-[#F3E9DC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Banner 1: Saree Heritage */}
          <div
            className="relative aspect-[16/9] sm:aspect-[2/1] overflow-hidden rounded-3xl bg-[#171719] border border-[#9F263E]/40 shadow-md group cursor-pointer"
            onClick={() => handleNav('sarees')}
          >
            <img
              src="/assets/banners/saree-pink.webp"
              alt="Pure Kanjeevaram Silk Sarees"
              className="w-full h-full object-cover object-[center_30%] group-hover:scale-106 transition-transform duration-700 opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent p-6 sm:p-8 lg:p-10 flex flex-col justify-center text-white">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9F263E] mb-2 flex items-center gap-1.5">
                Handloom Heritage
              </span>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-white leading-tight">
                Pure Kanjeevaram &amp; Banarasi Silks
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 mt-2 max-w-sm line-clamp-2">
                Handcrafted pure silk temple borders and tested zari direct from Telugu master artisans.
              </p>
              <div className="mt-4 sm:mt-5">
                <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F3E9DC] text-stone-900 text-xs font-semibold uppercase tracking-wider rounded-full group-hover:bg-[#9F263E] transition-all duration-200 shadow-sm">
                  <span>Explore Sarees</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>

          {/* Banner 2: Bridal Lehengas */}
          <div
            className="relative aspect-[16/9] sm:aspect-[2/1] overflow-hidden rounded-3xl bg-[#171719] border border-[#9F263E]/40 shadow-md group cursor-pointer"
            onClick={() => handleNav('lehengas')}
          >
            <img
              src="/assets/banners/silk-fold.webp"
              alt="Bridal Couture Lehengas"
              className="w-full h-full object-cover object-[center_25%] group-hover:scale-106 transition-transform duration-700 opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent p-6 sm:p-8 lg:p-10 flex flex-col justify-center text-white">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9F263E] mb-2 flex items-center gap-1.5">
                Bridal Haute Couture
              </span>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-white leading-tight">
                Velvet &amp; Raw Silk Bridal Lehengas
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 mt-2 max-w-sm line-clamp-2">
                Majestic 4.5m flare with intricate hand-zardozi and custom maggam blouse tailoring.
              </p>
              <div className="mt-4 sm:mt-5">
                <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F3E9DC] text-stone-900 text-xs font-semibold uppercase tracking-wider rounded-full group-hover:bg-[#9F263E] transition-all duration-200 shadow-sm">
                  <span>Shop Lehengas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
