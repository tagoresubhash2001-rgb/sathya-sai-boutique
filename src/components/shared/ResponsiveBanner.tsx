import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export interface ResponsiveBannerProps {
  id?: string;
  badge?: string;
  title: string;
  description: string;
  imageDesktop: string;
  imageMobile?: string;
  ctaText?: string;
  ctaLink?: string;
  onCtaClick?: () => void;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  onSecondaryCtaClick?: () => void;
  breadcrumb?: {
    items: { label: string; to?: string }[];
  };
  compact?: boolean;
}

export const ResponsiveBanner: React.FC<ResponsiveBannerProps> = ({
  id,
  badge,
  title,
  description,
  imageDesktop,
  imageMobile,
  ctaText,
  ctaLink,
  onCtaClick,
  secondaryCtaText,
  secondaryCtaLink,
  onSecondaryCtaClick,
  breadcrumb,
  compact = false,
}) => {
  const { setIsEnquiryOpen } = useCart();
  const mobileImage = imageMobile || imageDesktop;

  const handleSecondaryClick = () => {
    if (onSecondaryCtaClick) {
      onSecondaryCtaClick();
    } else if (secondaryCtaLink) {
      // standard navigation handled by link if wrapper is link
    } else {
      setIsEnquiryOpen(true);
    }
  };

  return (
    <section
      id={id}
      aria-label={title}
      className={`relative w-full rounded-2xl sm:rounded-3xl lg:rounded-[2rem] overflow-hidden bg-stone-950 text-white shadow-xl my-2 sm:my-4 transition-all duration-300 ${
        compact ? 'min-h-[260px] sm:min-h-[320px]' : 'min-h-[360px] sm:min-h-[440px] lg:min-h-[480px]'
      }`}
    >
      {/* 1. Responsive Picture Art Direction */}
      <div className="absolute inset-0">
        <picture>
          <source media="(max-width: 640px)" srcSet={mobileImage} />
          <img
            src={imageDesktop}
            alt={title}
            className="w-full h-full object-cover object-center sm:object-[center_35%] transition-transform duration-700 ease-out hover:scale-102"
            loading="eager"
            referrerPolicy="no-referrer"
          />
        </picture>

        {/* 2. Multi-layer Contrast Gradient Scrims for Flawless Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/75 to-stone-950/30 sm:bg-gradient-to-r sm:from-stone-950/95 sm:via-stone-950/70 sm:to-stone-950/20" />
      </div>

      {/* 3. Text & Interaction Content */}
      <div
        className={`relative z-10 px-5 sm:px-10 lg:px-16 flex flex-col justify-center h-full max-w-3xl space-y-3.5 sm:space-y-5 ${
          compact ? 'py-8 sm:py-12' : 'py-10 sm:py-16 md:py-20'
        }`}
      >
        {/* Optional Breadcrumb inside banner or pill */}
        {badge && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#D4AF37] border border-[#D4AF37]/30 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] backdrop-blur-xs">
              {badge}
            </span>
          </div>
        )}

        {/* Main Headline */}
        <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.18] sm:leading-[1.14] tracking-tight">
          {title}
        </h1>

        {/* Supporting Description */}
        {description && (
          <p className="text-xs sm:text-base md:text-lg text-stone-200/90 font-light leading-relaxed max-w-xl">
            {description}
          </p>
        )}

        {/* Call to Actions */}
        {(ctaText || secondaryCtaText) && (
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
            {ctaText && (
              ctaLink ? (
                <Link
                  to={ctaLink}
                  onClick={onCtaClick}
                  className="px-6 sm:px-8 py-3 sm:py-3.5 bg-white text-stone-950 hover:bg-[#D4AF37] hover:text-stone-950 active:scale-95 text-xs font-bold uppercase tracking-[0.16em] rounded-full transition-all duration-200 flex items-center gap-2 shadow-md cursor-pointer shrink-0"
                >
                  <span>{ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={onCtaClick}
                  className="px-6 sm:px-8 py-3 sm:py-3.5 bg-white text-stone-950 hover:bg-[#D4AF37] hover:text-stone-950 active:scale-95 text-xs font-bold uppercase tracking-[0.16em] rounded-full transition-all duration-200 flex items-center gap-2 shadow-md cursor-pointer shrink-0"
                >
                  <span>{ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )
            )}

            {secondaryCtaText && (
              secondaryCtaLink ? (
                <Link
                  to={secondaryCtaLink}
                  onClick={handleSecondaryClick}
                  className="px-5 sm:px-7 py-3 sm:py-3.5 bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/30 text-xs font-bold uppercase tracking-[0.16em] rounded-full transition-all duration-200 backdrop-blur-xs flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{secondaryCtaText}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleSecondaryClick}
                  className="px-5 sm:px-7 py-3 sm:py-3.5 bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/30 text-xs font-bold uppercase tracking-[0.16em] rounded-full transition-all duration-200 backdrop-blur-xs flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{secondaryCtaText}</span>
                </button>
              )
            )}
          </div>
        )}
      </div>
    </section>
  );
};
