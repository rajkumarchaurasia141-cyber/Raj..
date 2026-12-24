import React from 'react';
import { MessageCircle } from 'lucide-react';

const WHATSAPP_PROMO_URL =
  'https://wa.me/919241511070?text=%E0%A4%B8%E0%A4%B0%20%E0%A4%B9%E0%A4%AE%E0%A5%87%E0%A4%82%20%E0%A4%A8%E0%A5%8B%E0%A4%9F%E0%A5%8D%E0%A4%B8%20%E0%A4%9A%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%8F%20%E0%A4%9C%E0%A4%BE%E0%A4%A8%E0%A4%95%E0%A4%BE%E0%A4%B0%E0%A5%80';

export function ContactPromoBanner() {
  return (
    <div className="print:hidden bg-white border border-stone-300 rounded-2xl p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 text-center sm:text-left">
        <img
          src="./raj-sir.jpg"
          alt="Director Raj Sir"
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border border-stone-300 bg-white shrink-0"
        />

        <div className="flex-1 space-y-2">
          <p className="text-[11px] font-bold tracking-wider uppercase text-stone-600">
            VIDYA AGENT COACHING CENTRE
          </p>
          <h2 className="text-lg sm:text-xl font-black text-stone-900 leading-snug">
            All Subjects Paid Notes — ₹99
          </h2>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
            सभी टेस्ट, क्विज़ और मौजूदा नोट्स सिस्टम पहले की तरह 100% फ्री रहेंगे। परीक्षा की बेहतर तैयारी के लिए सभी विषयों के Detailed Paid Notes केवल ₹99 में उपलब्ध हैं।
          </p>
          <p className="text-[11px] font-semibold text-stone-500">
            Director: Raj Sir
          </p>

          <div className="pt-2">
            <a
              href={WHATSAPP_PROMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white border-2 border-emerald-700 text-emerald-800 hover:bg-emerald-50 text-xs sm:text-sm font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Contact Us on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
