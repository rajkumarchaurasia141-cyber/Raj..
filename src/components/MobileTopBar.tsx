import React from 'react';
import { Menu, Bell, Crown, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AppLogo } from './AppLogo';

interface MobileTopBarProps {
  onOpenDrawer: () => void;
  onOpenNotifications: () => void;
  onOpenVip: () => void;
  onOpenAdmin: () => void;
  onGoHome?: () => void;
  unreadCount?: number;
}

export function MobileTopBar({
  onOpenDrawer,
  onOpenNotifications,
  onOpenVip,
  onOpenAdmin,
  onGoHome,
  unreadCount = 2
}: MobileTopBarProps) {
  const { isVIP, isAdmin, vipDetails } = useAuth();
  const daysLeft = vipDetails?.daysRemaining;

  return (
    <header className="print:hidden sticky top-0 z-30 bg-white/88 backdrop-blur-lg shadow-[0_4px_20px_rgba(30,41,59,0.06)] shrink-0">
      <div className="px-3 sm:px-4 py-2.5 flex items-center justify-between">
        {/* Left: Hamburger Menu Button & Brand */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onOpenDrawer}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-800 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[0.94] transition-all cursor-pointer shrink-0 border border-transparent hover:border-indigo-200/80"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand / Logo */}
          <div
            className="flex items-center gap-2.5 min-w-0 cursor-pointer group active:scale-[0.98] transition-transform"
            onClick={onGoHome}
            title="होम पर जाएँ"
          >
            <div className="p-[2px] rounded-full bg-gradient-to-br from-amber-400 via-orange-400 to-indigo-600 shadow-sm shrink-0">
              <AppLogo
                variant="circle"
                className="w-9 h-9 bg-white rounded-full group-hover:scale-105 transition-transform"
              />
            </div>
            <div className="leading-tight min-w-0">
              <span className="text-xs sm:text-sm font-black text-slate-900 tracking-tight block truncate">
                Vidya Agent Coaching Centre
              </span>
              <span className="text-[9.5px] font-bold text-indigo-700/80 tracking-wide block truncate">
                Class 9th &amp; 10th · Bihar Board
              </span>
            </div>
          </div>
        </div>

        {/* Right: Shimmering VIP + Notifications + Admin */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* VIP Button with gentle shimmer */}
          <button
            onClick={onOpenVip}
            className={`vip-shimmer-btn text-[11px] font-extrabold px-2.5 sm:px-3 py-1.5 rounded-full flex items-center gap-1 active:scale-[0.95] transition-all cursor-pointer shrink-0 ${
              isVIP
                ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-slate-900 border border-amber-400/80 shadow-sm shadow-amber-500/20'
                : vipDetails?.isExpired
                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                : 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-slate-900 border border-amber-400/80 shadow-sm shadow-amber-500/20 hover:brightness-105'
            }`}
            title="VIP प्लान देखें"
          >
            <Crown className="w-3.5 h-3.5 fill-amber-600 text-amber-700 shrink-0 relative z-10" />
            <span className="whitespace-nowrap relative z-10 tabular-nums">
              {isVIP
                ? daysLeft && daysLeft < 999
                  ? `${daysLeft}d VIP`
                  : 'VIP Active'
                : vipDetails?.isExpired
                ? 'रिन्यू करें'
                : '₹99 VIP'}
            </span>
          </button>

          {/* Notification Bell */}
          <button
            onClick={onOpenNotifications}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-800 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[0.94] transition-all relative cursor-pointer shrink-0 border border-transparent hover:border-indigo-200/80"
            title="सूचनाएं (Notifications)"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-600 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Admin Link */}
          {isAdmin && (
            <button
              onClick={onOpenAdmin}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 text-amber-300 hover:from-indigo-900 hover:to-slate-900 active:scale-[0.94] transition-all cursor-pointer shrink-0 shadow-md ring-1 ring-amber-400/40"
              title="एडमिन पैनल"
            >
              <ShieldCheck className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Subtle gold-to-indigo accent rule */}
      <div className="h-[2px] w-full bg-gradient-to-r from-amber-400/80 via-indigo-500/75 to-emerald-400/75" />
    </header>
  );
}
