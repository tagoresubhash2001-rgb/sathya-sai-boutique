import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import { ArrowRight, Sparkles } from 'lucide-react';

interface RelatedProductsProps {
  currentProduct: Product;
  allProducts: Product[];
  maxItems?: number;
}

export const RelatedProducts: React.FC<RelatedProductsProps> = ({
  currentProduct,
  allProducts,
  maxItems = 4,
}) => {
  // Score and rank related products based on category, fabric, price range, and collection
  const scoredProducts = React.useMemo(() => {
    return allProducts
      .filter((p) => p.id !== currentProduct.id)
      .map((p) => {
        let score = 0;

        // Same category is highest priority (+50)
        if (p.category.toLowerCase() === currentProduct.category.toLowerCase()) {
          score += 50;
        }

        // Subcategory similarity (+25)
        if (
          currentProduct.subCategory &&
          p.subCategory &&
          p.subCategory.toLowerCase() === currentProduct.subCategory.toLowerCase()
        ) {
          score += 25;
        }

        // Fabric match (+20)
        const curFabric = currentProduct.fabric.toLowerCase();
        const pFabric = p.fabric.toLowerCase();
        if (
          (curFabric.includes('silk') && pFabric.includes('silk')) ||
          (curFabric.includes('cotton') && pFabric.includes('cotton')) ||
          (curFabric.includes('georgette') && pFabric.includes('georgette'))
        ) {
          score += 20;
        }

        // Price bracket similarity (+15 if within 30% price range)
        const priceDiffRatio = Math.abs(p.price - currentProduct.price) / (currentProduct.price || 1);
        if (priceDiffRatio <= 0.3) {
          score += 15;
        }

        // Collection match (+10)
        if (p.collection && p.collection === currentProduct.collection) {
          score += 10;
        }

        // In-stock boost (+5)
        if (p.inStock && p.stockCount > 0) {
          score += 5;
        }

        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, maxItems)
      .map((entry) => entry.product);
  }, [currentProduct, allProducts, maxItems]);

  if (scoredProducts.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="related-creations-heading"
      className="pt-10 sm:pt-14 border-t border-stone-200/90"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 pb-3 border-b border-stone-100 gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-widest text-[#8B6B3D] font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curated Pairings &amp; Similar Silhouettes</span>
          </div>
          <h2
            id="related-creations-heading"
            className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-stone-900 mt-1"
          >
            You May Also Admire
          </h2>
        </div>

        <Link
          to={`/shop?category=${currentProduct.category}`}
          className="text-xs font-semibold uppercase tracking-wider text-stone-800 hover:text-[#8B1E2D] flex items-center gap-1.5 transition-colors cursor-pointer py-1"
        >
          <span>View More in {currentProduct.categoryLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
        {scoredProducts.map((rel, idx) => (
          <ProductCard key={rel.id} product={rel} priority={idx < 2} />
        ))}
      </div>
    </section>
  );
};
