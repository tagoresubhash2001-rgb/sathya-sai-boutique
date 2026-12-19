import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { BoutiqueImage } from './shared/BoutiqueImage';

interface ShopByCategoryProps {
  placement?: 'home' | 'shop';
  selectedCategoryId?: string;
  onSelectCategory?: (categoryId: string) => void;
  title?: string;
  subtitle?: string;
}

export const ShopByCategory: React.FC<ShopByCategoryProps> = ({
  placement = 'shop',
  selectedCategoryId,
  onSelectCategory,
  title,
  subtitle
}) => {
  const navigate = useNavigate();
  const { categories, activeCategoryFilter, setActiveCategoryFilter } = useCart();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Filter active categories for this placement
  const visibleCategories = categories
    .filter((cat) => cat.isActive && (placement === 'home' ? cat.showOnHome : cat.showOnShop))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const currentSelected = selectedCategoryId !== undefined ? selectedCategoryId : activeCategoryFilter;

  const handleSelect = (catSlug: string) => {
    if (onSelectCategory) {
      onSelectCategory(catSlug);
    } else {
      setActiveCategoryFilter(catSlug);
      if (placement === 'home') {
        navigate(catSlug === 'all' ? '/shop' : `/shop?category=${catSlug}`);
      }
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -260 : 260;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="shop-categories-anchor"
      aria-label="Shop by Category"
      className="py-4 sm:py-6"
    >
      {/* Header */}
      <div className="flex items-end justify-between mb-4 sm:mb-6">
        <div>
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#173F35] font-bold">
            {subtitle || 'Curated Wardrobe Silhouettes'}
          </span>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-stone-900 mt-0.5">
            {title || 'Shop by Category'}
          </h2>
        </div>

        {/* Desktop / Tablet Scroll Arrows if row overflows */}
        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scroll('left')}
            aria-label="Scroll categories left"
            className="w-8 h-8 rounded-full border border-[#9F263E]/60 hover:border-[#171719] text-stone-700 hover:text-stone-950 flex items-center justify-center transition-colors cursor-pointer bg-[#FBF6EF] shadow-2xs"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            aria-label="Scroll categories right"
            className="w-8 h-8 rounded-full border border-[#9F263E]/60 hover:border-[#171719] text-stone-700 hover:text-stone-950 flex items-center justify-center transition-colors cursor-pointer bg-[#FBF6EF] shadow-2xs"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Category Discovery List: Circular BioCart-inspired cards */}
      <div
        ref={scrollContainerRef}
        role="tablist"
        aria-label="Categories"
        className="flex flex-nowrap items-start gap-4 sm:gap-6 md:gap-8 overflow-x-auto scrollbar-none pb-2 pt-1 px-1 -mx-1 overscroll-x-contain"
      >
        {/* 'All Collections' Circular Item */}
        <div
          role="tab"
          aria-selected={currentSelected === 'all'}
          tabIndex={0}
          onClick={() => handleSelect('all')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleSelect('all');
            }
          }}
          className="group flex flex-col items-center shrink-0 cursor-pointer focus:outline-hidden transition-transform duration-200"
        >
          {/* Circular Image Container */}
          <div
            className={`relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 aspect-square rounded-full p-1 transition-all duration-300 ${
              currentSelected === 'all'
                ? 'ring-3 ring-[#6E1724] ring-offset-2 scale-105'
                : 'ring-1 ring-stone-200 group-hover:ring-stone-400 group-hover:scale-103'
            }`}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#171719] flex items-center justify-center relative shadow-xs">
              <img
                src="/assets/banners/saree-pink.webp"
                alt="All Collections"
                className="w-full h-full object-cover opacity-60 group-hover:opacity-75 transition-opacity"
              />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] sm:text-xs font-bold text-white uppercase tracking-wider text-center px-1">
                All
              </span>
            </div>
            {currentSelected === 'all' && (
              <span className="absolute bottom-0 right-0 w-5 h-5 bg-[#171719] text-white rounded-full flex items-center justify-center shadow-xs">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
            )}
          </div>

          {/* Name Centered Underneath */}
          <span
            className={`mt-2.5 text-xs sm:text-sm font-semibold tracking-wide text-center transition-colors max-w-[90px] sm:max-w-[110px] truncate ${
              currentSelected === 'all'
                ? 'text-[#6E1724] font-bold'
                : 'text-stone-800 group-hover:text-stone-950'
            }`}
          >
            All Items
          </span>
          <span className="text-[10px] sm:text-[11px] text-stone-500 font-medium">
            Full Store
          </span>
        </div>

        {/* Database-Driven Circular Categories */}
        {visibleCategories.map((cat) => {
          const isSelected = currentSelected === cat.slug || currentSelected === cat.id;

          return (
            <div
              key={cat.id}
              role="tab"
              aria-selected={isSelected}
              tabIndex={0}
              onClick={() => handleSelect(cat.slug)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelect(cat.slug);
                }
              }}
              className="group flex flex-col items-center shrink-0 cursor-pointer focus:outline-hidden transition-transform duration-200"
            >
              {/* Circular Image with 1:1 aspect ratio and rounded-full */}
              <div
                className={`relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 aspect-square rounded-full p-1 transition-all duration-300 ${
                  isSelected
                    ? 'ring-3 ring-[#6E1724] ring-offset-2 scale-105'
                    : 'ring-1 ring-stone-200 group-hover:ring-[#9F263E] group-hover:scale-103'
                }`}
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-[#F3E9DC] shadow-xs relative">
                  <BoutiqueImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    fallbackTitle={cat.name}
                    variant="category-circle"
                    aspectRatio="1/1"
                    className="w-full h-full object-cover object-top group-hover:scale-108 transition-transform duration-500 ease-out"
                  />
                </div>
                {isSelected && (
                  <span className="absolute bottom-0 right-0 w-5 h-5 bg-[#171719] text-white rounded-full flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Name Centered Underneath (NEVER over the image) */}
              <span
                className={`mt-2.5 text-xs sm:text-sm font-semibold tracking-wide text-center transition-colors max-w-[90px] sm:max-w-[120px] truncate ${
                  isSelected
                    ? 'text-[#6E1724] font-bold'
                    : 'text-stone-800 group-hover:text-[#6E1724]'
                }`}
              >
                {cat.name}
              </span>

              {/* Sub-label / Item Count */}
              <span className="text-[10px] sm:text-[11px] text-stone-500 font-medium">
                {cat.countLabel || 'Designs'}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
