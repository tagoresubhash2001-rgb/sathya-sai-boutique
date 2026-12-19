import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useSEO } from '../hooks/useSEO';
import { ShopHeroBanner } from '../components/ShopHeroBanner';
import { ShopByCategory } from '../components/ShopByCategory';
import { ProductCard } from '../components/ProductCard';
import {
  SlidersHorizontal,
  ChevronRight,
  RotateCcw,
  Check,
  Tag,
  ShieldCheck,
  X,
  Filter
} from 'lucide-react';

export const ShopPage: React.FC = () => {
  useSEO({
    title: 'Shop All Sarees & Bridal Lehengas | Sree Sathya Sai Silks Tirupati',
    description: 'Explore authentic Telugu handloom sarees, Kanjeevarams, bridal lehengas, and designer ethnic wear from Sree Sathya Sai Silks, Varadaraja Nagar, Tirupati.'
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories, activeCategoryFilter, setActiveCategoryFilter } = useCart();

  const [activeTab, setActiveTab] = useState<'all' | 'best-seller' | 'new-arrival' | 'trending' | 'festive' | 'sale'>('all');
  const [selectedFabric, setSelectedFabric] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Sync category and collection from URL param if present
  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam) {
      setActiveCategoryFilter(catParam);
    }
    const colParam = searchParams.get('collection');
    if (colParam && ['all', 'best-seller', 'new-arrival', 'trending', 'festive', 'sale'].includes(colParam)) {
      setActiveTab(colParam as typeof activeTab);
    }
  }, [searchParams, setActiveCategoryFilter]);

  // Handle Escape key to close mobile filter drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFilterDrawerOpen) {
        setIsFilterDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFilterDrawerOpen]);

  // Body scroll lock when mobile filter drawer is open
  useEffect(() => {
    if (isFilterDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFilterDrawerOpen]);

  const handleCategoryChange = (catSlug: string) => {
    setActiveCategoryFilter(catSlug);
    if (catSlug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catSlug);
    }
    setSearchParams(searchParams);
  };

  const handleTabChange = (tabId: typeof activeTab) => {
    setActiveTab(tabId);
    if (tabId === 'all') {
      searchParams.delete('collection');
    } else {
      searchParams.set('collection', tabId);
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setActiveCategoryFilter('all');
    setActiveTab('all');
    setSelectedFabric('all');
    setSortBy('featured');
    setInStockOnly(false);
    searchParams.delete('category');
    searchParams.delete('collection');
    setSearchParams(searchParams);
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (activeCategoryFilter !== 'all') count++;
    if (activeTab !== 'all') count++;
    if (selectedFabric !== 'all') count++;
    if (inStockOnly) count++;
    if (sortBy !== 'featured') count++;
    return count;
  }, [activeCategoryFilter, activeTab, selectedFabric, inStockOnly, sortBy]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category filter
        if (activeCategoryFilter !== 'all') {
          const matchSlug = p.category.toLowerCase() === activeCategoryFilter.toLowerCase();
          const matchLabel = p.categoryLabel.toLowerCase().includes(activeCategoryFilter.toLowerCase());
          if (!matchSlug && !matchLabel) return false;
        }
        // Collection tab with verified matching logic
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
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [products, activeCategoryFilter, activeTab, selectedFabric, inStockOnly, sortBy]);

  const activeCategoryObj = categories.find(
    (c) => c.slug.toLowerCase() === activeCategoryFilter.toLowerCase() || c.id.toLowerCase() === activeCategoryFilter.toLowerCase()
  );

  return (
    <div className="min-h-screen bg-[#F3E9DC] py-4 sm:py-8 animate-in fade-in duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* 1. Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-stone-500">
          <Link to="/" className="hover:text-stone-900 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-stone-900 font-semibold">Shop All Collections</span>
          {activeCategoryFilter !== 'all' && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#173F35] font-bold capitalize">
                {activeCategoryObj?.name || activeCategoryFilter}
              </span>
            </>
          )}
        </nav>

        {/* 2. Shop Hero Campaign Banner */}
        <ShopHeroBanner
          onExploreClick={() => {
            const anchor = document.getElementById('shop-collection-anchor');
            if (anchor) {
              anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
        />

        {/* 3. Circular Shop by Category Section (BioCart inspired) */}
        <ShopByCategory
          placement="shop"
          selectedCategoryId={activeCategoryFilter}
          onSelectCategory={handleCategoryChange}
          title="Explore by Silhouette"
          subtitle="Curated Wardrobe Categories"
        />

        {/* Anchor for Smooth Scrolling from Banner CTA */}
        <div id="shop-collection-anchor" className="scroll-mt-24 pt-2">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between pb-4 sm:pb-6 border-b border-[#9F263E]/40 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] sm:text-xs uppercase tracking-widest text-[#173F35] font-bold">
                  Sree Sathya Sai Silks Catalogue
                </span>
                <span className="text-stone-300" aria-hidden="true">·</span>
                <span className="text-[10px] sm:text-xs text-stone-500">Varadaraja Nagar, Tirupati</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-stone-900 mt-1">
                {activeCategoryFilter === 'all'
                  ? 'All Handcrafted Ethnic Creations'
                  : `${activeCategoryObj?.name || activeCategoryFilter} Collection`}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl">
                Authentic Indian weaves, bridal silks, designer lehengas, and celebration ethnic wear. Showing{' '}
                <strong className="text-stone-900 tabular-nums">{filteredProducts.length}</strong> creations.
              </p>
            </div>

            {/* Mobile Filter & Sort Button */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(true)}
                className="flex-1 py-2.5 px-4 bg-[#171719] text-white rounded-full text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Filter &amp; Sort {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
              </button>

              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="py-2.5 px-3 bg-[#FBF6EF] border border-[#9F263E]/60 rounded-full text-xs text-stone-700 font-semibold"
                  title="Reset all filters"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 4. Collection Tabs and Product Filters Bar */}
        <div className="hidden md:flex bg-[#FBF6EF] rounded-2xl border border-[#9F263E]/40 p-4 shadow-2xs items-center justify-between gap-4">
          {/* Collection Sub-tabs */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            {[
              { id: 'all', label: 'All Curations' },
              { id: 'best-seller', label: 'Best Sellers' },
              { id: 'new-arrival', label: 'New Arrivals' },
              { id: 'trending', label: 'Trending' },
              { id: 'festive', label: 'Festive & Muhurtham' },
              { id: 'sale', label: 'Special Offers' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as typeof activeTab)}
                className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#171719] text-white font-semibold shadow-xs'
                    : 'text-stone-600 hover:text-stone-950 hover:bg-[#F3E9DC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right Select Dropdowns */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Fabric Filter */}
            <select
              value={selectedFabric}
              onChange={(e) => setSelectedFabric(e.target.value)}
              className="bg-[#F3E9DC] border border-[#9F263E]/60 py-1.5 px-4 rounded-full text-xs text-stone-800 font-medium focus:outline-hidden focus:border-[#9F263E] cursor-pointer"
            >
              <option value="all">All Fabrics</option>
              <option value="silk">Pure Silk / Mulberry</option>
              <option value="velvet">Velvet</option>
              <option value="chanderi">Chanderi</option>
              <option value="georgette">Georgette</option>
              <option value="cotton">Cotton / Mulmul</option>
            </select>

            {/* In-Stock Toggle */}
            <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer select-none bg-[#F3E9DC] border border-[#9F263E]/60 py-1.5 px-4 rounded-full hover:border-[#9F263E]">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#8B1E2D] rounded-xs cursor-pointer"
              />
              <span>In Stock Only</span>
            </label>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-[#F3E9DC] border border-[#9F263E]/60 py-1.5 px-4 rounded-full text-xs text-stone-800 font-medium focus:outline-hidden focus:border-[#9F263E] cursor-pointer"
            >
              <option value="featured">Featured Curations</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Customer Rating</option>
            </select>
          </div>
        </div>

        {/* Active Filter Badges Strip */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-700 pt-1">
            <span className="font-semibold text-stone-500 uppercase tracking-wider text-[10px]">
              Active Filters:
            </span>

            {activeCategoryFilter !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FBF6EF] border border-[#9F263E]/40 rounded-full text-stone-900 font-medium">
                <span>Category: {activeCategoryObj?.name || activeCategoryFilter}</span>
                <button
                  type="button"
                  onClick={() => handleCategoryChange('all')}
                  className="hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {activeTab !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FBF6EF] border border-[#9F263E]/40 rounded-full text-stone-900 font-medium">
                <span>Collection: {activeTab}</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className="hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedFabric !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FBF6EF] border border-[#9F263E]/40 rounded-full text-stone-900 font-medium">
                <span>Fabric: {selectedFabric}</span>
                <button
                  type="button"
                  onClick={() => setSelectedFabric('all')}
                  className="hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {inStockOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FBF6EF] border border-[#9F263E]/40 rounded-full text-stone-900 font-medium">
                <span>In Stock Only</span>
                <button
                  type="button"
                  onClick={() => setInStockOnly(false)}
                  className="hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[11px] text-stone-500 hover:text-stone-900 underline font-semibold ml-2 cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* 5. Product Grid: Consistent CSS Grid grid-cols-2 md:grid-cols-4 gap-6 */}
        <div id="shop-products-grid">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 sm:py-20 bg-[#FBF6EF] rounded-3xl border border-[#9F263E]/40 p-8 space-y-4 shadow-2xs">
              <Tag className="w-10 h-10 text-stone-400 mx-auto" />
              <h3 className="text-xl font-serif text-stone-800 font-semibold">
                No creations matched your current filters
              </h3>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                We update our inventory weekly with fresh handloom pieces from master weavers. Try resetting your filters to explore our full catalogue.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-6 py-2.5 text-xs font-semibold bg-[#171719] text-white uppercase tracking-wider rounded-full hover:bg-[#6E1724] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} priority={idx < 4} />
              ))}
            </div>
          )}
        </div>

        {/* 6. Additional Trust & Craftsmanship Strip */}
        <div className="mt-12 sm:mt-16 bg-[#FBF6EF] border border-[#9F263E]/40 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#FBF6EF] flex items-center justify-center text-[#173F35] shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-base sm:text-lg font-bold text-stone-900">
                Silk Mark &amp; Telugu Handloom Certified
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                Every pure silk weave from Sree Sathya Sai Silks comes tagged with genuine Silk Mark testing certification and zari authenticity. Bespoke stitching available in Tirupati.
              </p>
            </div>
          </div>
          <Link
            to="/about-us"
            className="text-xs font-semibold uppercase tracking-wider text-[#6E1724] hover:underline shrink-0"
          >
            Learn About Our Heritage &rarr;
          </Link>
        </div>
      </div>

      {/* MOBILE ACCESSIBLE FILTER & SORT BOTTOM DRAWER */}
      {isFilterDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter and Sort Creations"
          className="fixed inset-0 z-50 md:hidden flex flex-col justify-end animate-in fade-in duration-200"
        >
          {/* Backdrop */}
          <div
            onClick={() => setIsFilterDrawerOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Drawer Sheet */}
          <div className="relative z-10 w-full bg-[#F3E9DC] rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col justify-between border-t border-[#9F263E]/40 pb-safe animate-in slide-in-from-bottom duration-250">
            {/* Grab Handle */}
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto my-2.5" />

            {/* Header */}
            <div className="px-5 py-3 border-b border-[#9F263E]/40 flex items-center justify-between bg-[#FBF6EF]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-stone-800" />
                <h3 className="text-base font-serif font-bold text-stone-900">
                  Filter &amp; Sort Creations
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Filters Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Collection Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#173F35] block">
                  Curated Collection
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'all', label: 'All Curations' },
                    { id: 'best-seller', label: 'Best Sellers' },
                    { id: 'new-arrival', label: 'New Arrivals' },
                    { id: 'trending', label: 'Trending' },
                    { id: 'festive', label: 'Festive & Muhurtham' },
                    { id: 'sale', label: 'Special Offers' },
                  ].map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => handleTabChange(col.id as any)}
                      className={`py-2 px-3 text-xs font-semibold rounded-xl border text-left transition-all ${
                        activeTab === col.id
                          ? 'border-[#9F263E] bg-[#171719] text-white'
                          : 'border-[#9F263E]/40 bg-[#FBF6EF] text-stone-800'
                      }`}
                    >
                      {col.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#173F35] block">
                  Silhouette / Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleCategoryChange('all')}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border text-left transition-all ${
                      activeCategoryFilter === 'all'
                        ? 'border-[#171719] bg-[#171719] text-white'
                        : 'border-[#9F263E]/40 bg-[#FBF6EF] text-stone-800'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(cat.slug)}
                      className={`py-2 px-3 text-xs font-semibold rounded-xl border text-left transition-all truncate ${
                        activeCategoryFilter === cat.slug
                          ? 'border-[#171719] bg-[#171719] text-white'
                          : 'border-[#9F263E]/40 bg-[#FBF6EF] text-stone-800'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort By */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#173F35] block">
                  Sort Order
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'featured', label: 'Featured' },
                    { id: 'price-asc', label: 'Price: Low to High' },
                    { id: 'price-desc', label: 'Price: High to Low' },
                    { id: 'rating', label: 'Highest Rating' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSortBy(s.id as any)}
                      className={`py-2 px-3 text-xs font-semibold rounded-xl border text-left transition-all ${
                        sortBy === s.id
                          ? 'border-[#9F263E] bg-[#171719] text-white'
                          : 'border-[#9F263E]/40 bg-[#FBF6EF] text-stone-800'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fabric Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#173F35] block">
                  Fabric Type
                </label>
                <select
                  value={selectedFabric}
                  onChange={(e) => setSelectedFabric(e.target.value)}
                  className="w-full bg-[#FBF6EF] border border-[#9F263E]/60 rounded-xl p-2.5 text-xs text-stone-900"
                >
                  <option value="all">All Fabrics</option>
                  <option value="silk">Pure Silk / Mulberry</option>
                  <option value="velvet">Velvet</option>
                  <option value="chanderi">Chanderi</option>
                  <option value="georgette">Georgette</option>
                  <option value="cotton">Cotton / Mulmul</option>
                </select>
              </div>

              {/* In-Stock Toggle */}
              <div className="bg-[#FBF6EF] p-3.5 rounded-2xl border border-[#9F263E]/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-stone-900 block">In-Stock Pieces Only</span>
                  <span className="text-[11px] text-stone-500">Hide out of stock items</span>
                </div>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-5 h-5 accent-stone-900 rounded cursor-pointer"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="p-4 border-t border-[#9F263E]/40 bg-[#FBF6EF] flex items-center gap-3">
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex-1 py-3 bg-[#F3E9DC] border border-[#9F263E]/60 text-stone-900 text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-[#F3E9DC] transition-colors"
              >
                Reset All
              </button>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="flex-1 py-3 bg-[#171719] text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-[#171719] transition-colors"
              >
                Apply Filters ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
