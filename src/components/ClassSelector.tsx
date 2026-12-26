import React from 'react';
import { GraduationCap, BookOpen } from 'lucide-react';

export type SelectedClass = '9' | '10';

interface ClassSelectorProps {
  selectedClass: SelectedClass;
  onChange: (next: SelectedClass) => void;
}

export function ClassSelector({ selectedClass, onChange }: ClassSelectorProps) {
  const isClass10 = selectedClass === '10';

  return (
    <div className="print:hidden w-full max-w-3xl mx-auto px-3 pt-3 pb-1 animate-card-rise">
      <div
        role="tablist"
        aria-label="Select Class"
        className="relative bg-white/90 backdrop-blur-md border border-indigo-200/70 rounded-2xl p-1.5 shadow-[0_6px_22px_rgba(79,70,229,0.08)] grid grid-cols-2"
      >
        {/* Sliding Animated Active Indicator */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isClass10
              ? 'translate-x-[calc(100%+6px)] bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 shadow-[0_4px_14px_rgba(245,158,11,0.32)]'
              : 'translate-x-1.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 shadow-[0_4px_14px_rgba(79,70,229,0.32)]'
          }`}
        />

        <button
          type="button"
          role="tab"
          aria-selected={!isClass10}
          onClick={() => onChange('9')}
          className={`relative z-10 min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-colors duration-200 cursor-pointer active:scale-[0.97] whitespace-nowrap ${
            !isClass10 ? 'text-white' : 'text-slate-700 hover:text-indigo-700'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>Class 9th</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={isClass10}
          onClick={() => onChange('10')}
          className={`relative z-10 min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-colors duration-200 cursor-pointer active:scale-[0.97] whitespace-nowrap ${
            isClass10 ? 'text-slate-950' : 'text-slate-700 hover:text-amber-700'
          }`}
        >
          <GraduationCap className="w-4 h-4 shrink-0" />
          <span>Class 10th</span>
        </button>
      </div>
    </div>
  );
}
