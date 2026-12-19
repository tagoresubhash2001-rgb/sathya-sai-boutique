import React from 'react';
import { useCart } from '../context/CartContext';
import { ResponsiveBanner } from './shared/ResponsiveBanner';

interface ShopHeroBannerProps {
  onExploreClick?: () => void;
}

export const ShopHeroBanner: React.FC<ShopHeroBannerProps> = ({ onExploreClick }) => {
  const { banners, setIsEnquiryOpen } = useCart();
  const banner = banners.shopHero;

  if (!banner || !banner.isActive) {
    return null;
  }

  const handlePrimaryClick = () => {
    if (onExploreClick) {
      onExploreClick();
    } else {
      const target = document.getElementById('shop-collection-anchor') || document.getElementById('shop-categories-anchor') || document.getElementById('shop-products-grid');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <ResponsiveBanner
      id="shop-hero-banner"
      badge="Curated Telugu Handlooms"
      title={banner.title || 'Discover the Art of Indian Ethnic Fashion'}
      description={banner.description || 'Explore sarees, bridal lehengas and elegant ethnic collections for every occasion. Master handlooms directly from Telugu weavers to your celebration.'}
      imageDesktop={banner.imageDesktop}
      imageMobile={banner.imageMobile}
      ctaText={banner.ctaText || 'Explore Collections'}
      onCtaClick={handlePrimaryClick}
      secondaryCtaText={banner.secondaryCtaText}
      onSecondaryCtaClick={() => setIsEnquiryOpen(true)}
    />
  );
};

