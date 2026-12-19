import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Award, ShieldCheck, HeartHandshake, ArrowRight } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="brand-story" className="py-20 bg-[#E6D7C3] border-b border-[#C85A3E]/40 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Brand Story Narrative */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#0D3B4E]">
                Our Heritage & Roots
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif text-stone-900 mt-2 leading-tight font-bold">
                Crafting Traditions, Preserving Telugu & Indian Weaves
              </h2>
            </div>

            <p className="text-sm sm:text-base text-stone-700 leading-relaxed font-light">
              Founded with a passion for genuine handloom artistry, <strong>Sree Sathya Sai Silks</strong> has grown from our flagship destination in Varadaraja Nagar, Tirupati into a beloved boutique for brides and connoisseurs of authentic ethnic fashion across India and worldwide.
            </p>

            <p className="text-sm sm:text-base text-stone-700 leading-relaxed font-light">
              Unlike mass-manufactured replicas, our weaves are directly procured from master weavers in Dharmavaram, Gadwal, Uppada, Kanchipuram, and Varanasi. Each saree and bridal lehenga undergoes strict quality control for silk weight, warp-weft alignment, and zari genuineness.
            </p>

            <div className="pt-1">
              <Link
                to="/about-us"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5A6B44] hover:text-stone-950 transition-colors"
              >
                <span>Discover our full boutique story & artisan partnerships</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 3 Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#C85A3E]/40">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#F2E9DC] flex items-center justify-center text-[#0D3B4E]">
                  <Award className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-serif font-bold text-stone-900">Artisanal Purity</h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Authentic pure mulberry silks and tested zari curated directly from master weavers.
                </p>
              </div>

              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#F2E9DC] flex items-center justify-center text-[#0D3B4E]">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-serif font-bold text-stone-900">Direct Weaver Fair-Trade</h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Supporting hundreds of multi-generational handloom weaving families without middlemen markups.
                </p>
              </div>

              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#F2E9DC] flex items-center justify-center text-[#0D3B4E]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-serif font-bold text-stone-900">Boutique Tailoring</h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  In-house master tailors for precision maggam embroidery, custom blouses, and bridal fits.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Tirupati Flagship Store Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-3xl p-8 shadow-md space-y-6 relative">
              <div className="border-b border-[#C85A3E]/25 pb-4">
                <span className="text-[11px] uppercase tracking-widest text-[#0D3B4E] font-bold">
                  Visit Our Flagship Store
                </span>
                <h3 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                  Sree Sathya Sai Silks, Tirupati
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Walk-in for personalized trousseau curation and drape trials.
                </p>
              </div>

              <div className="space-y-4 text-xs text-stone-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0D3B4E] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-stone-900 font-semibold">Address:</strong>
                    <span>Gandhi Road, Varadaraja Nagar, Tirupati, Andhra Pradesh 517501</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#0D3B4E] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-stone-900 font-semibold">Phone & WhatsApp:</strong>
                    <a href="tel:07780668564" className="hover:text-stone-950 font-medium underline">
                      077806 68564
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#0D3B4E] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-stone-900 font-semibold">Store Hours:</strong>
                    <span>Monday – Sunday: 10:00 AM – 9:30 PM (Open 7 Days)</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  href="https://maps.google.com/?q=Sree+Sathya+Sai+Silks+Gandhi+Rd+Varadaraja+Nagar+Tirupati"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 bg-[#5A6B44] hover:bg-[#5A6B44] active:scale-95 text-white text-xs font-semibold uppercase tracking-wider text-center rounded-full transition-all shadow-xs"
                >
                  Get Directions
                </a>

                <a
                  href="https://wa.me/917780668564?text=Hi%20Sree%20Sathya%20Sai%20Silks,%20I%20would%20like%20to%20visit%20your%20Varadaraja Nagar%20store%20in%20Tirupati.%20Can%20we%20fix%20a%20time?"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 bg-[#E6D7C3] hover:bg-[#E6D7C3] active:scale-95 text-stone-800 border border-[#C85A3E]/60 text-xs font-semibold uppercase tracking-wider text-center rounded-full transition-all"
                >
                  WhatsApp Store
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
