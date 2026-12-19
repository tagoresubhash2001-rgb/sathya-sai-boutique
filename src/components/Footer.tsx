import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { MapPin, Phone, Mail, Clock, ArrowRight, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const {
    setIsTrackingOpen,
    setIsEnquiryOpen,
    showToast,
    isAdminView,
    setIsAdminView,
    addSubscriber
  } = useCart();
  const [email, setEmail] = useState('');
  const [legalModalTitle, setLegalModalTitle] = useState<string | null>(null);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (addSubscriber(email)) {
      setEmail('');
    }
  };

  return (
    <footer className="bg-[#173F35] text-[#FAF9F5] border-t border-[#171719]">
      {/* 1. Shared Newsletter Signup Row */}
      <div className="border-b border-[#171719]/80 py-10 bg-black/30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left space-y-1">
              <span className="text-xs uppercase tracking-widest text-[#9F263E] font-bold">
                Stay In Touch
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
                Receive New Collection Updates &amp; Festive Previews
              </h3>
              <p className="text-xs text-stone-400">
                Subscribe to hear about fresh arrivals in traditional sarees, lehengas, and boutique announcements.
              </p>
            </div>

            <form onSubmit={handleNewsletter} className="w-full md:w-auto flex flex-col sm:flex-row max-w-md gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="bg-[#171719] border border-stone-700/80 rounded-full px-5 py-3 text-xs text-white placeholder-stone-500 focus:outline-hidden focus:border-[#9F263E] flex-1 min-w-0"
              />
              <button
                type="submit"
                className="min-h-[44px] px-6 py-3 bg-[#9F263E] hover:bg-[#C49746] active:scale-95 text-stone-950 text-xs font-semibold uppercase tracking-wider rounded-full transition-all shrink-0 flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>Subscribe</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand & Verified Store Information */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3 group inline-flex">
              <img
                src="/assets/brand/logo.png"
                alt="Sree Sathya Sai Silks Official Logo"
                className="w-14 h-14 rounded-full object-contain bg-[#FBF6EF] shadow-md border border-[#9F263E]/50 group-hover:scale-105 transition-transform shrink-0"
              />
              <div>
                <h2 className="text-2xl font-serif tracking-[0.16em] uppercase font-bold text-white group-hover:text-[#9F263E] transition-colors leading-none">
                  Sree Sathya Sai Silks
                </h2>
                <p className="text-[10px] tracking-[0.2em] text-[#9F263E] uppercase font-semibold mt-1">
                  Varadaraja Nagar · Tirupati
                </p>
              </div>
            </Link>

            <p className="text-xs text-stone-400 leading-relaxed">
              Offering women's ethnic and traditional fashion, bridal sarees, designer lehengas, festive kurtis, and gowns with dedicated boutique care.
            </p>

            <div className="space-y-2 text-xs text-stone-300 pt-1">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#9F263E] shrink-0 mt-0.5" />
                <span>Gandhi Road, Varadaraja Nagar, Tirupati, Andhra Pradesh 517501</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#9F263E] shrink-0" />
                <a href="tel:07780668564" className="hover:text-white transition-colors underline">
                  077806 68564
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#9F263E] shrink-0" />
                <a href="mailto:sreesathyasaisilks2@gmail.com" className="hover:text-white transition-colors">
                  sreesathyasaisilks2@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#9F263E] shrink-0" />
                <span>Mon – Sun: 10:00 AM – 9:30 PM</span>
              </div>
            </div>
          </div>

          {/* Column 2: Exactly Four Primary Page Navigation Links */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest text-[#9F263E] font-bold">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-300">
              <li>
                <Link to="/" className="hover:text-white hover:underline transition-colors block py-0.5">
                  1. Home
                </Link>
              </li>
              <li>
                <Link to="/about-us" className="hover:text-white hover:underline transition-colors block py-0.5">
                  2. About Us
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-white hover:underline transition-colors block py-0.5">
                  3. Shop
                </Link>
              </li>
              <li>
                <Link to="/contact-us" className="hover:text-white hover:underline transition-colors block py-0.5">
                  4. Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Customer Policies Section */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest text-[#9F263E] font-bold">
              Legal &amp; Policies
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li>
                <Link
                  to="/shipping-policy"
                  className="hover:text-white transition-colors block"
                >
                  Shipping &amp; Delivery Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/return-refund-policy"
                  className="hover:text-white transition-colors block"
                >
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-policy"
                  className="hover:text-white transition-colors block"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms-conditions"
                  className="hover:text-white transition-colors block"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Customer Services & In-Store Assistance */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest text-[#9F263E] font-bold">
              Customer Services
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li>
                <button
                  type="button"
                  onClick={() => setIsTrackingOpen(true)}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Track Live Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsEnquiryOpen(true)}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Custom Blouse &amp; Fitting Enquiry
                </button>
              </li>
              <li>
                <a
                  href={`https://wa.me/917780668564?text=${encodeURIComponent('Namaste Sree Sathya Sai Silks, I am contacting you from the website.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors block"
                >
                  WhatsApp Assistance
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-8 border-t border-[#171719] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Sree Sathya Sai Silks. All Rights Reserved. Gandhi Road, Varadaraja Nagar, Tirupati.</p>
          <div className="flex items-center gap-4 text-stone-400">
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/about-us" className="hover:text-white transition-colors">
              About Us
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/shop" className="hover:text-white transition-colors">
              Shop
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/contact-us" className="hover:text-white transition-colors">
              Contact Us
            </Link>
          </div>
        </div>
      </div>

      {/* Legal Modal Dialog */}
      {legalModalTitle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#F3E9DC] text-stone-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#9F263E]/40 relative max-h-[85vh] overflow-y-auto">
            <h3 className="font-serif text-2xl font-bold text-stone-900 mb-4">
              {legalModalTitle}
            </h3>
            <div className="text-xs text-stone-600 space-y-3 leading-relaxed">
              {legalModalTitle === 'Shipping Policy' && (
                <>
                  <p>
                    Sree Sathya Sai Silks delivers across India and internationally. All orders are carefully checked, packed with protective materials, and dispatched from our Tirupati boutique within 1 to 2 business days.
                  </p>
                  <p>
                    Standard domestic delivery takes 3 to 6 business days depending on location. Tracking information is sent directly via SMS and WhatsApp once the package is dispatched.
                  </p>
                </>
              )}
              {legalModalTitle === 'Return & Refund Policy' && (
                <>
                  <p>
                    We take pride in the quality of every ethnic wear piece we curate. In the unlikely event that you receive a damaged or incorrect item, please notify us within 7 days of delivery with parcel unboxing photos.
                  </p>
                  <p>
                    Eligible items must be unworn, in original fold, with tags intact. Customized blouse stitching or altered items are final sale.
                  </p>
                </>
              )}
              {legalModalTitle === 'Privacy Policy' && (
                <>
                  <p>
                    Sree Sathya Sai Silks respects your privacy. We collect only necessary contact information (name, address, phone number, and email) to fulfill your orders, provide customer support, and communicate tracking updates.
                  </p>
                  <p>
                    We never sell or share your personal data with third-party marketers.
                  </p>
                </>
              )}
              {legalModalTitle === 'Terms & Conditions' && (
                <>
                  <p>
                    By browsing and placing orders with Sree Sathya Sai Silks, you agree to our terms of service. Product colors may display slight natural variations based on monitor calibration and lighting conditions.
                  </p>
                  <p>
                    Prices and availability are subject to change without notice. All transactions are securely processed.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModalTitle(null)}
                className="px-6 py-2.5 bg-[#171719] text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-[#6E1724] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
