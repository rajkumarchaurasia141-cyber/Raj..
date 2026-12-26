import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  ChevronRight, 
  CheckCircle2, 
  ShieldCheck, 
  MessageCircle,
  Instagram,
  Youtube,
  ArrowRight,
  BookOpen,
  Globe,
  FlaskConical,
  ListChecks,
  GraduationCap,
  Landmark,
  Compass,
  Scale,
  TrendingUp,
  Bell,
  FileText
} from 'lucide-react';
import { ClassRoutineModal } from './ClassRoutineModal';
import { NcertBooksModal } from './NcertBooksModal';
import { SocialMediaModal } from './SocialMediaModal';
import { ContactPromoBanner } from './ContactPromoBanner';
import { getDevicePushState } from '../services/pushNotificationService';

interface HomeScreenProps {
  onSelect?: (subjectId: string) => void;
  onOpenSubject?: (subjectId: string) => void;
  onNavigateTab?: (tab: string) => void;
  onOpenVip?: () => void;
  onOpenNotifications?: () => void;
}

export function HomeScreen({ onSelect, onOpenSubject, onNavigateTab, onOpenNotifications }: HomeScreenProps) {
  const { subjects, paidNotes, motivationalQuotes, appConfig } = useData();
  const { isAdmin, user } = useAuth();
  const handleSelectSubject = onSelect || onOpenSubject || (() => {});

  const [showRoutine, setShowRoutine] = useState(false);
  const [showNcert, setShowNcert] = useState(false);
  const [showSocial, setShowSocial] = useState(false);
  const pushState = getDevicePushState();

  const handleFeatureNavigate = (id: string) => {
    switch (id) {
      case 'course':
        if (onNavigateTab) {
          onNavigateTab('my_courses');
        } else {
          handleSelectSubject('sanskrit');
        }
        break;
      case 'test_pdfs':
      case 'crash_course':
        if (onNavigateTab) {
          onNavigateTab('crash_course');
        }
        break;
      case 'daily_test':
        if (onNavigateTab) {
          onNavigateTab('daily_test');
        }
        break;
      case 'pyqs':
        if (onNavigateTab) {
          onNavigateTab('pyqs');
        }
        break;
      default:
        break;
    }
  };

  const handleOpenSubjectCard = (subjectId: string) => {
    handleSelectSubject(subjectId);
  };

  // Retrieve actual chapter/note counts from existing application data
  const getSubjectChapterCount = (id: string): number => {
    if (id === 'math') {
      return subjects['math']?.chapters?.length ?? subjects['mathematics']?.chapters?.length ?? 0;
    }
    if (id === 'science') {
      return subjects['science']?.chapters?.length ?? 0;
    }
    if (id === 'social_science' || id === 'sst') {
      const directCount = subjects['social_science']?.chapters?.length || subjects['sst']?.chapters?.length || 0;
      if (directCount > 0) return directCount;
      return (
        (subjects['history']?.chapters?.length || 0) +
        (subjects['geography']?.chapters?.length || 0) +
        (subjects['political_science']?.chapters?.length || 0) +
        (subjects['economics']?.chapters?.length || 0)
      );
    }
    if (id === 'hindi') {
      return subjects['hindi']?.chapters?.length ?? 0;
    }
    if (id === 'sanskrit') {
      return subjects['sanskrit']?.chapters?.length ?? 0;
    }
    if (id === 'english') {
      const chCount = subjects['english']?.chapters?.length || 0;
      if (chCount > 0) return chCount;
      const noteCount = paidNotes?.filter(n => n.subjectId === 'english').length || 0;
      return noteCount;
    }
    return subjects[id]?.chapters?.length ?? 0;
  };

  // Primary 6 subject cards with distinct vibrant gradient icon rings & soft colored shadows
  const primarySubjectCards = [
    {
      id: 'math',
      name: 'गणित',
      chaptersCount: getSubjectChapterCount('math'),
      ringBg: 'from-rose-500 via-orange-500 to-amber-400',
      innerBg: 'from-rose-500 to-amber-500',
      cardBorder: 'border-orange-200/80 hover:border-orange-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(249,115,22,0.12)] hover:shadow-[0_12px_28px_rgba(249,115,22,0.2)]',
      countText: 'text-orange-700',
      hoverTitle: 'group-hover:text-orange-700',
      renderIcon: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white fill-current">
          <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
          <circle cx="17" cy="7" r="3.6" />
          <polygon points="7,13.5 3.2,20.5 10.8,20.5" />
          <path d="M17 13.5v7M13.5 17h7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )
    },
    {
      id: 'science',
      name: 'विज्ञान',
      chaptersCount: getSubjectChapterCount('science'),
      ringBg: 'from-cyan-400 via-sky-500 to-blue-600',
      innerBg: 'from-cyan-500 to-blue-600',
      cardBorder: 'border-sky-200/80 hover:border-sky-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(14,165,233,0.12)] hover:shadow-[0_12px_28px_rgba(14,165,233,0.2)]',
      countText: 'text-sky-700',
      hoverTitle: 'group-hover:text-sky-700',
      renderIcon: () => <FlaskConical className="w-6 h-6 text-white stroke-[2.2]" />
    },
    {
      id: 'social_science',
      name: 'सामाजिक विज्ञान (SST)',
      chaptersCount: getSubjectChapterCount('social_science'),
      ringBg: 'from-emerald-400 via-green-500 to-teal-600',
      innerBg: 'from-emerald-500 to-teal-600',
      cardBorder: 'border-emerald-200/80 hover:border-emerald-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(16,185,129,0.12)] hover:shadow-[0_12px_28px_rgba(16,185,129,0.2)]',
      countText: 'text-emerald-700',
      hoverTitle: 'group-hover:text-emerald-700',
      renderIcon: () => <Globe className="w-6 h-6 text-white stroke-[2.2]" />
    },
    {
      id: 'hindi',
      name: 'हिंदी',
      chaptersCount: getSubjectChapterCount('hindi'),
      ringBg: 'from-sky-400 via-blue-500 to-indigo-500',
      innerBg: 'from-sky-500 to-indigo-600',
      cardBorder: 'border-indigo-200/80 hover:border-indigo-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(59,130,246,0.12)] hover:shadow-[0_12px_28px_rgba(59,130,246,0.2)]',
      countText: 'text-indigo-700',
      hoverTitle: 'group-hover:text-indigo-700',
      renderIcon: () => <BookOpen className="w-6 h-6 text-white stroke-[2.2]" />
    },
    {
      id: 'sanskrit',
      name: 'संस्कृत',
      chaptersCount: getSubjectChapterCount('sanskrit'),
      ringBg: 'from-teal-400 via-teal-500 to-emerald-500',
      innerBg: 'from-teal-500 to-emerald-600',
      cardBorder: 'border-teal-200/80 hover:border-teal-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(20,184,166,0.12)] hover:shadow-[0_12px_28px_rgba(20,184,166,0.2)]',
      countText: 'text-teal-700',
      hoverTitle: 'group-hover:text-teal-700',
      renderIcon: () => <BookOpen className="w-6 h-6 text-white stroke-[2.2]" />
    },
    {
      id: 'english',
      name: 'English',
      chaptersCount: getSubjectChapterCount('english'),
      ringBg: 'from-lime-400 via-green-500 to-emerald-500',
      innerBg: 'from-lime-500 to-emerald-600',
      cardBorder: 'border-lime-200/90 hover:border-emerald-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(132,204,22,0.14)] hover:shadow-[0_12px_28px_rgba(16,185,129,0.2)]',
      countText: 'text-emerald-700',
      hoverTitle: 'group-hover:text-emerald-700',
      renderIcon: () => <BookOpen className="w-6 h-6 text-white stroke-[2.2]" />
    }
  ];

  // Include any additional existing subjects from application data so no existing subject or chapter is removed
  const ignoredDuplicateKeys = new Set([
    'math', 'mathematics', 'science', 'social_science', 'sst', 'hindi', 'sanskrit', 'english',
    'arthashastra', 'bhugol', 'polscience', 'civics'
  ]);

  const additionalSubjectMeta: Record<
    string,
    {
      name: string;
      ringBg: string;
      innerBg: string;
      cardBorder: string;
      cardShadow: string;
      countText: string;
      hoverTitle: string;
      renderIcon: () => React.ReactNode;
    }
  > = {
    history: {
      name: 'इतिहास (History)',
      ringBg: 'from-orange-400 via-red-500 to-rose-500',
      innerBg: 'from-orange-600 to-rose-600',
      cardBorder: 'border-rose-200/80 hover:border-rose-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(225,29,72,0.11)] hover:shadow-[0_12px_28px_rgba(225,29,72,0.18)]',
      countText: 'text-rose-700',
      hoverTitle: 'group-hover:text-rose-700',
      renderIcon: () => <Landmark className="w-6 h-6 text-white stroke-[2.2]" />
    },
    geography: {
      name: 'भूगोल (Geography)',
      ringBg: 'from-teal-400 via-cyan-500 to-emerald-600',
      innerBg: 'from-teal-600 to-emerald-700',
      cardBorder: 'border-teal-200/80 hover:border-teal-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(13,148,136,0.11)] hover:shadow-[0_12px_28px_rgba(13,148,136,0.18)]',
      countText: 'text-teal-700',
      hoverTitle: 'group-hover:text-teal-700',
      renderIcon: () => <Compass className="w-6 h-6 text-white stroke-[2.2]" />
    },
    political_science: {
      name: 'राजनीति शास्त्र (Civics)',
      ringBg: 'from-violet-400 via-purple-500 to-indigo-600',
      innerBg: 'from-violet-600 to-indigo-600',
      cardBorder: 'border-violet-200/80 hover:border-violet-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(124,58,237,0.11)] hover:shadow-[0_12px_28px_rgba(124,58,237,0.18)]',
      countText: 'text-violet-700',
      hoverTitle: 'group-hover:text-violet-700',
      renderIcon: () => <Scale className="w-6 h-6 text-white stroke-[2.2]" />
    },
    economics: {
      name: 'अर्थशास्त्र (Economics)',
      ringBg: 'from-amber-400 via-orange-500 to-yellow-500',
      innerBg: 'from-amber-500 to-orange-600',
      cardBorder: 'border-amber-200/80 hover:border-amber-400/90',
      cardShadow: 'shadow-[0_6px_20px_rgba(245,158,11,0.12)] hover:shadow-[0_12px_28px_rgba(245,158,11,0.2)]',
      countText: 'text-amber-700',
      hoverTitle: 'group-hover:text-amber-700',
      renderIcon: () => <TrendingUp className="w-6 h-6 text-white stroke-[2.2]" />
    }
  };

  const additionalSubjectCards = Object.values(subjects)
    .filter((sub: any) => sub && sub.id && !ignoredDuplicateKeys.has(sub.id))
    .map((sub: any) => {
      const meta = additionalSubjectMeta[sub.id];
      return {
        id: sub.id,
        name: meta?.name || sub.subject_name_hindi || sub.subject_name || sub.id,
        chaptersCount: sub.chapters?.length ?? 0,
        ringBg: meta?.ringBg || 'from-indigo-400 to-blue-600',
        innerBg: meta?.innerBg || 'from-indigo-500 to-blue-700',
        cardBorder: meta?.cardBorder || 'border-indigo-200/80 hover:border-indigo-400/90',
        cardShadow: meta?.cardShadow || 'shadow-[0_6px_20px_rgba(79,70,229,0.11)] hover:shadow-[0_12px_28px_rgba(79,70,229,0.18)]',
        countText: meta?.countText || 'text-indigo-700',
        hoverTitle: meta?.hoverTitle || 'group-hover:text-indigo-700',
        renderIcon: meta?.renderIcon || (() => <BookOpen className="w-6 h-6 text-white stroke-[2.2]" />)
      };
    });

  const allSubjectCards = [...primarySubjectCards, ...additionalSubjectCards];

  return (
    <div className="p-3 sm:p-4 w-full max-w-3xl mx-auto space-y-4 pb-12">
      {/* Admin Quick Access Strip */}
      {isAdmin && (
        <div className="animate-card-rise stagger-1 bg-white/92 backdrop-blur-sm border border-indigo-200/80 rounded-2xl p-2.5 px-3 text-slate-900 flex items-center justify-between shadow-[0_6px_20px_rgba(79,70,229,0.08)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-500/25">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-900 truncate">
                <span>एडमिन मोड सक्रिय</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-indigo-700 font-bold">सुपर एडमिन</span>
              </div>
              <p className="text-[10.5px] text-slate-500 truncate">
                नमस्ते {user?.name || 'राजकुमार sir'}!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => onNavigateTab && onNavigateTab('admin_daily_test')}
              className="px-2.5 py-1.5 bg-gradient-to-r from-amber-300 to-orange-300 hover:brightness-105 text-slate-950 font-black text-[10.5px] rounded-xl transition-all active:scale-[0.95] flex items-center gap-1 cursor-pointer shadow-xs whitespace-nowrap"
              title="Daily Test Manager"
            >
              <span>डेली टेस्ट</span>
            </button>
            <button
              onClick={() => onNavigateTab && onNavigateTab('admin')}
              className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10.5px] rounded-xl transition-all active:scale-[0.95] flex items-center gap-1 cursor-pointer shadow-xs whitespace-nowrap"
            >
              <span>एडमिन पैनल</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Motivational Quote Strip with subtle animated sparkle */}
      {motivationalQuotes.filter(q => q.isActive).length > 0 && (
        <div className="animate-card-rise stagger-1 bg-white/92 backdrop-blur-sm border border-amber-200/90 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 shadow-[0_6px_18px_rgba(245,158,11,0.09)]">
          <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 border border-amber-200 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-amber-600 animate-sparkle-pulse" />
          </span>
          <span className="text-[10.5px] font-black text-amber-700 tracking-wide shrink-0">
            सुविचार
          </span>
          <span className="text-slate-300 shrink-0" aria-hidden="true">|</span>
          <p className="text-[11.5px] font-bold text-slate-800 truncate">
            "{motivationalQuotes.filter(q => q.isActive)[0]?.quote}"
          </p>
        </div>
      )}

      {/* Student Smart Push Notification Opt-In Bar */}
      {onOpenNotifications && (!pushState.subscribed || pushState.permission !== 'granted') && (
        <div
          onClick={onOpenNotifications}
          className="animate-card-rise stagger-2 coaching-card bg-white/95 border border-rose-200/90 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 shadow-[0_6px_20px_rgba(225,29,72,0.08)] cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-rose-500/25">
              <Bell className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-slate-900 truncate">
                नए नोट्स, डेली टेस्ट और लाइव क्लास का तुरंत अलर्ट पाएं
              </p>
              <p className="text-[10px] font-semibold text-slate-500 truncate">
                Vidya Agent Coaching Centre · स्मार्ट स्टडी रिमाइंडर · 100% मुफ़्त
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenNotifications();
            }}
            className="px-3 py-1.5 bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-105 text-white font-black text-[11px] rounded-xl shadow-sm active:scale-[0.95] shrink-0 cursor-pointer whitespace-nowrap"
          >
            Notifications चालू करें
          </button>
        </div>
      )}

      {/* Top Test & Daily Test Quick Access (Vibrant Coaching Identity) */}
      <div className="space-y-3 animate-card-rise stagger-2">
        <div className="text-center space-y-0.5">
          <h3 className="text-[15px] sm:text-lg font-black text-indigo-950 tracking-tight">
            अब हज़ारों बच्चों के साथ टेस्ट दीजिये
          </h3>
          <p className="text-[11px] font-semibold text-slate-500">
            Daily Live · 30 VVI MCQ · 100-Set PYQ Test
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          {/* Daily Live Test Card (Emerald / Teal Accent) */}
          <button
            type="button"
            onClick={() => handleFeatureNavigate('daily_test')}
            className="coaching-card bg-white/95 rounded-2xl border border-emerald-200/85 hover:border-emerald-400 shadow-[0_6px_22px_rgba(16,185,129,0.14)] hover:shadow-[0_12px_30px_rgba(16,185,129,0.22)] cursor-pointer overflow-hidden group flex flex-col justify-between text-center"
          >
            <div className="pt-4 pb-2.5 px-2 flex flex-col items-center w-full">
              <div className="p-[3px] rounded-full bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-500 shadow-md shadow-emerald-500/25 mb-2 group-hover:scale-105 transition-transform">
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white border-2 border-white">
                  <ListChecks className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                </div>
              </div>
              <span className="text-[10px] sm:text-[11px] font-bold text-emerald-700 leading-tight">
                Daily Live Test
              </span>
            </div>
            <div className="w-full border-t border-emerald-100 py-2 px-1.5 bg-gradient-to-b from-emerald-50/40 to-white">
              <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                Daily Test
              </h4>
            </div>
          </button>

          {/* 30 VVI MCQ Test Card (Indigo / Purple Accent) */}
          <button
            type="button"
            onClick={() => handleFeatureNavigate('crash_course')}
            className="coaching-card bg-white/95 rounded-2xl border border-indigo-200/85 hover:border-indigo-400 shadow-[0_6px_22px_rgba(79,70,229,0.14)] hover:shadow-[0_12px_30px_rgba(79,70,229,0.22)] cursor-pointer overflow-hidden group flex flex-col justify-between text-center"
          >
            <div className="pt-4 pb-2.5 px-2 flex flex-col items-center w-full">
              <div className="p-[3px] rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-500 shadow-md shadow-indigo-500/25 mb-2 group-hover:scale-105 transition-transform">
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white border-2 border-white">
                  <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                </div>
              </div>
              <span className="text-[10px] sm:text-[11px] font-bold text-indigo-700 leading-tight">
                30 VVI MCQ
              </span>
            </div>
            <div className="w-full border-t border-indigo-100 py-2 px-1.5 bg-gradient-to-b from-indigo-50/40 to-white">
              <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-indigo-700 transition-colors">
                Test
              </h4>
            </div>
          </button>

          {/* PYQ 100-Set Test & Quiz Hub Card (India Tricolor Accent) */}
          <button
            type="button"
            onClick={() => handleFeatureNavigate('pyqs')}
            className="coaching-card bg-white/95 rounded-2xl border border-amber-200/90 hover:border-amber-400 shadow-[0_6px_22px_rgba(249,115,22,0.14)] hover:shadow-[0_12px_30px_rgba(30,58,138,0.2)] cursor-pointer overflow-hidden group flex flex-col justify-between text-center relative"
          >
            <div className="pt-4 pb-2.5 px-2 flex flex-col items-center w-full">
              <div className="p-[3px] rounded-full bg-gradient-to-br from-[#FF9933] via-[#1E3A8A] to-[#138808] shadow-md shadow-orange-500/20 mb-2 group-hover:scale-105 transition-transform">
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-gradient-to-br from-[#000080] to-indigo-700 flex items-center justify-center text-white border-2 border-white">
                  <FileText className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                </div>
              </div>
              <span className="text-[10px] sm:text-[11px] font-bold text-amber-700 leading-tight">
                100 Sets · 2027
              </span>
            </div>
            <div className="w-full border-t border-amber-100 py-2 px-1.5 bg-gradient-to-b from-amber-50/40 to-white">
              <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-[#000080] transition-colors">
                PYQ Test
              </h4>
            </div>
          </button>
        </div>
      </div>

      {/* Subject-Wise Study Cards Section (Vibrant 2-Column Grid) */}
      <div className="space-y-3 pt-1">
        <div className="text-center space-y-0.5 animate-card-rise stagger-3">
          <h2 className="text-[15px] sm:text-lg font-black text-indigo-950 tracking-tight">
            अब होगी हर विषय की पूरी तैयारी
          </h2>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
            अपने विषय का चयन करें
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-3.5">
          {allSubjectCards.map((sub, idx) => (
            <button
              type="button"
              key={sub.id}
              onClick={() => handleOpenSubjectCard(sub.id)}
              className={`animate-card-rise stagger-${Math.min(8, (idx % 6) + 3)} coaching-card bg-white/95 rounded-2xl border ${sub.cardBorder} ${sub.cardShadow} cursor-pointer overflow-hidden group flex flex-col justify-between text-center`}
            >
              {/* Gradient Icon Ring & Chapter Count */}
              <div className="pt-4 pb-2.5 px-3 flex flex-col items-center w-full">
                <div className={`p-[3px] rounded-full bg-gradient-to-br ${sub.ringBg} shadow-sm mb-2.5 group-hover:scale-105 transition-transform`}>
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${sub.innerBg} flex items-center justify-center text-white border-2 border-white`}>
                    {sub.renderIcon()}
                  </div>
                </div>
                <span className={`text-[11px] sm:text-xs font-bold tabular-nums ${sub.countText}`}>
                  {sub.chaptersCount} Chapters
                </span>
              </div>

              {/* Bottom Divider & Subject Name */}
              <div className="w-full border-t border-slate-100 py-2.5 px-2.5 bg-white">
                <h3 className={`text-sm sm:text-base font-black text-slate-900 leading-snug transition-colors ${sub.hoverTitle}`}>
                  {sub.name}
                </h3>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Free Study Campaign Announcement */}
      <div className="animate-card-rise stagger-5 bg-white/95 border border-emerald-200/80 rounded-2xl p-3.5 flex items-center justify-between shadow-[0_6px_20px_rgba(16,185,129,0.08)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-black text-slate-900">100% मुफ़्त शिक्षा अभियान</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
              बिहार बोर्ड परीक्षा की तैयारी के लिए सभी कोर्सेज, टेस्ट सीरीज और पीडीएफ नोट्स पूर्ण रूप से मुफ्त उपलब्ध हैं।
            </p>
          </div>
        </div>
      </div>

      {/* Connect With Us Section (WhatsApp, Instagram, YouTube) */}
      <div className="space-y-2.5 animate-card-rise stagger-6">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-black text-slate-900">
            Connect With Us (जुड़ें)
          </h3>
          <span className="text-[10.5px] text-slate-500 font-semibold">Official Social Media</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {/* WhatsApp Card */}
          <a
            href={`https://wa.me/91${appConfig.whatsappNumber || '9241511070'}?text=${encodeURIComponent('नमस्ते सर, मुझे Vidya Agent Coaching Centre कोर्स की जानकारी चाहिए।')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="coaching-card bg-white/95 rounded-2xl p-3 border border-emerald-200/80 hover:border-emerald-400 shadow-[0_6px_18px_rgba(16,185,129,0.1)] flex flex-col items-center text-center justify-between group cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white shadow-sm shadow-emerald-500/25 group-hover:scale-105 transition-transform shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="w-full mt-2 space-y-0.5">
              <h4 className="text-xs font-black text-slate-900 tracking-tight group-hover:text-emerald-700 transition-colors">
                WhatsApp
              </h4>
              <p className="text-[10px] font-bold text-emerald-700">
                Connect Now
              </p>
            </div>
          </a>

          {/* Instagram Card */}
          <a
            href={appConfig.instagramUrl || 'https://instagram.com/unbroken_raj_01'}
            target="_blank"
            rel="noopener noreferrer"
            className="coaching-card bg-white/95 rounded-2xl p-3 border border-rose-200/80 hover:border-rose-400 shadow-[0_6px_18px_rgba(225,29,72,0.1)] flex flex-col items-center text-center justify-between group cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center shadow-sm shadow-rose-500/25 group-hover:scale-105 transition-transform shrink-0">
              <Instagram className="w-5 h-5" />
            </div>
            <div className="w-full mt-2 space-y-0.5">
              <h4 className="text-xs font-black text-slate-900 tracking-tight group-hover:text-rose-700 transition-colors">
                Instagram
              </h4>
              <p className="text-[10px] font-bold text-rose-700">
                Follow Now
              </p>
            </div>
          </a>

          {/* YouTube Card */}
          <a
            href={appConfig.youtubeUrl || 'https://youtube.com'}
            target="_blank"
            rel="noopener noreferrer"
            className="coaching-card bg-white/95 rounded-2xl p-3 border border-red-200/80 hover:border-red-400 shadow-[0_6px_18px_rgba(239,68,68,0.1)] flex flex-col items-center text-center justify-between group cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center text-white shadow-sm shadow-red-500/25 group-hover:scale-105 transition-transform shrink-0">
              <Youtube className="w-5 h-5" />
            </div>
            <div className="w-full mt-2 space-y-0.5">
              <h4 className="text-xs font-black text-slate-900 tracking-tight group-hover:text-red-700 transition-colors">
                YouTube
              </h4>
              <p className="text-[10px] font-bold text-red-700">
                Subscribe
              </p>
            </div>
          </a>
        </div>

        {/* Director Raj Sir Paid Notes Promo Banner (Plain White, Ink-Saving) */}
        <ContactPromoBanner />
      </div>

      {/* Bihar Guru AI Assistant Card */}
      <div
        onClick={() => onNavigateTab && onNavigateTab('chat')}
        className="animate-card-rise stagger-7 coaching-card bg-white/95 rounded-2xl p-4 shadow-[0_8px_24px_rgba(79,70,229,0.1)] border border-indigo-200/85 hover:border-indigo-400 group cursor-pointer relative overflow-hidden"
      >
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-black text-slate-900 text-sm sm:text-base leading-tight group-hover:text-indigo-700 transition-colors">
                  बिहार गुरु (Bihar Guru) AI Assistant
                </h4>
              </div>
              <p className="text-xs text-indigo-700 mt-0.5 font-bold">
                BSEB Class 10 · All Subjects Doubt Solver
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                आसान भाषा में समझें और परीक्षा अनुसार सटीक उत्तर पाएं
              </p>
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white text-indigo-700 flex items-center justify-center transition-all shrink-0 ml-2">
            <ChevronRight className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Modals */}
      {showRoutine && <ClassRoutineModal onClose={() => setShowRoutine(false)} />}
      {showNcert && <NcertBooksModal onClose={() => setShowNcert(false)} onOpenSubject={(id) => handleSelectSubject(id)} />}
      {showSocial && <SocialMediaModal onClose={() => setShowSocial(false)} />}
    </div>
  );
}
