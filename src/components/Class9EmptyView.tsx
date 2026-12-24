import React from 'react';
import { BookOpen, ArrowRight } from 'lucide-react';
import { ContactPromoBanner } from './ContactPromoBanner';
import {
  class9Notes,
  class9Quizzes,
  class9Subjects,
  class9Tests
} from '../data/class9Data';

interface Class9EmptyViewProps {
  onSwitchToClass10: () => void;
  showContactBanner?: boolean;
}

export function Class9EmptyView({
  onSwitchToClass10,
  showContactBanner = false
}: Class9EmptyViewProps) {
  const hasContent =
    Object.keys(class9Subjects).length > 0 ||
    class9Notes.length > 0 ||
    class9Quizzes.length > 0 ||
    class9Tests.length > 0;

  return (
    <div className="w-full max-w-2xl mx-auto p-2.5 sm:p-3 space-y-4 pb-12">
      {/* Clean plain white, ink-saving empty state */}
      <div className="bg-white border border-stone-300 rounded-2xl p-6 sm:p-8 text-center space-y-3 shadow-xs">
        <div className="w-14 h-14 mx-auto rounded-full bg-white border border-stone-300 flex items-center justify-center text-stone-700">
          <BookOpen className="w-7 h-7" />
        </div>

        <p className="text-[11px] font-bold tracking-wider uppercase text-stone-500">
          Vidya Agent Coaching Centre • Class 9th
        </p>

        <h2 className="text-lg sm:text-xl font-black text-stone-900">
          Class 9th notes and tests will be added soon
        </h2>

        <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
          {hasContent
            ? 'कक्षा 9वीं की अध्ययन सामग्री लोड हो रही है।'
            : 'कक्षा 9वीं के नोट्स, PDF, क्विज़ और टेस्ट जल्द ही जोड़े जाएंगे। अभी कक्षा 10वीं की सभी अध्ययन सामग्री और फ्री टेस्ट उपलब्ध हैं।'}
        </p>

        <div className="pt-2">
          <button
            type="button"
            onClick={onSwitchToClass10}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border-2 border-stone-800 text-stone-900 hover:bg-stone-50 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <span>Go to Class 10th</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showContactBanner && <ContactPromoBanner />}
    </div>
  );
}
