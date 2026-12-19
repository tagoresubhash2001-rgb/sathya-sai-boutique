import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How do I know the sarees are authentic pure silk?',
      a: 'Every pure silk saree from Sree Sathya Sai Silks carries the official Silk Mark Certification label issued by the Silk Mark Organisation of India (Ministry of Textiles). We test both warp and weft yarns for pure mulberry silk fibers and verified metallic zari.'
    },
    {
      q: 'Do you offer custom blouse stitching and maggam work?',
      a: 'Yes, our Tirupati boutique features in-house master tailors and maggam embroidery artisans. After placing your saree or lehenga order, you can share your measurements via WhatsApp or schedule a video call. Standard blouse stitching takes 3–5 working days.'
    },
    {
      q: 'What are the delivery timelines across India and internationally?',
      a: 'Orders in Andhra Pradesh & Telangana are typically delivered within 24 to 48 hours. Other destinations across India are delivered within 3–5 business days via reliable standard courier delivery with live tracking. International shipping to the US, UK, Canada, and Australia takes 5–8 business days via DHL Express.'
    },
    {
      q: 'Can I do a live video call to inspect the saree drape before buying?',
      a: 'Absolutely! We encourage video shopping. Call or WhatsApp our styling desk at 077806 68564. Our stylist will drape the saree, display the pallu in daylight, and answer any styling queries.'
    },
    {
      q: 'What is your returns and exchange policy?',
      a: 'We offer a 7-day hassle-free exchange window for unworn items with tags intact. If an item arrives damaged or differs from your order, we provide immediate exchange or full refund.'
    },
    {
      q: 'Can I visit your physical boutique in Tirupati?',
      a: 'We would love to welcome you! Our flagship boutique is located Gandhi Road, Varadaraja Nagar, Tirupati, Andhra Pradesh 517501. We are open all 7 days from 10:00 AM to 9:30 PM.'
    }
  ];

  return (
    <section className="py-16 bg-[#F2E9DC] border-b border-[#C85A3E]/40">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#0D3B4E]">
            Help & Advisory
          </span>
          <h2 className="text-3xl font-serif text-stone-900 mt-2">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Everything you need to know about our weaves, tailoring, and shopping with Sree Sathya Sai Silks.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="border border-[#C85A3E]/40 rounded-xl bg-[#E6D7C3] overflow-hidden transition-all shadow-2xs"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full py-4 px-5 text-left flex items-center justify-between gap-4 font-serif text-base text-stone-900 hover:text-[#0D3B4E] transition-colors"
                >
                  <span className="font-semibold">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-stone-900' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-stone-600 leading-relaxed font-light border-t border-[#C85A3E]/40 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
