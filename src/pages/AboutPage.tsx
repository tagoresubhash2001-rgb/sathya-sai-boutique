import React from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';
import {
  HeartHandshake,
  MapPin,
  Phone,
  Clock,
  ArrowRight,
  ChevronRight,
  Scissors,
  CheckCircle2,
  Sparkles,
  Compass,
  Target,
  ShoppingBag
} from 'lucide-react';
import { ResponsiveBanner } from '../components/shared/ResponsiveBanner';

export const AboutPage: React.FC = () => {
  useSEO({
    title: 'About Us | Heritage Since 1965 - Sree Sathya Sai Silks, Tirupati',
    description:
      'Learn about Sree Sathya Sai Silks in Varadaraja Nagar, Tirupati — trusted since 1965. Curating authentic sarees, bridal lehengas, kurtis, and ethnic wear.'
  });

  return (
    <div className="min-h-screen bg-[#FAF9F5] py-6 sm:py-12 animate-in fade-in duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-10 sm:space-y-16">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-stone-500">
          <Link to="/" className="hover:text-stone-900 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-stone-900 font-semibold">About Us</span>
        </nav>

        {/* 1. Full-Width Fashion Hero Banner using ResponsiveBanner */}
        <ResponsiveBanner
          id="about-hero-banner"
          badge="Heritage · Tirupati Flagship"
          title="About Sree Sathya Sai Silks"
          description="Welcome to Sree Sathya Sai Silks. Rooted in Varadaraja Nagar, Tirupati, we bring together authentic Telugu handloom weaves, bridal couture, and bespoke tailoring celebrating timeless grace for every woman."
          imageDesktop="/assets/banners/saree-pink.webp"
          ctaText="Explore Collection"
          ctaLink="/shop"
          secondaryCtaText="Visit Showroom"
          secondaryCtaLink="/contact-us"
        />

        {/* 2. About Sree Sathya Sai Silks — Complete Brand Introduction */}
        <section aria-labelledby="about-boutique-heading" className="space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#8B6B3D]">
              Our Story &amp; Craft
            </span>
            <h2 id="about-boutique-heading" className="text-3xl sm:text-4xl font-serif text-stone-900 mt-2 font-bold leading-tight">
              About Sree Sathya Sai Silks
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5 text-sm sm:text-base text-stone-700 leading-relaxed font-light">
              <p>
                <strong>Sree Sathya Sai Silks</strong> is a dedicated women's ethnic and traditional fashion destination located on Gandhi Road, Varadaraja Nagar in Tirupati. Our boutique was established to offer women thoughtfully curated collections for weddings, family festivals, temple ceremonies, and milestone celebrations.
              </p>
              <p>
                Our catalogue brings together handpicked <strong>sarees</strong>, magnificent <strong>bridal and festive lehengas</strong>, elegant <strong>kurtis and anarkali sets</strong>, contemporary <strong>festive gowns</strong>, and coordinating <strong>traditional jewellery</strong>. Every piece in our showroom is selected for its drape, color harmony, fabric comfort, and aesthetic integrity.
              </p>
              <p>
                We believe that shopping for ethnic wear should be an enjoyable, personalized experience. Whether visiting our physical boutique in Tirupati or consulting with us remotely for weddings and special occasions, our team is committed to attentive guidance, custom blouse tailoring advice, and helping you discover ensembles that feel truly yours.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                {[
                  'Handcrafted Pure Silk & Festive Sarees',
                  'Bridal & Occasion Lehengas',
                  'Contemporary Kurtis & Anarkali Suits',
                  'Celebration Gowns & Drape Silhouettes',
                  'In-House Fitting & Alteration Guidance',
                  'Careful Dispatch & Nationwide Delivery'
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs text-stone-800 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#8B6B3D] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/5] shadow-lg border border-stone-200">
                <img
                  src="/assets/banners/silk-fold.webp"
                  alt="Traditional Saree Drapery at Sree Sathya Sai Silks"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                  <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold">
                    Curated Ethnic Collections
                  </span>
                  <p className="font-serif text-lg font-bold mt-1">
                    Traditions for Every Celebration
                  </p>
                  <p className="text-xs text-stone-300 mt-1">
                    From wedding muhurthams to festive family gatherings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Our Heritage — Since 1965 */}
        <section aria-labelledby="about-founder-heading" className="bg-white border border-stone-200/90 rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-12 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative rounded-3xl overflow-hidden aspect-square w-full max-w-sm shadow-xl border-4 border-[#FAF2E6] bg-white flex items-center justify-center p-10">
                <img
                  src="/assets/brand/logo.png"
                  alt="Sree Sathya Sai Silks — Est. 1965"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#8B6B3D]">
                  Heritage Since 1965
                </span>
                <h2 id="about-founder-heading" className="text-2xl sm:text-3xl font-serif text-stone-900 mt-1 font-bold">
                  Our Heritage
                </h2>
              </div>
              <div className="space-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed font-light">
                <p>
                  <strong>Sree Sathya Sai Silks</strong> has been serving families in Tirupati since 1965. For generations, customers have trusted us for silk sarees and traditional wear for weddings, festivals and every family celebration.
                </p>
                <p>
                  From our store on Gandhi Road, Varadaraja Nagar, we continue the same tradition of personal attention, honest pricing and carefully chosen weaves &mdash; now available online, delivered to your doorstep.
                </p>
              </div>
              <div className="pt-2 flex items-center gap-3 border-t border-stone-100">
                <div>
                  <span className="text-xs font-bold text-stone-900 block font-serif">
                    “Trusted by Tirupati families since 1965.”
                  </span>
                  <span className="text-[10px] text-stone-500 uppercase tracking-wider">
                    Sree Sathya Sai Silks · Tirupati
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Our Mission & 5. Our Vision (Separate, Meaningful Sections) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* 4. Our Mission */}
          <section aria-labelledby="mission-heading" className="bg-white border border-stone-200/90 rounded-3xl p-8 sm:p-10 space-y-4 shadow-2xs hover:shadow-sm transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF2E6] flex items-center justify-center text-[#8B6B3D]">
              <Target className="w-6 h-6" />
            </div>
            <span className="text-[11px] uppercase tracking-widest text-[#8B6B3D] font-bold block">
              Guiding Purpose
            </span>
            <h3 id="mission-heading" className="text-2xl font-serif font-bold text-stone-900">
              Our Mission
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              Our mission is to celebrate and provide authentic women's ethnic and traditional fashion with uncompromising attention to detail, respectful customer service, and accessible elegance. We are committed to making high-quality festive sarees, lehengas, and celebration attire readily accessible while ensuring every bride and customer receives personalized boutique styling.
            </p>
          </section>

          {/* 5. Our Vision */}
          <section aria-labelledby="vision-heading" className="bg-white border border-stone-200/90 rounded-3xl p-8 sm:p-10 space-y-4 shadow-2xs hover:shadow-sm transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF2E6] flex items-center justify-center text-[#8B6B3D]">
              <Compass className="w-6 h-6" />
            </div>
            <span className="text-[11px] uppercase tracking-widest text-[#8B6B3D] font-bold block">
              Aspiration
            </span>
            <h3 id="vision-heading" className="text-2xl font-serif font-bold text-stone-900">
              Our Vision
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              Our vision is to be the most trusted and cherished ethnic wear boutique across Andhra Pradesh and beyond, recognized for timeless aesthetics, ethical practices, and warm customer relationships that endure across generations. We aspire to preserve traditional Indian attire as a living, vibrant element of modern family celebrations.
            </p>
          </section>
        </div>

        {/* 6. Brand Values & Service Benefits */}
        <section aria-labelledby="values-heading" className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#8B6B3D]">
              What Defines Us
            </span>
            <h2 id="values-heading" className="text-3xl font-serif text-stone-900 font-bold">
              Brand Values &amp; Service Benefits
            </h2>
            <p className="text-xs sm:text-sm text-stone-600">
              Honest strengths and customer commitments that guide our boutique every day.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-stone-200/90 rounded-3xl p-6 space-y-3 shadow-2xs">
              <div className="w-11 h-11 rounded-2xl bg-[#FAF2E6] flex items-center justify-center text-[#8B6B3D]">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-stone-900">Curated Curation</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Every saree, lehenga, and kurti is hand-selected for fabric feel, color depth, and occasion readiness.
              </p>
            </div>

            <div className="bg-white border border-stone-200/90 rounded-3xl p-6 space-y-3 shadow-2xs">
              <div className="w-11 h-11 rounded-2xl bg-[#FAF2E6] flex items-center justify-center text-[#8B6B3D]">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-stone-900">Personal Stylist Care</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Dedicated in-store styling and direct WhatsApp consultations to help match muhurtham colors and family themes.
              </p>
            </div>

            <div className="bg-white border border-stone-200/90 rounded-3xl p-6 space-y-3 shadow-2xs">
              <div className="w-11 h-11 rounded-2xl bg-[#FAF2E6] flex items-center justify-center text-[#8B6B3D]">
                <Scissors className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-stone-900">Custom Alterations</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Assistance with blouse stitching advice, fall and edging preparations, and custom fit adjustments.
              </p>
            </div>

            <div className="bg-white border border-stone-200/90 rounded-3xl p-6 space-y-3 shadow-2xs">
              <div className="w-11 h-11 rounded-2xl bg-[#FAF2E6] flex items-center justify-center text-[#8B6B3D]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-stone-900">Safe Delivery</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Securely packaged orders dispatched promptly across India with reliable tracking and doorstep delivery.
              </p>
            </div>
          </div>
        </section>

        {/* 7. Flagship Showroom Section with Address & Directions Link */}
        <section aria-labelledby="showroom-heading" className="bg-white border border-stone-200/90 rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs uppercase tracking-widest text-[#8B6B3D] font-bold">
                Experience in Person
              </span>
              <h2 id="showroom-heading" className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                The Sree Sathya Sai Silks Flagship Showroom in Tirupati
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                We welcome you to visit our boutique on Gandhi Road in Tirupati. Explore drapes in natural light, browse wedding lehengas, and consult with our friendly team.
              </p>

              <div className="space-y-3 pt-2 text-xs text-stone-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#8B6B3D] shrink-0 mt-0.5" />
                  <span>
                    <strong>Store Address:</strong> Gandhi Road, Varadaraja Nagar, Tirupati, Andhra Pradesh 517501
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#8B6B3D] shrink-0" />
                  <span>
                    <strong>Direct Desk:</strong>{' '}
                    <a href="tel:07780668564" className="underline font-semibold hover:text-[#8B1E2D]">
                      077806 68564
                    </a>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#8B6B3D] shrink-0" />
                  <span>
                    <strong>Store Hours:</strong> Monday – Sunday: 10:00 AM – 9:30 PM (Open All 7 Days)
                  </span>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-3">
                <a
                  href="https://maps.google.com/?q=Sree+Sathya+Sai+Silks+Gandhi+Rd+Varadaraja+Nagar+Tirupati"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-stone-900 hover:bg-[#8B1E2D] active:scale-95 text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-all shadow-xs"
                >
                  Get Driving Directions
                </a>
                <Link
                  to="/contact-us"
                  className="px-6 py-3 bg-[#FAF7F2] hover:bg-[#F3EFE6] text-stone-800 border border-stone-300 text-xs font-semibold uppercase tracking-wider rounded-full transition-all"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-stone-100 border border-stone-200 relative">
                <img
                  src="/assets/banners/saree-purple.webp"
                  alt="Sree Sathya Sai Silks Tirupati Storefront & Interior"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-stone-900/90 text-white text-[10px] font-semibold px-3 py-1 rounded-full backdrop-blur-xs">
                  Tirupati Flagship
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Final CTA linking to /shop */}
        <section aria-label="Explore Collection CTA" className="text-center bg-[#FAF2E6] border border-[#E8D8C4] rounded-3xl p-8 sm:p-14 space-y-4">
          <span className="text-xs uppercase tracking-widest text-[#8B6B3D] font-bold">
            Discover Our Handpicked Creastions
          </span>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900">
            Ready to Find Your Festive Ensemble?
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 max-w-xl mx-auto leading-relaxed">
            Browse our full catalogue of pure silk sarees, bridal lehengas, festive anarkalis, and traditional attire online.
          </p>
          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-stone-900 hover:bg-[#8B1E2D] active:scale-95 text-white text-xs font-bold uppercase tracking-widest rounded-full transition-all shadow-md"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
