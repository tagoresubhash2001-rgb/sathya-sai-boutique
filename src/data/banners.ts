import { BannerItem } from '../types';

export const INITIAL_BANNERS: Record<string, BannerItem> = {
  shopHero: {
    id: 'banner-shop-hero',
    placement: 'shopHero',
    eyebrow: '',
    title: 'Discover the Art of Indian Ethnic Fashion',
    description: 'Explore sarees, bridal lehengas and elegant ethnic collections for every occasion. Master handlooms directly from Telugu weavers to your celebration.',
    imageDesktop: '/assets/banners/saree-pink.webp',
    imageMobile: '/assets/banners/saree-pink.webp',
    ctaText: 'Explore Collections',
    ctaLink: '#collection-grid',
    secondaryCtaText: 'Bridal Consultation',
    secondaryCtaLink: '#bridal-consultation',
    isActive: true,
    badge: 'Festive & Bridal Edit',
    accentColor: '#D4AF37',
    sortOrder: 1,
    updatedAt: '2026-10-20'
  },
  homeHero: {
    id: 'banner-home-hero',
    placement: 'homeHero',
    eyebrow: '',
    title: 'Pure Silk Sarees & Royal Bridal Couture',
    description: 'Handcrafted Kanjeevarams, Uppadas, Gadwals and bridal kalis curated by Sree Sathya Sai Silks since 1965.',
    imageDesktop: '/assets/banners/silk-fold.webp',
    imageMobile: '/assets/banners/silk-fold.webp',
    ctaText: 'Shop All Sarees',
    ctaLink: '/shop?category=sarees',
    secondaryCtaText: 'View Bridal Lehengas',
    secondaryCtaLink: '/shop?category=lehengas',
    isActive: true,
    badge: 'Flagship Collection 2026',
    accentColor: '#8B1E2D',
    sortOrder: 1,
    updatedAt: '2026-10-20'
  }
};
