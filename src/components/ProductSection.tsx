import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ProductCard } from './ProductCard';
import { SlidersHorizontal, ArrowRight, Sparkles, RotateCcw } from 'lucide-react';

export const ProductSection: React.FC = () => {
  const navigate = useNavigate();
  const {
    products,
    activeCategoryFilter,
    setActiveCategoryFilter,
  } = useCart();

  const [activeTab, setActiveTab] = useState<'all' | 'best-seller' | 'new-arrival' | 'trending' | 'festive' | 'sale'>('all');
  const [selectedFabric, setSelectedFabric] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Filtered products for main catalog grid
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter
      if (activeCategoryFilter !== 'all' && p.category !== activeCategoryFilter) {
        return false;
      }
      // Collection filter tab with robust fallbacks
      if (activeTab !== 'all') {
        if (activeTab === 'best-seller') {
          if (p.collection !== 'best-seller' && p.rating < 4.8) return false;
        } else if (activeTab === 'new-arrival') {
          if (p.collection !== 'new-arrival' && p.badge !== 'New') return false;
        } else if (activeTab === 'trending') {
          if (p.collection !== 'trending' && (p.reviewCount || 0) < 12) return false;
        } else if (activeTab === 'festive') {
          const isFestive = p.collection === 'festive' ||
            (p.occasion && p.occasion.toLowerCase().includes('festive')) ||
            (p.subCategory && (p.subCategory.toLowerCase().includes('saree') || p.subCategory.toLowerCase().includes('bridal')));
          if (!isFestive) return false;
        } else if (activeTab === 'sale') {
          if (!p.discountPercent || p.discountPercent <= 0) return false;
        }
      }
      // Fabric filter
      if (selectedFabric !== 'all') {
        const fabricLower = p.fabric.toLowerCase();
        if (selectedFabric === 'silk' && !fabricLower.includes('silk')) return false;
        if (selectedFabric === 'velvet' && !fabricLower.includes('velvet')) return false;
        if (selectedFabric === 'chanderi' && !fabricLower.includes('chanderi')) return false;
        if (selectedFabric === 'georgette' && !fabricLower.includes('georgette')) return false;
        if (selectedFabric === 'cotton' && !fabricLower.includes('cotton')) return false;
      }
      // Stock filter
      if (inStockOnly && (!p.inStock || p.stockCount <= 0)) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [products, activeCategoryFilter, activeTab, selectedFabric, inStockOnly, sortBy]);

  // Separate list for New Arrivals
  const newArrivals = useMemo(() => {
    return products.filter((p) => p.collection === 'new-arrival' || p.badge === 'New').slice(0, 4);
  }, [products]);

  return (
    <div id="catalog-section" className="space-y-12 sm:space-y-16 py-10 sm:py-16 bg-[#FAF9F5]">
      {/* 1. SECTION HEADER */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-4 border-b border-stone-200/90 gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-wider font-bold text-[#8B6B3D]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tirupati Boutique Vault</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1">
              Handcrafted Silks &amp; Festive Creations
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Curated Kanjeevarams, bridal lehengas, and designer sets. Authentic Telugu handloom weaves.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              onClick={() => {
                setActiveCategoryFilter('all');
                navigate('/shop');
              }}
              className="text-xs font-semibold uppercase tracking-wider text-stone-800 hover:text-[#8B6B3D] flex items-center gap-1.5 transition-colors cursor-pointer py-1"
            >
              <span>Explore All Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2. COLLECTION FILTER TABS (Responsive scrollable row on mobile) */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none pb-2 sm:pb-3 mb-4 -mx-3 px-3 sm:mx-0 sm:px-0">
          {[
            { id: 'all', label: 'All Creations' },
            { id: 'best-seller', label: 'Best Sellers' },
            { id: 'new-arrival', label: 'New Arrivals' },
            { id: 'trending', label: 'Trending Silks' },
            { id: 'festive', label: 'Bridal & Festive' },
            { id: 'sale', label: 'Special Offers' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3.5 sm:px-5 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 ${
                activeTab === tab.id
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-white text-stone-700 hover:bg-stone-200/60 border border-stone-200/90'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filters and Sort Row */}
        <div className="bg-white rounded-2xl border border-stone-200/90 p-3 sm:p-4 mb-6 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-stone-500 uppercase tracking-wider font-semibold flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter:</span>
            </span>

            {/* Fabric Filter */}
            <select
              value={selectedFabric}
              onChange={(e) => setSelectedFabric(e.target.value)}
              className="bg-[#FAF9F5] border border-stone-300 py-1.5 px-3 rounded-full text-stone-800 font-medium focus:outline-hidden focus:border-stone-600 cursor-pointer"
            >
              <option value="all">All Fabrics</option>
              <option value="silk">Pure Silk / Mulberry</option>
              <option value="velvet">Velvet</option>
              <option value="chanderi">Chanderi</option>
              <option value="georgette">Georgette</option>
              <option value="cotton">Cotton / Mulmul</option>
            </select>

            {/* Stock Filter Toggle */}
            <label className="flex items-center gap-1.5 text-stone-700 cursor-pointer select-none bg-[#FAF9F5] border border-stone-300 py-1.5 px-3 rounded-full hover:border-stone-400">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-3.5 h-3.5 accent-stone-900 rounded cursor-pointer"
              />
              <span>In Stock Only</span>
            </label>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-stone-500 uppercase tracking-wider font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#FAF9F5] border border-stone-300 py-1.5 px-3 sm:px-4 rounded-full text-stone-800 font-medium focus:outline-hidden focus:border-stone-600 cursor-pointer"
            >
              <option value="featured">Featured Curations</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rating</option>
            </select>
          </div>
        </div>

        {/* 4-Column (Desktop) / 3-Column (Tablet) / 2-Column (Mobile) Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 p-8 space-y-3">
            <h3 className="text-lg font-serif text-stone-800 font-semibold">No creations matched your filters</h3>
            <p className="text-xs text-stone-500">Try switching your category or fabric filter.</p>
            <button
              onClick={() => {
                setActiveCategoryFilter('all');
                setActiveTab('all');
                setSelectedFabric('all');
                setInStockOnly(false);
              }}
              className="px-6 py-2.5 text-xs font-semibold bg-stone-900 text-white uppercase tracking-wider rounded-full hover:bg-stone-800 transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} priority={idx < 4} />
            ))}
          </div>
        )}
      </section>

      {/* 3. NEW ARRIVALS & TRENDING WEAVES (Responsive Grid) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 pb-3 border-b border-stone-200/90 gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-wider font-bold text-[#8B6B3D]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fresh Off The Looms</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1">
              New Arrivals &amp; Trending Silks
            </h2>
          </div>

          <button
            onClick={() => {
              setActiveCategoryFilter('all');
              navigate('/shop');
            }}
            className="text-xs font-semibold uppercase tracking-wider text-stone-800 hover:text-[#8B6B3D] flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer py-1"
          >
            <span>Explore All New Arrivals</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {newArrivals.map((product, idx) => (
            <ProductCard key={product.id} product={product} priority={idx < 4} />
          ))}
        </div>
      </section>
    </div>
  );
};
