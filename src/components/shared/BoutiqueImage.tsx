import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Sparkles, Crown } from 'lucide-react';

export interface BoutiqueImageProps {
  src?: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: '3/4' | '4/5' | '1/1' | '16/9' | 'auto';
  fallbackTitle?: string;
  fallbackCategory?: string;
  fallbackSku?: string;
  variant?: 'product-card' | 'pdp-hero' | 'thumbnail' | 'category-circle' | 'cart-item' | 'lightbox';
  loading?: 'lazy' | 'eager';
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export const BoutiqueImage: React.FC<BoutiqueImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover object-top',
  containerClassName = '',
  aspectRatio = '3/4',
  fallbackTitle,
  fallbackCategory,
  fallbackSku,
  variant = 'product-card',
  loading,
  onClick,
}) => {
  const resolvedSrc = useMemo(() => {
    if (!src || typeof src !== 'string' || src.trim() === '') return '';
    return src.trim();
  }, [src]);

  // Determine effective loading behavior: PDP hero and lightboxes load eagerly
  const effectiveLoading: 'lazy' | 'eager' = loading || (variant === 'pdp-hero' || variant === 'lightbox' ? 'eager' : 'lazy');

  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(() => {
    return resolvedSrc ? 'loading' : 'error';
  });
  const [retryCount, setRetryCount] = useState<number>(0);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Synchronize state when src changes
  useEffect(() => {
    if (!resolvedSrc) {
      setStatus('error');
      return;
    }

    // Check if the image element is already complete in DOM or browser cache
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setStatus('loaded');
      return;
    }

    setStatus('loading');
    setRetryCount(0);
  }, [resolvedSrc]);

  // Handle successful image load
  const handleLoad = () => {
    setStatus('loaded');
  };

  // Handle image loading error with controlled retry
  const handleError = () => {
    // If the image actually loaded or has dimensions, do not treat as error
    if (imgRef.current && imgRef.current.naturalWidth > 0) {
      setStatus('loaded');
      return;
    }

    // Attempt up to 2 retries with exponential backoff before falling back
    if (retryCount < 2 && resolvedSrc) {
      const nextRetry = retryCount + 1;
      setTimeout(() => {
        setRetryCount(nextRetry);
        if (imgRef.current) {
          const separator = resolvedSrc.includes('?') ? '&' : '?';
          imgRef.current.src = `${resolvedSrc}${separator}retry=${nextRetry}`;
        }
      }, nextRetry * 600);
      return;
    }

    console.warn(`[BoutiqueImage] Failed to load image: ${resolvedSrc} (SKU: ${fallbackSku || 'N/A'})`);
    setStatus('error');
  };

  const getAspectClass = () => {
    switch (aspectRatio) {
      case '3/4':
        return 'aspect-[3/4]';
      case '4/5':
        return 'aspect-[4/5]';
      case '1/1':
        return 'aspect-square';
      case '16/9':
        return 'aspect-video';
      case 'auto':
      default:
        return '';
    }
  };

  // 1. Render Category Circle Fallback
  if (status === 'error' && variant === 'category-circle') {
    const initials = (fallbackTitle || alt || 'SSS')
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    return (
      <div
        className={`w-full h-full rounded-full bg-gradient-to-br from-[#FAF8F5] via-[#F3EDE2] to-[#E9DCBF] flex flex-col items-center justify-center p-2 text-center select-none border border-[#D4AF37]/30 shadow-inner relative overflow-hidden ${containerClassName}`}
        onClick={onClick}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#FAF8F5_20%,transparent_70%)] opacity-60 pointer-events-none" />
        <Crown className="w-4 h-4 text-[#8B6B3D] mb-1 shrink-0" />
        <span className="font-serif font-bold text-xs tracking-wider text-stone-900 leading-tight">
          {initials}
        </span>
      </div>
    );
  }

  // 2. Render Thumbnail or Cart Item Fallback
  if (status === 'error' && (variant === 'thumbnail' || variant === 'cart-item')) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#FAF8F5] via-[#F5EFE6] to-[#ECE3D4] flex flex-col items-center justify-center p-1 text-center select-none border border-stone-200/80 ${containerClassName}`}
        onClick={onClick}
      >
        <span className="font-serif text-[11px] font-bold text-[#8B1E2D] tracking-wider">SSS</span>
        <span className="text-[9px] uppercase tracking-wider text-stone-500 line-clamp-1 mt-0.5">
          {fallbackCategory || 'Silk'}
        </span>
      </div>
    );
  }

  // 3. Render Lightbox Fallback
  if (status === 'error' && variant === 'lightbox') {
    return (
      <div
        className={`w-[80vw] max-w-lg aspect-[3/4] bg-stone-900 border border-stone-800 rounded-2xl flex flex-col items-center justify-center p-8 text-center text-white shadow-2xl relative overflow-hidden ${containerClassName}`}
        onClick={onClick}
      >
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#8B1E2D] to-[#5C101B] flex items-center justify-center mb-4 shadow-lg ring-4 ring-[#D4AF37]/30">
          <Sparkles className="w-8 h-8 text-[#D4AF37]" />
        </div>
        <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
          {fallbackCategory || 'Sree Sathya Sai Silks Exclusive'}
        </span>
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-100 max-w-sm leading-snug mb-3">
          {fallbackTitle || alt}
        </h3>
        {fallbackSku && (
          <span className="text-xs text-stone-400 font-mono tracking-wider mb-4">
            SKU: {fallbackSku}
          </span>
        )}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-[11px] text-stone-300 backdrop-blur-xs">
          <span>Authentic Handcrafted Telugu Weave • Tirupati Boutique</span>
        </div>
      </div>
    );
  }

  // 4. Render Product Card & PDP Hero Fallback
  if (status === 'error') {
    return (
      <div
        className={`w-full h-full ${getAspectClass()} bg-gradient-to-br from-[#FCFAF7] via-[#F8F3EA] to-[#EFE7D8] flex flex-col items-center justify-between p-4 sm:p-5 text-center select-none relative overflow-hidden border border-stone-200/60 shadow-inner ${containerClassName}`}
        onClick={onClick}
      >
        {/* Subtle Luxury Watermark Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#8B6B3D_0.75px,transparent_0.75px)] [background-size:12px_12px] opacity-15 pointer-events-none" />

        {/* Top Emblem Row */}
        <div className="w-full flex items-center justify-between relative z-10">
          <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#8B6B3D] font-bold truncate max-w-[70%]">
            {fallbackCategory || 'Handcrafted'}
          </span>
          <div className="w-6 h-6 rounded-full bg-white/80 shadow-2xs flex items-center justify-center border border-[#D4AF37]/40">
            <Sparkles className="w-3 h-3 text-[#8B6B3D]" />
          </div>
        </div>

        {/* Centerpiece Monogram */}
        <div className="relative z-10 flex flex-col items-center justify-center my-auto py-2">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-md flex items-center justify-center border-2 border-[#D4AF37]/50 ring-4 ring-[#FAF8F5]">
            <span className="font-serif text-lg sm:text-xl font-bold tracking-widest text-[#8B1E2D]">
              SSS
            </span>
          </div>
          <span className="font-serif text-xs sm:text-sm font-semibold text-stone-800 line-clamp-2 mt-3 max-w-[85%] leading-tight">
            {fallbackTitle || alt}
          </span>
          {fallbackSku && (
            <span className="text-[10px] text-stone-500 font-mono tracking-wider mt-1">
              SKU: {fallbackSku}
            </span>
          )}
        </div>

        {/* Bottom Boutique Authenticity Ribbon */}
        <div className="w-full relative z-10 pt-2 border-t border-[#8B6B3D]/15 flex items-center justify-center">
          <span className="text-[9px] sm:text-[10px] font-medium tracking-wide text-stone-600">
            Sree Sathya Sai Silks • Tirupati
          </span>
        </div>
      </div>
    );
  }

  // 5. Normal Image Rendering with Non-Blocking Progressive Reveal
  const imgSrc = retryCount > 0
    ? (resolvedSrc.includes('?') ? `${resolvedSrc}&r=${retryCount}` : `${resolvedSrc}?r=${retryCount}`)
    : resolvedSrc;

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${containerClassName}`}
      onClick={onClick}
    >
      {/* Skeleton Shimmer (fades out as soon as image loads or is complete) */}
      {status === 'loading' && (
        <div className="absolute inset-0 bg-stone-100 flex items-center justify-center z-1 pointer-events-none transition-opacity duration-300">
          <div className="w-full h-full bg-gradient-to-r from-stone-100 via-stone-200/70 to-stone-100 animate-pulse flex items-center justify-center">
            <span className="font-serif text-stone-300 text-xs font-semibold tracking-widest select-none">
              SSS
            </span>
          </div>
        </div>
      )}

      <img
        ref={imgRef}
        key={`${resolvedSrc}-${retryCount}`}
        src={imgSrc}
        alt={alt}
        className={`${className} transition-opacity duration-300 ${status === 'loaded' ? 'opacity-100' : 'opacity-90'}`}
        loading={effectiveLoading}
        decoding="auto"
        onLoad={handleLoad}
        onError={handleError}
      />
    </div>
  );
};
