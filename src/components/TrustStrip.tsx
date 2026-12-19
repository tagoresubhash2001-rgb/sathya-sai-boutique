import React from 'react';
import { Award, Truck, Scissors, Video } from 'lucide-react';

export const TrustStrip: React.FC = () => {
  const trustFeatures = [
    {
      icon: <Award className="w-5 h-5 text-[#173F35]" />,
      title: 'Artisanal Pure Silks',
      description: '100% Pure Mulberry Silk & Handloom Tested Zari'
    },
    {
      icon: <Truck className="w-5 h-5 text-[#173F35]" />,
      title: 'Free Express Shipping',
      description: 'Complimentary Pan-India delivery on orders > ₹1,999'
    },
    {
      icon: <Scissors className="w-5 h-5 text-[#173F35]" />,
      title: 'Custom Maggam Tailoring',
      description: 'In-house master blouse stitching at Tirupati boutique'
    },
    {
      icon: <Video className="w-5 h-5 text-[#173F35]" />,
      title: 'Video Drape Shopping',
      description: 'Inspect pallu & fabric live on WhatsApp video call'
    }
  ];

  return (
    <section className="bg-[#FBF6EF] border-b border-[#9F263E]/40 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {trustFeatures.map((feature, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#F3E9DC] border border-[#9F263E]/40 hover:shadow-sm hover:border-[#9F263E]/60 transition-all duration-200"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#FBF6EF] border border-[#EBE3D5] flex items-center justify-center shrink-0 shadow-2xs">
                {feature.icon}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  {feature.title}
                </h4>
                <p className="text-[11px] text-stone-500 leading-snug">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
