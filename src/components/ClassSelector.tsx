import React from 'react';
import { GraduationCap, BookOpen } from 'lucide-react';

export type SelectedClass = '9' | '10';

interface ClassSelectorProps {
  selectedClass: SelectedClass;
  onChange: (next: SelectedClass) => void;
}

export function ClassSelector({ selectedClass, onChange }: ClassSelectorProps) {
  return (
    <div className="print:hidden w-full max-w-2xl mx-auto px-2.5 sm:px-3 pt-2.5 pb-1">
      <div
        role="tablist"
        aria-label="Select Class"
        className="bg-white border border-[#EADBB8] rounded-2xl p-1.5 shadow-xs grid grid-cols-2 gap-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedClass === '9'}
          onClick={() => onChange('9')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
            selectedClass === '9'
              ? 'bg-stone-900 text-white shadow-sm'
              : 'bg-white text-stone-700 hover:bg-stone-50 border border-transparent'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>Class 9th</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={selectedClass === '10'}
          onClick={() => onChange('10')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
            selectedClass === '10'
              ? 'bg-[#D8B45A] text-stone-950 shadow-sm'
              : 'bg-white text-stone-700 hover:bg-stone-50 border border-transparent'
          }`}
        >
          <GraduationCap className="w-4 h-4 shrink-0" />
          <span>Class 10th</span>
        </button>
      </div>
    </div>
  );
}
