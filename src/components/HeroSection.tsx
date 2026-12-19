import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Tag,
  Pause,
  Play
} from 'lucide-react';

interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  category: string;
  ctaText: string;
  imageDesktop: string;
  imageMobile: string;
  accentColor: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'sarees-heritage',
    badge: 'Festive Edit · Pure Silks',
    title: 'Pure Silk Sarees & Bridal Muhurtham Weaves',
    subtitle:
      'Silk sarees for weddings, festivals and every family celebration — from Sree Sathya Sai Silks, Tirupati, since 1965.',
    category: 'sarees',
    ctaText: 'Explore Pure Silks',
    imageDesktop: '/assets/banners/saree-pink.webp',
    imageMobile: '/assets/banners/saree-pink.webp',
    accentColor: '#D4AF37'
  },
  {
    id: 'wedding-silks',
    badge: 'Wedding Collection',
    title: 'Wedding Silks for Every Muhurtham',
    subtitle:
      'Rich zari borders and traditional weaves chosen for brides and their families.',
    category: 'sarees',
    ctaText: 'View Silk Sarees',
    imageDesktop: '/assets/banners/silk-fold.webp',
    imageMobile: '/assets/banners/silk-fold.webp',
    accentColor: '#E8D8C4'
  },
  {
    id: 'festive-sarees',
    badge: 'Festive Edit',
    title: 'Festive & Fancy Sarees',
    subtitle:
      'Light, elegant sarees for festivals, functions and everyday celebrations.',
    category: 'fancy-sarees',
    ctaText: 'Shop Festive Sarees',
    imageDesktop: '/assets/banners/saree-purple.webp',
    imageMobile: '/assets/banners/saree-purple.webp',
    accentColor: '#D4AF37'
  }
];

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveCategoryFilter, setIsEnquiryOpen, banners } = useCart();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Allow home hero banner from the banner-management system to customize the primary slide
  const homeBanner = banners?.homeHero;
  const activeSlides: HeroSlide[] = HERO_SLIDES.map((slide, index) => {
    if (index === 0 && homeBanner && homeBanner.isActive) {
      return {
        ...slide,
        title: homeBanner.title || slide.title,
        subtitle: homeBanner.description || slide.subtitle,
        ctaText: homeBanner.ctaText || slide.ctaText,
        imageDesktop: homeBanner.imageDesktop || slide.imageDesktop,
        imageMobile: homeBanner.imageMobile || slide.imageMobile
      };
    }
    return slide;
  });

  const slideCount = activeSlides.length;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  // Autoplay handler (5.5s interval)
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        nextSlide();
      }, 5500);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, nextSlide]);

  // Touch Swipe Handlers for mobile & tablet
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }
  };

  const handleExplore = (category: string) => {
    setActiveCategoryFilter(category);
    navigate('/shop');
  };

  const slide = activeSlides[currentSlide];

  return (
    <section
      aria-label="Featured Collection Carousel"
      className="py-3 sm:py-6 bg-[#FAF9F5] select-none"
      onMouseEnter={() => setIsPlaying(false)}
      onMouseLeave={() => setIsPlaying(true)}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Full-Width Immersive Hero Card with Soft Rounded Corners */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative rounded-2xl sm:rounded-3xl lg:rounded-[2rem] overflow-hidden bg-stone-950 text-white min-h-[360px] sm:min-h-[440px] lg:min-h-[480px] flex items-center shadow-lg transition-all"
        >
          {/* Background Images with dedicated responsive focal points */}
          <div className="absolute inset-0">
            {/* Desktop / Tablet Picture */}
            <picture>
              <source media="(max-width: 640px)" srcSet={slide.imageMobile} />
              <img
                key={slide.id}
                src={slide.imageDesktop}
                alt={slide.title}
                className="w-full h-full object-cover object-[center_20%] sm:object-[right_center] lg:object-[right_25%] transition-all duration-700 ease-out animate-in fade-in"
                loading="eager"
                referrerPolicy="no-referrer"
              />
            </picture>

            {/* Gradient Scrim: Darkens on left & bottom for text legibility without obscuring the model */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/80 to-stone-950/30 sm:bg-gradient-to-r sm:from-stone-950/95 sm:via-stone-950/70 sm:to-transparent" />
          </div>

          {/* Hero Content Container - Cinematic, clean visual hierarchy */}
          <div className="relative z-10 p-6 sm:p-12 lg:p-16 max-w-2xl space-y-4 sm:space-y-6">
            {/* Main Headline */}
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-[1.15] sm:leading-[1.12] tracking-tight">
              {slide.title}
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-base lg:text-lg text-stone-200/90 font-light leading-relaxed max-w-lg">
              {slide.subtitle}
            </p>

            {/* CTA Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2 sm:pt-4">
              <button
                type="button"
                onClick={() => handleExplore(slide.category)}
                className="px-7 sm:px-9 py-3.5 sm:py-4 bg-white text-stone-950 hover:bg-[#D4AF37] hover:text-stone-950 active:scale-95 text-xs font-bold uppercase tracking-[0.16em] rounded-full transition-all duration-200 flex items-center gap-2.5 shadow-md cursor-pointer shrink-0"
              >
                <span>{slide.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleExplore('all')}
                className="px-6 sm:px-8 py-3.5 sm:py-4 bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/30 text-xs font-bold uppercase tracking-[0.16em] rounded-full transition-all duration-200 backdrop-blur-xs cursor-pointer shrink-0"
              >
                All Collections
              </button>

              <button
                type="button"
                onClick={() => setIsEnquiryOpen(true)}
                className="px-4 py-2 text-stone-300 hover:text-white text-xs font-semibold underline underline-offset-4 transition-colors cursor-pointer"
              >
                Bridal Styling Call
              </button>
            </div>
          </div>

          {/* Slide Navigation Controls & Indicators */}
          {/* Previous / Next Arrows (min 44x44px touch targets) */}
          <div className="absolute right-4 bottom-4 sm:right-6 sm:bottom-6 z-20 flex items-center gap-2">
            {/* Play/Pause Toggle */}
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-stone-900/80 hover:bg-stone-900 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs"
              title={isPlaying ? 'Pause Autoplay' : 'Resume Autoplay'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>

            {/* Prev */}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous Slide"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-stone-900/80 hover:bg-stone-900 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Next */}
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next Slide"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-stone-900/80 hover:bg-stone-900 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Slide Indicator Dots */}
          <div
            role="tablist"
            aria-label="Hero slides"
            className="absolute left-5 sm:left-10 lg:left-16 bottom-4 sm:bottom-6 z-20 flex items-center gap-2"
          >
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={idx === currentSlide}
                aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                onClick={() => setCurrentSlide(idx)}
                className={`transition-all duration-300 rounded-full cursor-pointer h-2 ${
                  idx === currentSlide
                    ? 'w-8 bg-[#D4AF37]'
                    : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
