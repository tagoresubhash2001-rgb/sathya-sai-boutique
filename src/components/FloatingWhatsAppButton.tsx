import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { sanitizeWhatsAppNumber } from '../services/whatsappService';
import { X } from 'lucide-react';

export const FloatingWhatsAppButton: React.FC = () => {
  const { storeSettings } = useCart();
  const [showTooltip, setShowTooltip] = useState(false);

  // Phone number resolution: storeSettings or default Sree Sathya Sai Silks WhatsApp
  const rawNumber = storeSettings?.whatsapp || '+91 77806 68564';
  const cleanNumber = sanitizeWhatsAppNumber(rawNumber);

  // Default friendly greeting
  const greeting = encodeURIComponent(
    'Namaste Sree Sathya Sai Silks! 🙏 I am exploring your handcrafted silk saree & ethnic wear collection and would like personal assistance.'
  );

  const whatsappHref = `https://wa.me/${cleanNumber}?text=${greeting}`;

  return (
    <div
      className="fixed bottom-24 right-5 sm:bottom-8 sm:right-8 z-40 flex items-center gap-3 select-none print:hidden"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Tooltip / Prompt bubble on desktop */}
      <div
        className={`hidden sm:flex items-center gap-2 bg-[#5A6B44] text-white text-xs px-3.5 py-2 rounded-2xl shadow-xl transition-all duration-300 pointer-events-auto border border-[#5A6B44] ${
          showTooltip ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 pointer-events-none'
        }`}
      >
        <span className="font-medium">Chat with Sree Sathya Sai Silks</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowTooltip(false);
          }}
          className="text-stone-400 hover:text-white ml-1"
          aria-label="Dismiss tooltip"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

      {/* Floating Circle Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Sree Sathya Sai Silks on WhatsApp"
        className="group relative flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-[#25D366]/40"
      >
        {/* Subtle Pulse ring */}
        <span className="absolute -inset-1 rounded-full bg-[#25D366] opacity-30 group-hover:opacity-50 animate-ping pointer-events-none" />

        {/* WhatsApp Vector Icon */}
        <svg
          className="w-7 h-7 sm:w-8 sm:h-8 fill-current relative z-10 transition-transform group-hover:rotate-6"
          viewBox="0 0 24 24"
        >
          <path d="M12.031 2C6.504 2 2 6.504 2 12.031c0 1.905.534 3.688 1.455 5.213L2.072 22l4.898-1.353a9.98 9.98 0 0 0 5.061 1.385h.004c5.524 0 10.027-4.504 10.027-10.031C22.062 6.504 17.558 2 12.031 2zm0 18.25c-1.636 0-3.197-.47-4.542-1.285l-.326-.197-3.037.839.837-2.961-.213-.341a8.21 8.21 0 0 1-1.309-4.474c0-4.551 3.704-8.254 8.258-8.254 4.551 0 8.255 3.703 8.255 8.254 0 4.551-3.704 8.254-8.255 8.254zm4.843-6.177c-.266-.133-1.571-.776-1.815-.865-.243-.088-.42-.133-.598.133s-.687.865-.842 1.042c-.155.178-.311.2-.577.067s-1.127-.416-2.146-1.325c-.793-.707-1.328-1.581-1.484-1.847-.155-.266-.016-.41.117-.542.12-.119.266-.311.399-.466.133-.156.177-.267.266-.444.089-.178.044-.333-.022-.466s-.599-1.442-.821-1.975c-.216-.52-.435-.45-.599-.458l-.51-.01c-.177 0-.466.066-.71.333s-.931.91-.931 2.219c0 1.309.953 2.573 1.086 2.751.133.178 1.874 2.862 4.541 4.014.634.274 1.13.438 1.517.561.638.203 1.218.174 1.677.106.512-.077 1.571-.643 1.793-1.264.222-.622.222-1.154.155-1.265-.066-.111-.243-.178-.509-.311z" />
        </svg>
      </a>
    </div>
  );
};
