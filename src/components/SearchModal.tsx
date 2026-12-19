import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Search, X, ArrowRight, Eye } from 'lucide-react';
import { BoutiqueImage } from './shared/BoutiqueImage';

export const SearchModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    products,
    isSearchOpen,
    setIsSearchOpen,
    setSelectedProduct,
  } = useCart();

  const [query, setQuery] = useState('');

  const quickPicks = [
    'Kanjeevaram Silk',
    'Banarasi Kadwa',
    'Velvet Lehenga',
    'Chanderi Anarkali',
    'Organza Floral',
    'Temple Jewellery',
  ];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => {
      return (
        p.title.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.workType.toLowerCase().includes(q) ||
        p.occasion.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });
  }, [products, query]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-start justify-center p-4 sm:p-6 animate-in fade-in pt-16 sm:pt-24">
      <div className="bg-[#FBF6EF] max-w-2xl w-full rounded-3xl shadow-2xl border border-[#9F263E]/40 overflow-hidden relative">
        {/* Search Input Bar */}
        <div className="p-4 sm:p-5 border-b border-[#9F263E]/40 bg-[#F3E9DC] flex items-center gap-3">
          <Search className="w-5 h-5 text-stone-500 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sarees, lehengas, kurtis, fabrics, or SKU..."
            className="flex-1 text-sm bg-transparent border-none text-stone-900 placeholder-stone-400 focus:outline-hidden"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="px-4 py-1.5 border border-[#9F263E]/60 text-stone-700 hover:bg-[#EADDCB] text-xs uppercase tracking-wider font-semibold rounded-full cursor-pointer"
          >
            Close
          </button>
        </div>

        {/* Quick Picks when query is empty */}
        {!query && (
          <div className="p-6 space-y-4">
            <span className="text-xs uppercase tracking-wider text-stone-500 font-semibold block">
              Popular Curation Searches
            </span>
            <div className="flex flex-wrap gap-2">
              {quickPicks.map((pick) => (
                <button
                  key={pick}
                  onClick={() => setQuery(pick)}
                  className="px-4 py-2 bg-[#F3E9DC] hover:bg-[#EFE8DC] border border-[#9F263E]/40 text-stone-800 text-xs font-medium rounded-full transition-colors cursor-pointer"
                >
                  {pick}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results */}
        {query && (
          <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-5">
            <div className="text-xs text-stone-500 mb-3 flex justify-between items-center">
              <span>
                Found <strong>{results.length}</strong> matching creations
              </span>
            </div>

            {results.length === 0 ? (
              <div className="text-center py-12 text-stone-500 space-y-2">
                <p className="text-sm font-serif">No boutique pieces matched "{query}"</p>
                <p className="text-xs text-stone-400">
                  Try searching for "silk", "lehenga", "anarkali", or "crimson".
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {results.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      setIsSearchOpen(false);
                      navigate(`/product/${product.slug || product.id}`);
                    }}
                    className="flex items-center gap-4 p-3 border border-[#9F263E]/25 hover:border-[#9F263E]/60 bg-[#F3E9DC] hover:bg-[#FBF6EF] rounded-2xl cursor-pointer transition-all group"
                  >
                    <div className="w-14 h-18 rounded-xl bg-[#EADDCB] shrink-0 overflow-hidden border border-[#9F263E]/40 aspect-[3/4]">
                      <BoutiqueImage
                        src={product.image}
                        alt={product.title}
                        fallbackTitle={product.title}
                        fallbackCategory={product.categoryLabel}
                        fallbackSku={product.sku}
                        variant="thumbnail"
                        aspectRatio="3/4"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] text-stone-500 uppercase tracking-wider">
                        {product.categoryLabel} · {product.fabric}
                      </div>
                      <h4 className="text-xs font-serif font-bold text-stone-900 group-hover:text-[#6E1724] truncate">
                        {product.title}
                      </h4>
                      <div className="text-xs font-semibold text-stone-900 mt-0.5">
                        ₹{product.price.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-stone-900 shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
