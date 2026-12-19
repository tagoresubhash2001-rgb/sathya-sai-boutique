import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ArrowRight, ChevronRight, Check } from 'lucide-react';
import { BoutiqueImage } from './shared/BoutiqueImage';

export const CategorySection: React.FC = () => {
  const navigate = useNavigate();
  const { categories, setActiveCategoryFilter } = useCart();

  const handleCategorySelect = (slug: string) => {
    setActiveCategoryFilter(slug);
    navigate(`/shop?category=${slug}`);
  };

  const homeCategories = categories
    .filter((cat) => cat.isActive && cat.showOnHome)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section aria-labelledby="category-section-heading" className="py-8 sm:py-14 bg-[#F2E9DC] border-b border-[#C85A3E]/40">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-10 pb-3 border-b border-[#C85A3E]/25 gap-2">
          <div>
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#0D3B4E] font-bold">
              Shop by Silhouette
            </span>
            <h2 id="category-section-heading" className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1">
              Curated Ethnic Categories
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveCategoryFilter('all');
              navigate('/shop');
            }}
            className="text-xs font-semibold uppercase tracking-wider text-stone-800 hover:text-[#5A6B44] flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer py-1"
          >
            <span>View All Collections</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Circular Categories Row / Grid (BioCart Inspired) */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 sm:gap-6 lg:gap-8 justify-items-center">
          {homeCategories.map((cat) => (
            <div
              key={cat.id}
              role="button"
              tabIndex={0}
              onClick={() => handleCategorySelect(cat.slug)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCategorySelect(cat.slug);
                }
              }}
              className="group flex flex-col items-center cursor-pointer text-center focus:outline-hidden w-full max-w-[140px]"
            >
              {/* Circular Card with 1:1 aspect ratio and rounded-full */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 aspect-square rounded-full p-1 ring-1 ring-stone-200 group-hover:ring-2 group-hover:ring-[#5A6B44] group-hover:scale-105 transition-all duration-300 shadow-2xs">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#E6D7C3] relative">
                  <BoutiqueImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    fallbackTitle={cat.name}
                    variant="category-circle"
                    aspectRatio="1/1"
                    className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                </div>
                {cat.tag && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-[#5A6B44] text-white text-[8px] sm:text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs whitespace-nowrap">
                    {cat.tag}
                  </span>
                )}
              </div>

              {/* Category Name Centered Underneath */}
              <h3 className="mt-3 text-xs sm:text-sm font-serif font-bold text-stone-900 group-hover:text-[#5A6B44] transition-colors leading-tight truncate w-full">
                {cat.name}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-stone-500 font-medium mt-0.5">
                {cat.countLabel || 'Designs'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
