import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useSEO } from '../hooks/useSEO';
import {
  MapPin,
  Phone,
  Clock,
  Mail,
  Package,
  MessageCircle,
  Instagram,
  Send,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import { ResponsiveBanner } from '../components/shared/ResponsiveBanner';

export const ContactPage: React.FC = () => {
  useSEO({
    title: 'Contact Us & Showroom Location | Varadaraja Nagar Tirupati - Sree Sathya Sai Silks',
    description:
      'Contact Sree Sathya Sai Silks. Gandhi Road, Varadaraja Nagar, Tirupati. Call 077806 68564. Enquire about bridal sarees, bulk orders, video shopping & custom stitching.'
  });

  const { showToast, addEnquiry } = useCart();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    category: 'Bridal & Occasion Wear',
    message: ''
  });
  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string; message?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionState, setSubmissionState] = useState<'idle' | 'success' | 'error'>('idle');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const validate = () => {
    const errors: { name?: string; phone?: string; message?: string } = {};
    if (!formData.name.trim()) {
      errors.name = 'Please enter your full name.';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Please enter your WhatsApp or phone number.';
    } else if (formData.phone.replace(/\D/g, '').length < 10) {
      errors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!formData.message.trim()) {
      errors.message = 'Please provide details about your enquiry.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please correct the highlighted fields.', 'error');
      return;
    }

    setIsSubmitting(true);
    setSubmissionState('idle');

    setTimeout(() => {
      try {
        addEnquiry({
          name: formData.name,
          phone: formData.phone,
          email: formData.email || 'not-provided@example.com',
          subject: formData.category,
          type: formData.category === 'Bridal & Occasion Wear' ? 'bridal_consultation' : 'custom_stitching',
          message: `${formData.category}: ${formData.message}`
        });
        setIsSubmitting(false);
        setSubmissionState('success');
        showToast('Enquiry received! Our Tirupati boutique team will contact you promptly.', 'success');
      } catch (err) {
        setIsSubmitting(false);
        setSubmissionState('error');
        showToast('Failed to submit enquiry. Please try calling or WhatsApping us directly.', 'error');
      }
    }, 600);
  };

  const faqs = [
    {
      q: 'Where is Sree Sathya Sai Silks located in Tirupati?',
      a: 'Our physical boutique is located on Gandhi Road, Varadaraja Nagar, Tirupati, Andhra Pradesh 517501. Parking is conveniently available in front of the showroom.'
    },
    {
      q: 'What are the boutique working hours?',
      a: 'We are open seven days a week from 10:00 AM to 9:30 PM, including Sundays and public holidays, to accommodate busy wedding schedules.'
    },
    {
      q: 'Do you offer live video shopping calls for customers outside Tirupati?',
      a: 'Yes! Customers across India and abroad can schedule a video shopping session via WhatsApp at 077806 68564. Our stylists will drape sarees and present outfits in natural daylight.'
    },
    {
      q: 'Do you provide blouse stitching and saree alterations?',
      a: 'Yes, we provide custom blouse stitching, fall and pico finishing, and sizing alterations for sarees, lehengas, and kurtis purchased from Sree Sathya Sai Silks.'
    },
    {
      q: 'Can I place bulk orders for wedding trousseaus or family events?',
      a: 'Yes, we regularly cater to bridal trousseaus, return gift sarees, and family festive wear. Contact our bulk enquiry team at sreesathyasaisilks2@gmail.com or WhatsApp us directly.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#E6D7C3] py-6 sm:py-12 animate-in fade-in duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-stone-500">
          <Link to="/" className="hover:text-stone-900 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-stone-900 font-semibold">Contact Us</span>
        </nav>

        {/* A. Full-Width Contact Us Banner using ResponsiveBanner */}
        <ResponsiveBanner
          id="contact-hero-banner"
          badge="Get in Touch · Tirupati Flagship"
          title="Contact Sree Sathya Sai Silks"
          description="We are delighted to assist you. Reach out for wedding bridal consultations, blouse stitching enquiries, video shopping sessions, or visit our physical showroom in Varadaraja Nagar, Tirupati."
          imageDesktop="/assets/banners/saree-pink.webp"
          ctaText="Send Message"
          onCtaClick={() => {
            const form = document.getElementById('contact-form-section');
            if (form) form.scrollIntoView({ behavior: 'smooth' });
          }}
          secondaryCtaText="Live Video Consultation"
          onSecondaryCtaClick={() => {
            window.open('https://wa.me/917780668564?text=Hello%20Sree%20Sathya%20Sai%20Silks,%20I%20would%20like%20to%20schedule%20a%20video%20shopping%20consultation.', '_blank');
          }}
        />

        {/* B. Contact Information Cards (Phone, Email, Bulk Orders, Store Address) */}
        <section aria-label="Contact Information" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Phone */}
          <div className="bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-3xl p-6 space-y-3 shadow-2xs hover:shadow-sm transition-shadow">
            <div className="w-11 h-11 rounded-2xl bg-[#F2E9DC] flex items-center justify-center text-[#0D3B4E]">
              <Phone className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-lg font-bold text-stone-900">Phone &amp; Call</h2>
            <p className="text-xs text-stone-500">
              Speak with our boutique team 7 days a week:
            </p>
            <p className="text-sm font-semibold text-stone-900 pt-1">
              <a href="tel:07780668564" className="hover:text-[#5A6B44] underline">
                077806 68564
              </a>
            </p>
            <span className="text-[11px] text-stone-400 block">10:00 AM – 9:30 PM IST</span>
          </div>

          {/* Card 2: Email */}
          <div className="bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-3xl p-6 space-y-3 shadow-2xs hover:shadow-sm transition-shadow">
            <div className="w-11 h-11 rounded-2xl bg-[#F2E9DC] flex items-center justify-center text-[#0D3B4E]">
              <Mail className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-lg font-bold text-stone-900">Email Enquiries</h2>
            <p className="text-xs text-stone-500">
              Send us your questions or order inquiries:
            </p>
            <p className="text-sm font-semibold text-stone-900 pt-1">
              <a href="mailto:sreesathyasaisilks2@gmail.com" className="hover:text-[#5A6B44] underline">
                sreesathyasaisilks2@gmail.com
              </a>
            </p>
            <span className="text-[11px] text-stone-400 block">Typical response within 24 hours</span>
          </div>

          {/* Card 3: Bulk Orders */}
          <div className="bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-3xl p-6 space-y-3 shadow-2xs hover:shadow-sm transition-shadow">
            <div className="w-11 h-11 rounded-2xl bg-[#F2E9DC] flex items-center justify-center text-[#0D3B4E]">
              <Package className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-lg font-bold text-stone-900">Bulk &amp; Bridal Orders</h2>
            <p className="text-xs text-stone-500">
              Wedding trousseaus and bulk festive gifting:
            </p>
            <p className="text-sm font-semibold text-stone-900 pt-1">
              <a href="mailto:sreesathyasaisilks2@gmail.com" className="hover:text-[#5A6B44] underline">
                sreesathyasaisilks2@gmail.com
              </a>
            </p>
            <span className="text-[11px] text-stone-400 block">Dedicated bridal concierge</span>
          </div>

          {/* Card 4: Store Address */}
          <div className="bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-3xl p-6 space-y-3 shadow-2xs hover:shadow-sm transition-shadow">
            <div className="w-11 h-11 rounded-2xl bg-[#F2E9DC] flex items-center justify-center text-[#0D3B4E]">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-lg font-bold text-stone-900">Store Address</h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              Gandhi Road, Varadaraja Nagar, Tirupati, Andhra Pradesh 517501
            </p>
            <a
              href="https://maps.google.com/?q=Sree+Sathya+Sai+Silks+Gandhi+Rd+Varadaraja+Nagar+Tirupati"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-semibold text-[#5A6B44] hover:underline pt-1"
            >
              Get Directions &rarr;
            </a>
          </div>
        </section>

        {/* C. Contact/Enquiry Form & D. Store Location Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* C. Contact / Enquiry Form */}
          <div className="lg:col-span-7 bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-3xl p-6 sm:p-10 shadow-xs">
            <div className="mb-6">
              <span className="text-xs uppercase tracking-widest text-[#0D3B4E] font-bold">
                Send Us a Message
              </span>
              <h2 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                Boutique Enquiry Form
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Fill in the details below and our team will get back to you with personalized assistance.
              </p>
            </div>

            {submissionState === 'success' ? (
              <div className="p-8 text-center bg-[#E6D7C3] border border-emerald-300 rounded-2xl space-y-3 animate-in fade-in">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="font-serif text-xl font-bold text-stone-900">
                  Enquiry Submitted Successfully!
                </h3>
                <p className="text-xs text-stone-600 max-w-sm mx-auto leading-relaxed">
                  Thank you, {formData.name}. We have received your message regarding "{formData.category}". Our Tirupati team will connect with you at {formData.phone} shortly.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmissionState('idle');
                      setFormData({
                        name: '',
                        phone: '',
                        email: '',
                        category: 'Bridal & Occasion Wear',
                        message: ''
                      });
                      setFormErrors({});
                    }}
                    className="px-6 py-2.5 bg-[#5A6B44] text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-[#48573A] transition-colors cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {submissionState === 'error' && (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-xs text-rose-800">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>Something went wrong while submitting. Please call 077806 68564 directly.</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (formErrors.name) setFormErrors({ ...formErrors, name: undefined });
                      }}
                      placeholder="e.g. Sravani Devi"
                      className={`w-full bg-[#E6D7C3] border rounded-xl px-4 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#C85A3E] ${
                        formErrors.name ? 'border-rose-400 bg-rose-50/30' : 'border-[#C85A3E]/60'
                      }`}
                    />
                    {formErrors.name && (
                      <p className="text-[11px] text-rose-600 mt-1">{formErrors.name}</p>
                    )}
                  </div>

                  {/* Phone / WhatsApp */}
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      WhatsApp or Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (formErrors.phone) setFormErrors({ ...formErrors, phone: undefined });
                      }}
                      placeholder="e.g. 077806 68564"
                      className={`w-full bg-[#E6D7C3] border rounded-xl px-4 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#C85A3E] ${
                        formErrors.phone ? 'border-rose-400 bg-rose-50/30' : 'border-[#C85A3E]/60'
                      }`}
                    />
                    {formErrors.phone && (
                      <p className="text-[11px] text-rose-600 mt-1">{formErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Email */}
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Email Address <span className="text-stone-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. customer@example.com"
                      className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-4 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#C85A3E]"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label htmlFor="contact-category" className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Enquiry Category
                    </label>
                    <select
                      id="contact-category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-4 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#C85A3E] cursor-pointer"
                    >
                      <option value="Bridal & Occasion Wear">Bridal &amp; Occasion Wear</option>
                      <option value="Saree Curation & Draping">Saree Curation &amp; Draping</option>
                      <option value="Custom Blouse Stitching">Custom Blouse Stitching</option>
                      <option value="Bulk & Wedding Trousseau">Bulk &amp; Wedding Trousseau</option>
                      <option value="Live Video Shopping Call">Live Video Shopping Call</option>
                      <option value="General Boutique Question">General Boutique Question</option>
                    </select>
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Your Message / Requirements <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => {
                      setFormData({ ...formData, message: e.target.value });
                      if (formErrors.message) setFormErrors({ ...formErrors, message: undefined });
                    }}
                    placeholder="Tell us about the occasion, fabric preference, color choices, or any specific questions..."
                    className={`w-full bg-[#E6D7C3] border rounded-xl p-3 text-xs text-stone-900 focus:outline-hidden focus:border-[#C85A3E] ${
                      formErrors.message ? 'border-rose-400 bg-rose-50/30' : 'border-[#C85A3E]/60'
                    }`}
                  />
                  {formErrors.message && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-[#5A6B44] hover:bg-[#5A6B44] active:scale-98 text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Submitting Enquiry...' : 'Submit Boutique Enquiry'}</span>
                </button>
              </form>
            )}
          </div>

          {/* D. Store Location & Properly Labelled Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/brand/logo.png"
                  alt="Sree Sathya Sai Silks Logo"
                  className="w-12 h-12 rounded-full object-contain bg-[#F2E9DC] border border-[#C85A3E]/50 shadow-xs shrink-0"
                />
                <div>
                  <h3 className="font-serif text-lg font-bold text-stone-900">
                    Sree Sathya Sai Silks Showroom
                  </h3>
                  <p className="text-[11px] tracking-wider uppercase text-[#0D3B4E] font-semibold">
                    Gandhi Road · Varadaraja Nagar
                  </p>
                </div>
              </div>

              {/* Map Canvas / Visual */}
              <div className="rounded-2xl overflow-hidden border border-[#C85A3E]/40 relative bg-[#E6D7C3] aspect-[16/10]">
                <iframe
                  title="Sree Sathya Sai Silks Location Map in Varadaraja Nagar Tirupati"
                  src="https://maps.google.com/maps?q=Sree%20Sathya%20Sai%20Silks%2C%20Gandhi%20Rd%2C%20Varadaraja%20Nagar%2C%20Tirupati&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full"
                />
                <div className="absolute top-2 left-2 bg-[#48573A]/80 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-xs">
                  Tirupati, AP 517501
                </div>
              </div>

              <div className="text-xs text-stone-700 space-y-2 pt-1">
                <p>
                  <strong>Address:</strong> Gandhi Road, Varadaraja Nagar, Tirupati, Andhra Pradesh 517501
                </p>
                <p>
                  <strong>Landmark:</strong> Gandhi Road, Varadaraja Nagar, Tirupati.
                </p>
                <p>
                  <strong>Hours:</strong> Open 7 days a week, 10:00 AM – 9:30 PM.
                </p>
              </div>

              <div className="pt-2">
                <a
                  href="https://maps.google.com/?q=Sree+Sathya+Sai+Silks+Gandhi+Rd+Varadaraja+Nagar+Tirupati"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-[#E6D7C3] hover:bg-[#E6D7C3] border border-[#C85A3E]/60 text-stone-900 text-xs font-semibold uppercase tracking-wider rounded-full flex items-center justify-center gap-2 transition-all shadow-2xs"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#0D3B4E]" />
                  <span>Open in Google Maps / Get Directions</span>
                </a>
              </div>
            </div>

            {/* E. WhatsApp Contact CTA & F. Instagram Profile Link */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* WhatsApp CTA */}
              <a
                href={`https://wa.me/917780668564?text=${encodeURIComponent('Namaste Sree Sathya Sai Silks! I would like to enquire about your collection.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] hover:bg-[#20ba59] text-white rounded-3xl p-5 flex flex-col justify-between transition-transform hover:-translate-y-0.5 shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-wider font-bold opacity-90">Instant Chat</span>
                  <MessageCircle className="w-5 h-5 fill-current" />
                </div>
                <div className="pt-4">
                  <h4 className="font-serif text-base font-bold">WhatsApp Stylist</h4>
                  <p className="text-xs opacity-90 mt-0.5">Direct chat: 077806 68564</p>
                </div>
              </a>

              {/* Instagram Profile Link */}
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gradient-to-tr from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white rounded-3xl p-5 flex flex-col justify-between transition-transform hover:-translate-y-0.5 shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-wider font-bold opacity-90">Follow Us</span>
                  <Instagram className="w-5 h-5" />
                </div>
                <div className="pt-4">
                  <h4 className="font-serif text-base font-bold">Instagram Gallery</h4>
                  <p className="text-xs opacity-90 mt-0.5">@sreesathyasaisilks</p>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* G. Relevant Customer FAQs */}
        <section aria-labelledby="faq-heading" className="bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs uppercase tracking-widest text-[#0D3B4E] font-bold">
              Frequently Asked Questions
            </span>
            <h2 id="faq-heading" className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              Common Questions About Sree Sathya Sai Silks
            </h2>
            <p className="text-xs text-stone-500">
              Everything you need to know about visiting us, placing orders, and bridal appointments.
            </p>
          </div>

          <div className="max-w-3xl mx-auto divide-y divide-[#C85A3E]/25">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={index} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full flex items-center justify-between text-left gap-4 py-1 text-xs sm:text-sm font-semibold text-stone-900 hover:text-[#5A6B44] transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-stone-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#5A6B44]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-xs text-stone-600 leading-relaxed pt-2.5 pr-6 font-light animate-in fade-in duration-150">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
