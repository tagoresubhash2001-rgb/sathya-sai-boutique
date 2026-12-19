import React from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';
import { RotateCcw, AlertTriangle, CheckCircle2, ArrowLeft, ShieldCheck, Mail, Phone } from 'lucide-react';

export const ReturnRefundPolicyPage: React.FC = () => {
  useSEO({
    title: 'Return & Refund Policy | Sree Sathya Sai Silks Tirupati',
    description: 'Understand Sree Sathya Sai Silks return eligibility, exchange terms, refund workflows, timelines, and customer guidelines for ethnic wear purchases.'
  });

  return (
    <div className="min-h-screen bg-[#E6D7C3] py-8 sm:py-16 animate-in fade-in duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Link & Breadcrumb */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-stone-950 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Boutique</span>
        </Link>

        {/* Page Header */}
        <div className="border-b border-[#C85A3E]/40 pb-6 space-y-2">
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#0D3B4E] font-bold">
            Customer Information &amp; Protection
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
            Return, Replacement &amp; Refund Policy
          </h1>
          <p className="text-xs text-stone-500">
            Last Updated: October 2026 · Sree Sathya Sai Silks, Varadaraja Nagar, Tirupati
          </p>
        </div>

        {/* Overview Box */}
        <div className="bg-[#5A6B44] text-stone-100 rounded-2xl p-5 sm:p-6 space-y-2 shadow-md">
          <div className="flex items-center gap-2 text-[#C85A3E] font-semibold text-xs uppercase tracking-wider">
            <RotateCcw className="w-4 h-4" />
            <span>Our Quality &amp; Authenticity Pledge</span>
          </div>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
            At Sree Sathya Sai Silks, every handcrafted saree, lehenga, and ready ensemble is curated with rigorous quality standards. If you receive an item with a transit defect, weaving flaw, or incorrect specification, we provide a structured resolution through replacement, exchange, or refund under the terms below.
          </p>
        </div>

        {/* Policy Content */}
        <div className="bg-[#F2E9DC] rounded-3xl border border-[#C85A3E]/40 p-6 sm:p-10 shadow-2xs space-y-8 text-xs sm:text-sm text-stone-700 leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#C85A3E]/25 pb-2">
              1. Return Window &amp; Notification Period
            </h2>
            <p>
              Customers may request a return or exchange within <strong>7 calendar days</strong> from the documented date of delivery.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-stone-600">
              <li>
                <strong>Damaged or Incorrect Items:</strong> Must be reported to our customer service desk within <strong>48 hours</strong> of receipt along with unboxing photographs or video showing the intact courier package and the reported defect.
              </li>
              <li>
                <strong>Sizing Exchanges:</strong> Standard catalog pieces may be exchanged for an alternative size within the 7-day period, subject to stock availability in our Tirupati boutique.
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#C85A3E]/25 pb-2">
              2. Eligibility Criteria for Returns &amp; Exchanges
            </h2>
            <p>To be eligible for a return or replacement, the product must satisfy the following conditions:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 space-y-1.5 text-xs text-emerald-950">
                <strong className="font-semibold text-emerald-900 block flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  Eligible for Return
                </strong>
                <ul className="list-disc pl-4 space-y-1 text-emerald-900/90">
                  <li>Unworn, unwashed, and odor-free garments</li>
                  <li>Original tags, folding, and garment bags intact</li>
                  <li>Defects confirmed via physical verification</li>
                  <li>Wrong item or size delivered by merchant error</li>
                </ul>
              </div>

              <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-3.5 space-y-1.5 text-xs text-rose-950">
                <strong className="font-semibold text-rose-900 block flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
                  Ineligible for Return (Final Sale)
                </strong>
                <ul className="list-disc pl-4 space-y-1 text-rose-900/90">
                  <li>Custom-stitched blouses and bespoke tailored fits</li>
                  <li>Sarees with falls, pico, or tassels already stitched</li>
                  <li>Items damaged due to customer mishandling</li>
                  <li>Products marked as Clearance / Final Sale</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#C85A3E]/25 pb-2">
              3. Return Authorization &amp; Step-by-Step Workflow
            </h2>
            <ol className="list-decimal pl-5 space-y-2 text-stone-600">
              <li>
                <strong>Initiate Request:</strong> Contact our Tirupati customer support team via WhatsApp at <a href="https://wa.me/917780668564" className="text-[#5A6B44] font-semibold underline">077806 68564</a> or email <strong>sreesathyasaisilks2@gmail.com</strong> with your Order ID and photo evidence.
              </li>
              <li>
                <strong>Evaluation &amp; RMA:</strong> Our boutique manager reviews the case within 24 business hours. If approved, a Return Merchandise Authorization (RMA) is generated.
              </li>
              <li>
                <strong>Reverse Pickup or Courier:</strong> Where reverse pickup service is supported by our courier partners at your pincode, our logistics team will schedule a pickup. If reverse pickup is unavailable in your locality, you may safely courier the package to our showroom address; verified return courier charges will be reimbursed.
              </li>
              <li>
                <strong>Inspection:</strong> Upon receipt at our Tirupati store, our quality team inspects the fabric, tags, and condition within 2 business days.
              </li>
            </ol>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#C85A3E]/25 pb-2">
              4. Refund Timelines &amp; Settlement Modes
            </h2>
            <p>
              Once a return passes quality verification, the refund is initiated according to the original payment method:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>
                <strong>Prepaid Orders (UPI / Cards / Net Banking):</strong> Refunds are processed back to the original source account via our authorized payment provider within <strong>5 to 7 business days</strong>. (Bank processing times may vary depending upon your card issuer).
              </li>
              <li>
                <strong>Cash on Delivery (COD) Orders:</strong> Refunds are credited via direct NEFT / IMPS bank transfer or UPI transfer after the customer provides their verified bank account details.
              </li>
              <li>
                <strong>Store Credit / Exchange:</strong> Customers who prefer an immediate exchange or Sree Sathya Sai Silks store voucher receive it instantaneously upon return clearance.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#C85A3E]/25 pb-2">
              5. Order Cancellation Policy
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-stone-600">
              <li>
                <strong>Before Dispatch:</strong> You may cancel any ready-to-wear order free of charge before it has been handed over to the courier (typically within 12–24 hours of placement). 100% of the amount will be refunded immediately.
              </li>
              <li>
                <strong>After Dispatch:</strong> Once handed over to the courier partner, an in-transit parcel cannot be cancelled directly. You may refuse delivery upon arrival, and a refund will be processed minus two-way transit logistics costs once returned.
              </li>
              <li>
                <strong>Custom Tailoring Orders:</strong> Cannot be cancelled once fabric cutting or blouse maggam work has commenced.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
