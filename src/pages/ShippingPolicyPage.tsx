import React from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';
import { Truck, Clock, ShieldCheck, MapPin, Phone, Mail, AlertCircle, ArrowLeft } from 'lucide-react';

export const ShippingPolicyPage: React.FC = () => {
  useSEO({
    title: 'Shipping Policy | Sree Sathya Sai Silks Tirupati',
    description: 'Learn about Sree Sathya Sai Silks shipping timelines, delivery coverage, dispatch processes, tracking, and courier partners from our boutique in Tirupati, Andhra Pradesh.'
  });

  return (
    <div className="min-h-screen bg-[#F3E9DC] py-8 sm:py-16 animate-in fade-in duration-300">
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
        <div className="border-b border-[#9F263E]/40 pb-6 space-y-2">
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#173F35] font-bold">
            Customer Information &amp; Transparency
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
            Shipping &amp; Delivery Policy
          </h1>
          <p className="text-xs text-stone-500">
            Last Updated: October 2026 · Operating from Sree Sathya Sai Silks Flagship, Varadaraja Nagar, Tirupati
          </p>
        </div>

        {/* Notice Card */}
        <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-xs text-amber-950 leading-relaxed">
          <Truck className="w-5 h-5 text-[#173F35] shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold block mb-0.5">Dispatched Directly from Our Tirupati Showroom</strong>
            Every handloom saree, bridal lehenga, kurti, and ethnic creation is physically inspected, carefully packed in protective wrapping, and dispatched directly from our flagship store in Varadaraja Nagar, Tirupati.
          </div>
        </div>

        {/* Policy Content Sections */}
        <div className="bg-[#FBF6EF] rounded-3xl border border-[#9F263E]/40 p-6 sm:p-10 shadow-2xs space-y-8 text-xs sm:text-sm text-stone-700 leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              1. Business Identity &amp; Dispatch Facility
            </h2>
            <p>
              This Shipping Policy governs order processing and deliveries for <strong>Sree Sathya Sai Silks</strong>. All orders are processed and dispatched from our primary retail store:
            </p>
            <div className="bg-[#F3E9DC] p-3.5 rounded-xl border border-[#9F263E]/40 space-y-1 text-xs">
              <p className="font-semibold text-stone-900">Sree Sathya Sai Silks</p>
              <p>Gandhi Road, Gandhi Road, Ashok Nagar,</p>
              <p>Tirupati, Andhra Pradesh — 517501, India.</p>
              <p>Customer Helpline: <a href="tel:07780668564" className="text-[#6E1724] font-semibold underline">077806 68564</a> · Email: sreesathyasaisilks2@gmail.com</p>
            </div>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              2. Order Processing &amp; Dispatch Timelines
            </h2>
            <p>
              It is important to distinguish between <strong>Order Processing Time</strong> and <strong>Transit (Courier) Time</strong>:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>
                <strong>Processing Time (Ready-to-Wear Items):</strong> In-stock sarees, dress materials, and ready kurtis are inspected, steam-pressed, and packaged within <strong>1 to 2 business days</strong> (Monday through Saturday, excluding major national holidays).
              </li>
              <li>
                <strong>Processing Time (Custom Blouse &amp; Tailoring):</strong> Orders requesting custom blouse stitching, maggam embroidery, or fall/pico finishing require an additional <strong>3 to 5 business days</strong> prior to dispatch.
              </li>
              <li>
                <strong>Order Confirmation:</strong> An automated confirmation email and SMS with your unique Sree Sathya Sai Silks Order ID is generated upon successful checkout.
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              3. Delivery Estimates &amp; Serviceable Pincodes
            </h2>
            <p>
              Transit timelines depend upon the delivery destination across India:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse border border-[#9F263E]/40">
                <thead>
                  <tr className="bg-[#F3E9DC] text-stone-900 font-semibold">
                    <th className="p-2.5 border border-[#9F263E]/40">Region / Destination</th>
                    <th className="p-2.5 border border-[#9F263E]/40">Estimated Transit Time</th>
                    <th className="p-2.5 border border-[#9F263E]/40">Courier Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#9F263E]/25 text-stone-600">
                  <tr>
                    <td className="p-2.5 border border-[#9F263E]/40 font-medium">Tirupati, Vijayawada &amp; Amaravati Capital Region</td>
                    <td className="p-2.5 border border-[#9F263E]/40">Same-Day or Next Business Day</td>
                    <td className="p-2.5 border border-[#9F263E]/40">Local Express Dispatch</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-[#9F263E]/40 font-medium">Andhra Pradesh &amp; Telangana (Hyderabad, Vizag, Tirupati)</td>
                    <td className="p-2.5 border border-[#9F263E]/40">1 to 3 Business Days</td>
                    <td className="p-2.5 border border-[#9F263E]/40">Surface / Air Express</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-[#9F263E]/40 font-medium">Metro Cities across India (Bengaluru, Chennai, Mumbai, Delhi)</td>
                    <td className="p-2.5 border border-[#9F263E]/40">2 to 4 Business Days</td>
                    <td className="p-2.5 border border-[#9F263E]/40">Express Delivery</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-[#9F263E]/40 font-medium">Rest of India (Tier 2/3 Cities &amp; Rural Hubs)</td>
                    <td className="p-2.5 border border-[#9F263E]/40">3 to 6 Business Days</td>
                    <td className="p-2.5 border border-[#9F263E]/40">Standard Surface Logistics</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-stone-500">
              *Delivery estimates are indicative. Deliveries may occasionally be delayed by severe weather, regional transport disruptions, state elections, or festive peak seasons (Diwali, Sankranti).
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              4. Shipping Charges &amp; Disclosures
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-stone-600">
              <li>
                <strong>Free Standard Delivery:</strong> Provided on all orders where cart subtotal is <strong>₹1,999 or above</strong>.
              </li>
              <li>
                <strong>Standard Shipping:</strong> A flat fee of <strong>₹99</strong> applies for orders below ₹1,999.
              </li>
              <li>
                <strong>Transparent Pricing:</strong> All delivery charges are calculated and clearly disclosed on the Checkout page before payment is finalized.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              5. Courier Logistics &amp; Real-Time Tracking
            </h2>
            <p>
              We partner with recognized logistics providers (including BlueDart, Delhivery, DTDC, and India Post) coordinated through our shipping management workflows. Once your parcel is handed over to the courier:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-stone-600">
              <li>You will receive an automated dispatch notification with your Courier Partner Name and AWB / Tracking Number.</li>
              <li>You can check your parcel's live transit milestones anytime using the <strong>Track Live Order</strong> feature in our website footer or navigation.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              6. Failed Delivery Attempts &amp; Return to Origin (RTO)
            </h2>
            <p>
              Couriers will attempt delivery up to <strong>3 times</strong> before returning an undelivered parcel to our Tirupati boutique. Please ensure your contact number is active and accurate. In case of an incorrect address or non-availability leading to an RTO shipment, our support team will reach out to confirm your corrected details prior to re-dispatch.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-serif font-bold text-stone-900 border-b border-[#9F263E]/25 pb-2">
              7. Damaged, Tampered, or Incomplete Shipments
            </h2>
            <p>
              If the outer courier parcel appears visibly damaged, torn, or re-taped upon delivery:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-stone-600">
              <li>Refuse delivery from the courier agent if the security seal is visibly broken.</li>
              <li>If accepted, record a continuous unboxing video clearly showing the sealed package, shipping label, and contents.</li>
              <li>Notify our boutique support within <strong>48 hours</strong> of delivery at <a href="tel:07780668564" className="text-[#6E1724] font-semibold underline">077806 68564</a> or via WhatsApp with photos/video of the issue.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
