import React from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';
import { Scale, FileText, CheckCircle2, ArrowLeft, ShieldCheck, HelpCircle } from 'lucide-react';

export const TermsConditionsPage: React.FC = () => {
  useSEO({
    title: 'Terms & Conditions | Sree Sathya Sai Silks Tirupati',
    description: 'Review the terms of service, purchasing conditions, pricing policies, and customer guidelines for Sree Sathya Sai Silks, Tirupati.'
  });

  return (
    <div className="min-h-screen bg-[#F3E9DC] py-8 sm:py-16 animate-in fade-in duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-stone-950 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Boutique</span>
        </Link>

        {/* Page Header */}
        <div className="border-b border-[#9F263E]/40 pb-6 space-y-2">
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#173F35] font-bold">
            Legal Terms &amp; Conditions
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
            Terms of Service
          </h1>
          <p className="text-xs text-stone-500">
            Effective Date: October 2026 · Sree Sathya Sai Silks, Varadaraja Nagar, Tirupati, Andhra Pradesh
          </p>
        </div>

        {/* Introduction Banner */}
        <div className="bg-[#FBF6EF] border border-[#9F263E]/40 rounded-2xl p-5 text-xs sm:text-sm text-stone-700 leading-relaxed space-y-2 shadow-2xs">
          <p>
            Welcome to <strong>Sree Sathya Sai Silks</strong>. By accessing our website, browsing our catalog, or placing an order, you agree to be bound by these Terms &amp; Conditions, together with our <Link to="/shipping-policy" className="text-[#6E1724] font-semibold underline">Shipping Policy</Link>, <Link to="/return-refund-policy" className="text-[#6E1724] font-semibold underline">Return &amp; Refund Policy</Link>, and <Link to="/privacy-policy" className="text-[#6E1724] font-semibold underline">Privacy Policy</Link>.
          </p>
        </div>

        {/* Content Body */}
        <div className="bg-[#FBF6EF] rounded-3xl border border-[#9F263E]/40 p-6 sm:p-10 shadow-2xs space-y-8 text-xs sm:text-sm text-stone-700 leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              1. Commercial Identity &amp; Platform Ownership
            </h2>
            <p>
              This website is owned and operated by <strong>Sree Sathya Sai Silks</strong>, located Gandhi Road, Gandhi Road, Ashok Nagar, Tirupati, Andhra Pradesh, 517501. In these terms, the expressions "we", "us", "our", and "Boutique" refer to Sree Sathya Sai Silks.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              2. Handcrafted Products &amp; Natural Color Variations
            </h2>
            <p>
              Our collections celebrate genuine handloom artistry, weaving traditions, and intricate embroidery:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>
                <strong>Handloom Nuances:</strong> Authentic handloom sarees (Gadwal, Uppada, Kanjeevaram) and hand-embroidered lehengas feature natural weaving characteristics, slight irregular slubs, or hand-stitch traits that attest to genuine artisan work rather than machine manufacturing flaws.
              </li>
              <li>
                <strong>Photography &amp; Monitor Display:</strong> We endeavor to display true-to-life colors and textures. However, slight variations in shade may occur due to monitor calibration, screen brightness, and digital photography lighting.
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              3. Pricing, Taxes &amp; Product Availability
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>
                All prices on the website are quoted in <strong>Indian Rupees (INR)</strong> and are inclusive of applicable GST taxes.
              </li>
              <li>
                We reserve the right to correct genuine typographical errors or technical pricing inaccuracies before fulfilling an order. If a pricing error occurs, we will contact you before proceeding or offer an immediate cancellation and refund.
              </li>
              <li>
                Creations are subject to stock availability in our showroom. If an item becomes unavailable after an order is placed, our team will promptly offer an alternative or issue a full refund.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              4. Order Acceptance, Payment &amp; Fulfilment
            </h2>
            <p>
              Receipt of an order confirmation does not signify our final acceptance of your order. Sree Sathya Sai Silks reserves the right to accept or decline your order for legitimate reasons including suspected fraud, unserviceable destination addresses, or inventory stockouts.
            </p>
            <p>
              Payments must be completed through our supported gateways (UPI, credit/debit cards, net banking, or approved COD). All payments are subject to validation checks and authorization by the payment issuer.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              5. Intellectual Property
            </h2>
            <p>
              All content on this website—including the Sree Sathya Sai Silks logo, brand imagery, garment photography, editorial copy, design layouts, and software—is the intellectual property of Sree Sathya Sai Silks or its licensors and is protected by Indian copyright and trademark laws.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              6. Governing Law &amp; Jurisdiction
            </h2>
            <p>
              These Terms &amp; Conditions are governed by and construed in accordance with the laws of India. Any disputes arising out of or related to transactions on this website shall be subject to the exclusive jurisdiction of the competent courts in <strong>Tirupati, Andhra Pradesh</strong>.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              7. Customer Support &amp; Redressal
            </h2>
            <p>
              For any questions regarding these terms, orders, or services, please contact us:
            </p>
            <div className="bg-[#F3E9DC] p-3.5 rounded-xl border border-[#9F263E]/40 space-y-1 text-xs">
              <p className="font-semibold text-stone-900">Sree Sathya Sai Silks</p>
              <p>Gandhi Road, Varadaraja Nagar, Tirupati, AP — 517501</p>
              <p>Helpline: 077806 68564 · WhatsApp: 77806 68564</p>
              <p>Email: sreesathyasaisilks2@gmail.com</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
