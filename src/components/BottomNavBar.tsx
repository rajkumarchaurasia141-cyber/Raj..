import React from 'react';
import {
  Home,
  BookOpen,
  Radio,
  CheckSquare,
  Trophy,
  DownloadCloud,
  MessageCircle,
  User,
} from 'lucide-react';

interface BottomNavBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function BottomNavBar({ activeTab, onTabChange }: BottomNavBarProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'my_courses', label: 'Courses', icon: BookOpen },
    { id: 'live', label: 'Live', icon: Radio },
    { id: 'daily_quiz', label: 'Quiz', icon: CheckSquare },
    { id: 'leaderboard', label: 'Rank', icon: Trophy },
    { id: 'downloads', label: 'Notes', icon: DownloadCloud },
    { id: 'chat', label: 'Bihar Guru', icon: MessageCircle },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const activeIndex = navItems.findIndex((item) => item.id === activeTab);

  return (
    <nav className="print:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/92 backdrop-blur-lg border-t border-indigo-100/90 shadow-[0_-6px_26px_rgba(30,41,59,0.08)]">
      <div className="relative max-w-4xl mx-auto grid grid-cols-8 px-1 py-1.5">
        {/* Smooth Gliding Active Top Indicator */}
        {activeIndex >= 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1 right-1 grid grid-cols-8"
          >
            <div
              className="flex justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: `translateX(${activeIndex * 100}%)` }}
            >
              <span className="h-[3px] w-7 sm:w-9 rounded-b-full bg-gradient-to-r from-amber-400 via-indigo-600 to-emerald-500 shadow-[0_2px_8px_rgba(79,70,229,0.45)]" />
            </div>
          </div>
        )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`min-h-[44px] py-1 px-0.5 rounded-xl flex flex-col items-center justify-center transition-all duration-150 cursor-pointer select-none active:scale-[0.92] ${
                isActive
                  ? 'text-indigo-700 font-black'
                  : 'text-slate-500 hover:text-slate-900 font-semibold'
              }`}
            >
              <span
                className={`p-1 rounded-lg transition-all duration-200 ${
                  isActive ? 'bg-indigo-50 text-indigo-700 -translate-y-0.5' : ''
                }`}
              >
                <Icon className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
              </span>
              <span className="text-[8.5px] sm:text-[9.5px] tracking-tight mt-0.5 whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
