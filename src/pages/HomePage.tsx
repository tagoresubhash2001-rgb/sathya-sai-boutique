import React from 'react';
import { useSEO } from '../hooks/useSEO';
import { HeroSection } from '../components/HeroSection';
import { TrustStrip } from '../components/TrustStrip';
import { ShopByCategory } from '../components/ShopByCategory';
import { ProductSection } from '../components/ProductSection';
import { PromoBanners } from '../components/PromoBanners';
import { CampaignBanner } from '../components/CampaignBanner';
import { AboutSection } from '../components/AboutSection';
import { ReviewsSection } from '../components/ReviewsSection';
import { FaqSection } from '../components/FaqSection';

export const HomePage: React.FC = () => {
  useSEO();

  return (
    <div className="space-y-0 animate-in fade-in duration-300">
      {/* 1. Full-Width Hero Fashion Composition */}
      <HeroSection />

      {/* 2. Compact Brand Trust Strip */}
      <TrustStrip />

      {/* 3. Horizontal Shop by Category Collection (BioCart Style Unified with Shop Page) */}
      <div className="bg-[#F2E9DC] border-b border-[#C85A3E]/40">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <ShopByCategory
            placement="home"
            title="Curated Ethnic Categories"
            subtitle="Shop by Silhouette"
          />
        </div>
      </div>

      {/* 4. Product Collections (Best Sellers & Full Catalog Explorer) */}
      <ProductSection />

      {/* 5. Dual Promotional Campaign Banners (BioCart Format) */}
      <PromoBanners />

      {/* 6. Haute Couture Campaign Editorial Banner */}
      <CampaignBanner />

      {/* 7. Brand Story & Tirupati Flagship Store Preview */}
      <AboutSection />

      {/* 8. Verified Customer Reviews */}
      <ReviewsSection />

      {/* 9. Frequently Asked Questions Accordion */}
      <FaqSection />
    </div>
  );
};
