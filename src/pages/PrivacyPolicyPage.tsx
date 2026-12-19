import React from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';
import { ShieldCheck, Lock, Eye, ArrowLeft, Mail, Phone, MapPin, Database } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  useSEO({
    title: 'Privacy Policy | Sree Sathya Sai Silks Tirupati',
    description: 'Learn how Sree Sathya Sai Silks collects, uses, protects, and handles customer information in compliance with Indian Information Technology laws and Digital Personal Data Protection standards.'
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
            Data Governance &amp; Privacy Standards
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
            Privacy Policy
          </h1>
          <p className="text-xs text-stone-500">
            Effective Date: October 2026 · Compliant with Indian Information Technology Act (2000) &amp; DPDP Act
          </p>
        </div>

        {/* Highlight Card */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 flex items-start gap-3.5 text-xs text-emerald-950 leading-relaxed">
          <Lock className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold block mb-0.5 text-emerald-900">Your Privacy is Sacred to Our Craft</strong>
            Sree Sathya Sai Silks does not sell, rent, or lease customer data to third-party marketing companies. We collect only what is strictly necessary to deliver handcrafted ethnic wear, fulfill orders, process payments securely, and assist you.
          </div>
        </div>

        {/* Content Body */}
        <div className="bg-[#FBF6EF] rounded-3xl border border-[#9F263E]/40 p-6 sm:p-10 shadow-2xs space-y-8 text-xs sm:text-sm text-stone-700 leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              1. Information We Collect
            </h2>
            <p>
              When you browse our storefront, communicate with our stylists, or place an order, we may collect the following categories of information:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>
                <strong>Personal Identifiers:</strong> Name, delivery address, billing address, phone/WhatsApp number, and email address.
              </li>
              <li>
                <strong>Transaction Data:</strong> Ordered items, chosen sizes/colors, tailoring notes, invoice value, payment method (e.g. UPI, card, COD), and transaction timestamps.
              </li>
              <li>
                <strong>Technical &amp; Browsing Information:</strong> IP address, device type, browser specifications, and session identifiers collected via standard web logs to secure our platform.
              </li>
              <li>
                <strong>Payment Information:</strong> All card details, UPI IDs, and bank credentials are processed directly through PCI-DSS compliant payment gateways. Sree Sathya Sai Silks <strong>never</strong> views, stores, or captures your complete card number or CVV.
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              2. How We Use Your Information
            </h2>
            <p>We process your data exclusively for legitimate commercial purposes:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>To confirm, process, pack, and ship your ethnic apparel orders.</li>
              <li>To share order dispatch and live tracking notifications via SMS, WhatsApp, and email.</li>
              <li>To facilitate custom maggam embroidery and blouse stitching tailored to your measurements.</li>
              <li>To process returns, exchanges, and financial refunds.</li>
              <li>To answer customer service requests, bridal consultations, and video shopping calls.</li>
              <li>To prevent fraudulent orders and maintain platform security.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              3. Technology Stack &amp; Data Processors
            </h2>
            <p>
              Our website runs on enterprise-grade infrastructure. We work with trusted third-party service providers bound by strict confidentiality and data protection obligations:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>
                <strong>Google Cloud &amp; Firebase:</strong> Authentication, encrypted cloud database (Firestore), and secure asset storage (Cloud Storage).
              </li>
              <li>
                <strong>Payment Gateways:</strong> Authorized RBI-licensed payment aggregators providing 128-bit/256-bit SSL encryption.
              </li>
              <li>
                <strong>Courier &amp; Logistics Partners:</strong> Registered courier partners (such as BlueDart, Delhivery, DTDC, India Post) receive only your delivery address and phone number for parcel conveyance.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              4. Cookies &amp; Local Storage
            </h2>
            <p>
              Our website utilizes essential browser cookies and local storage tokens strictly to maintain your active shopping cart, preserve your wishlist items, and remember your interface preferences between visits. You may disable cookies in your browser, but this may affect cart persistence.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              5. Your Legal Rights &amp; Data Subject Choices
            </h2>
            <p>
              In accordance with applicable privacy laws in India, you are entitled to:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-stone-600">
              <li>Request access to the personal data we maintain about you.</li>
              <li>Request correction or updating of inaccurate contact or shipping information.</li>
              <li>Unsubscribe from marketing emails by clicking the unsubscribe link or contacting our desk.</li>
              <li>Request deletion of your customer profile, subject to statutory tax and accounting retention requirements.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              6. Grievance Redressal &amp; Privacy Contact
            </h2>
            <p>
              For questions regarding this policy, data rights, or grievance matters, please contact our designated coordinator:
            </p>
            <div className="bg-[#F3E9DC] p-3.5 rounded-xl border border-[#9F263E]/40 space-y-1 text-xs">
              <p className="font-semibold text-stone-900">Sree Sathya Sai Silks — Grievance Officer</p>
              <p>Gandhi Road, Varadaraja Nagar, Tirupati, AP — 517501</p>
              <p>Email: <a href="mailto:sreesathyasaisilks2@gmail.com" className="text-[#6E1724] font-semibold underline">sreesathyasaisilks2@gmail.com</a> / <a href="mailto:sreesathyasaisilks2@gmail.com" className="text-[#6E1724] font-semibold underline">sreesathyasaisilks2@gmail.com</a></p>
              <p>Phone: 077806 68564</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
