import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import {
  User,
  Heart,
  ShoppingBag,
  Search,
  Menu,
  X,
  ChevronRight,
  Phone,
  MapPin
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    cart,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsAccountOpen,
    setIsSearchOpen,
  } = useCart();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const totalCartCount = cart.reduce((total, item) => total + item.quantity, 0);

  // Dynamic scroll detection for the floating capsule interaction
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 25);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Handle Escape key to close mobile drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      {/* 
        Apple-inspired dynamic floating navbar:
        - At the top of the page: Clean, spacious banner background, enlarged legible logo, Home & Shop primary links, Profile, Wishlist & Cart.
        - On scroll: Gracefully morphs into a compact floating capsule with restrained backdrop blur, subtle shadow, and centered actions.
      */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ease-out motion-reduce:transition-none ${
          isScrolled
            ? 'pt-2 sm:pt-3 pb-1 pointer-events-none'
            : 'pt-0 pb-0 bg-[#E6D7C3] border-b border-[#C85A3E]/40'
        }`}
      >
        <div
          className={`transition-all duration-300 ease-out motion-reduce:transition-none ${
            isScrolled
              ? 'pointer-events-auto mx-auto w-[94%] sm:w-[92%] max-w-4xl bg-white/90 backdrop-blur-xl border border-[#C85A3E]/40 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-full px-3 sm:px-5 py-1.5 sm:py-2'
              : 'pointer-events-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4'
          }`}
        >
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* LEFT: MOBILE MENU TRIGGER + ENLARGED LOGO (ASPECT RATIO PRESERVED, NO DUPLICATE WORDMARK) */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              {/* Mobile menu trigger button with 44x44px touch target */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                className="w-11 h-11 -ml-1 text-stone-700 hover:text-stone-950 md:hidden flex items-center justify-center rounded-full hover:bg-[#DCCAB2] active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44]"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* 
                Enlarged Logo Asset:
                The logo asset inherently contains the 'Sree Sathya Sai Silks' wordmark.
                We intentionally scale it up so both the illustration and wordmark are clearly readable.
                Aspect ratio is strictly preserved (1:1 circular badge), with responsive desktop/tablet/mobile sizing.
              */}
              <Link
                to="/"
                className="group flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44] rounded-full"
                aria-label="Sree Sathya Sai Silks Home"
              >
                <img
                  src="/assets/brand/logo.png"
                  alt="Sree Sathya Sai Silks"
                  className={`rounded-full object-contain aspect-square shadow-xs border border-[#C85A3E]/40 group-hover:scale-105 transition-all duration-300 ease-out motion-reduce:transition-none bg-[#F2E9DC] ${
                    isScrolled
                      ? 'w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12'
                      : 'w-12 h-12 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20'
                  }`}
                />
              </Link>
            </div>

            {/* CENTER: PRIMARY NAVIGATION (HOME & SHOP ONLY) */}
            {/* Desktop Center Navigation */}
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-6 lg:gap-8 shrink-0"
            >
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `text-xs font-bold uppercase tracking-[0.2em] transition-all relative py-1 px-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44] ${
                    isActive
                      ? isScrolled
                        ? 'bg-[#E6D7C3] text-[#5A6B44] font-extrabold shadow-2xs'
                        : 'text-[#5A6B44] font-extrabold after:content-[\'\'] after:absolute after:bottom-0 after:left-3 after:right-3 after:h-[2px] after:bg-[#5A6B44]'
                      : isScrolled
                      ? 'text-stone-700 hover:text-[#5A6B44] hover:bg-[#E6D7C3]'
                      : 'text-stone-800 hover:text-[#5A6B44] after:content-[\'\'] after:absolute after:bottom-0 after:left-3 after:right-3 after:w-0 hover:after:w-[calc(100%-1.5rem)] after:h-[2px] after:bg-[#5A6B44] after:transition-all after:duration-300'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/shop"
                className={({ isActive }) =>
                  `text-xs font-bold uppercase tracking-[0.2em] transition-all relative py-1 px-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44] ${
                    isActive
                      ? isScrolled
                        ? 'bg-[#E6D7C3] text-[#5A6B44] font-extrabold shadow-2xs'
                        : 'text-[#5A6B44] font-extrabold after:content-[\'\'] after:absolute after:bottom-0 after:left-3 after:right-3 after:h-[2px] after:bg-[#5A6B44]'
                      : isScrolled
                      ? 'text-stone-700 hover:text-[#5A6B44] hover:bg-[#E6D7C3]'
                      : 'text-stone-800 hover:text-[#5A6B44] after:content-[\'\'] after:absolute after:bottom-0 after:left-3 after:right-3 after:w-0 hover:after:w-[calc(100%-1.5rem)] after:h-[2px] after:bg-[#5A6B44] after:transition-all after:duration-300'
                  }`
                }
              >
                Shop
              </NavLink>
            </nav>

            {/* Mobile/Tablet Compact Quick Links (Home & Shop accessible right in navbar without drawer) */}
            <div className="flex md:hidden items-center gap-1 shrink-0">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'bg-[#5A6B44] text-white'
                      : 'text-stone-700 hover:text-stone-950 hover:bg-[#DCCAB2]'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/shop"
                className={({ isActive }) =>
                  `px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'bg-[#5A6B44] text-white'
                      : 'text-stone-700 hover:text-stone-950 hover:bg-[#DCCAB2]'
                  }`
                }
              >
                Shop
              </NavLink>
            </div>

            {/* RIGHT: ESSENTIAL SHOPPING & ACCOUNT CONTROLS (SEARCH, PROFILE, WISHLIST, CART) */}
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 shrink-0">
              {/* Search Button */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Search collection"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full text-stone-700 hover:text-stone-950 hover:bg-[#DCCAB2] active:scale-95 transition-all flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44]"
                title="Search collection"
              >
                <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </button>

              {/* Profile / Account Button */}
              <button
                type="button"
                onClick={() => setIsAccountOpen(true)}
                aria-label="My Account and Orders"
                className="hidden sm:flex w-10 h-10 sm:w-11 sm:h-11 rounded-full text-stone-700 hover:text-stone-950 hover:bg-[#DCCAB2] active:scale-95 transition-all items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44]"
                title="My Account & Orders"
              >
                <User className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
              </button>

              {/* Wishlist Button */}
              <button
                type="button"
                onClick={() => setIsWishlistOpen(true)}
                aria-label="Saved Wishlist"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full text-stone-700 hover:text-stone-950 hover:bg-[#DCCAB2] active:scale-95 transition-all flex items-center justify-center relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44]"
                title="Saved Wishlist"
              >
                <Heart className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 min-w-[16px] h-4 px-1 bg-[#5A6B44] text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums shadow-xs">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Shopping Cart Button */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label="Shopping Cart"
                className={`transition-all duration-200 flex items-center justify-center rounded-full bg-[#5A6B44] hover:bg-[#5A6B44] text-white shadow-xs hover:shadow active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44] ${
                  isScrolled
                    ? 'h-9 sm:h-10 px-3 sm:px-3.5 gap-1.5'
                    : 'h-10 sm:h-11 px-3.5 sm:px-4 gap-2'
                }`}
                title="Shopping Bag"
              >
                <div className="relative flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                  {totalCartCount > 0 && (
                    <span className="absolute -top-2 -right-2.5 min-w-[17px] h-[17px] px-1 bg-[#C85A3E] text-stone-950 text-[9px] font-extrabold rounded-full flex items-center justify-center tabular-nums shadow-xs">
                      {totalCartCount}
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline text-xs font-semibold tracking-wider uppercase">
                  Cart
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE ACCESSIBLE SLIDE-OVER DRAWER */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 md:hidden flex justify-start animate-in fade-in duration-200"
        >
          {/* Backdrop overlay */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#48573A]/60 backdrop-blur-xs transition-opacity"
          />

          {/* Slide-out Panel */}
          <div
            ref={mobileMenuRef}
            className="relative z-10 w-full max-w-xs bg-[#E6D7C3] h-full shadow-2xl flex flex-col justify-between border-r border-[#C85A3E]/40 pt-safe pb-safe animate-in slide-in-from-left duration-250"
          >
            {/* Header with enlarged logo and close button */}
            <div className="p-4 sm:p-5 border-b border-[#C85A3E]/40 flex items-center justify-between bg-[#F2E9DC]">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/brand/logo.png"
                  alt="Sree Sathya Sai Silks Logo"
                  className="w-12 h-12 rounded-full object-contain border border-[#C85A3E]/40 shadow-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-[#E6D7C3] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu Links */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Primary Navigation */}
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0D3B4E] px-3 mb-2">
                  Main Navigation
                </p>
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    location.pathname === '/'
                      ? 'bg-[#5A6B44] text-white font-bold'
                      : 'text-stone-800 hover:bg-[#DCCAB2]'
                  }`}
                >
                  <span>Home</span>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </Link>
                <Link
                  to="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    location.pathname === '/shop'
                      ? 'bg-[#5A6B44] text-white font-bold'
                      : 'text-stone-800 hover:bg-[#DCCAB2]'
                  }`}
                >
                  <span>Shop Collection</span>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </Link>
              </div>

              {/* Customer Account & Shortcuts */}
              <div className="space-y-1 pt-3 border-t border-[#C85A3E]/40">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0D3B4E] px-3 mb-2">
                  My Shopping
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsAccountOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-semibold text-stone-800 hover:bg-[#DCCAB2] transition-colors text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <User className="w-4 h-4 text-[#0D3B4E]" />
                    <span>My Account &amp; Orders</span>
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsWishlistOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-semibold text-stone-800 hover:bg-[#DCCAB2] transition-colors text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Heart className="w-4 h-4 text-[#0D3B4E]" />
                    <span>Saved Wishlist ({wishlist.length})</span>
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsSearchOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-xl text-sm font-semibold text-stone-800 hover:bg-[#DCCAB2] transition-colors text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Search className="w-4 h-4 text-[#0D3B4E]" />
                    <span>Search Sarees &amp; Couture</span>
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>
              </div>

              {/* Tirupati Flagship Store Direct Contact */}
              <div className="bg-[#F2E9DC] rounded-2xl p-4 border border-[#C85A3E]/40 space-y-2 text-xs">
                <div className="flex items-start gap-2 text-stone-800">
                  <MapPin className="w-4 h-4 text-[#0D3B4E] shrink-0 mt-0.5" />
                  <span>Gandhi Road, Varadaraja Nagar, Tirupati</span>
                </div>
                <div className="flex items-center gap-2 text-stone-800 pt-1">
                  <Phone className="w-4 h-4 text-[#0D3B4E] shrink-0" />
                  <a href="tel:07780668564" className="font-semibold underline hover:text-[#5A6B44]">
                    Call 077806 68564
                  </a>
                </div>
              </div>
            </div>

            {/* Footer action in mobile drawer */}
            <div className="p-4 border-t border-[#C85A3E]/40 bg-[#F2E9DC]">
              <a
                href={`https://wa.me/917780668564?text=${encodeURIComponent('Namaste Sree Sathya Sai Silks, I am browsing your online store and would like assistance.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white text-xs font-bold uppercase tracking-wider rounded-full flex items-center justify-center gap-2 transition-all shadow-xs"
              >
                <span>WhatsApp Boutique Stylist</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
