import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { X, Scissors, Video, Calendar, MessageSquare, CheckCircle2 } from 'lucide-react';

export const EnquiryModal: React.FC = () => {
  const { isEnquiryOpen, setIsEnquiryOpen, addEnquiry } = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [type, setType] = useState<'general' | 'custom_stitching' | 'bridal_consultation' | 'order_help'>('custom_stitching');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!isEnquiryOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError('Please provide your name, phone number, and requirements.');
      return;
    }

    addEnquiry({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      type,
      subject: subject.trim() || `${type.replace('_', ' ').toUpperCase()} Enquiry`,
      message: message.trim(),
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setIsEnquiryOpen(false);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div className="bg-[#F2E9DC] max-w-xl w-full rounded-none shadow-2xl border border-[#C85A3E]/40 overflow-hidden relative p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[#C85A3E]/40 pb-3">
          <div className="flex items-center gap-2">
            <Scissors className="w-5 h-5 text-[#0D3B4E]" />
            <h3 className="text-xl font-serif font-semibold text-stone-900">
              Boutique Services & Bridal Styling
            </h3>
          </div>
          <button
            onClick={() => setIsEnquiryOpen(false)}
            className="p-1 text-stone-500 hover:text-stone-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
            <h4 className="text-lg font-serif font-semibold text-stone-900">
              Enquiry Received!
            </h4>
            <p className="text-xs text-stone-600 max-w-sm mx-auto">
              Our lead bridal stylist at Sree Sathya Sai Silks Tirupati will connect with you via WhatsApp or phone within a few hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-stone-700 font-semibold mb-1">Service Type *</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'custom_stitching', label: 'Custom Maggam Blouse', icon: <Scissors className="w-3.5 h-3.5" /> },
                  { id: 'bridal_consultation', label: 'Video Drape Call', icon: <Video className="w-3.5 h-3.5" /> },
                  { id: 'general', label: 'Store Appointment', icon: <Calendar className="w-3.5 h-3.5" /> },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setType(item.id as any)}
                    className={`p-2.5 border rounded flex flex-col items-center justify-center gap-1 transition-colors ${
                      type === item.id ? 'border-[#5A6B44] bg-[#5A6B44] text-white font-medium' : 'border-[#C85A3E]/40 bg-[#E6D7C3] text-stone-700'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Your Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rohini Chowdary"
                  className="w-full px-3 py-2 border border-[#C85A3E]/60 rounded focus:border-[#5A6B44] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Phone / WhatsApp Number *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 98480 12345"
                  className="w-full px-3 py-2 border border-[#C85A3E]/60 rounded focus:border-[#5A6B44] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">Email Address (Optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. rohini@example.com"
                className="w-full px-3 py-2 border border-[#C85A3E]/60 rounded focus:border-[#5A6B44] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">Requirements & Preferred Timing *</label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Mention the saree/lehenga you are looking at, event date, measurements or specific maggam design ideas..."
                className="w-full px-3 py-2 border border-[#C85A3E]/60 rounded focus:border-[#5A6B44] focus:outline-none"
              />
            </div>

            {error && <p className="text-rose-600 font-medium">{error}</p>}

            <div className="flex items-center justify-between pt-2">
              <a
                href="https://wa.me/917780668564?text=Hi%20Sree%20Sathya%20Sai%20Silks,%20I%20would%20like%20to%20consult%20regarding%20custom%20blouse%20stitching%20and%20bridal%20weaves."
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1B5E20] hover:underline flex items-center gap-1.5 font-medium"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Instant WhatsApp Chat</span>
              </a>

              <button
                type="submit"
                className="px-6 py-2.5 bg-[#5A6B44] hover:bg-[#48573A] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow"
              >
                Submit Request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
