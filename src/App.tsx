import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { HomeScreen } from './components/HomeScreen';
import { SubjectsExplorer } from './components/SubjectsExplorer';
import { AdminPanel } from './components/AdminPanel';
import { PaywallModal } from './components/PaywallModal';
import { MobileTopBar } from './components/MobileTopBar';
import { BottomNavBar } from './components/BottomNavBar';
import { AppDrawer } from './components/AppDrawer';
import { NotificationsModal } from './components/NotificationsModal';
import { ClassRoutineModal } from './components/ClassRoutineModal';
import { SocialMediaModal } from './components/SocialMediaModal';
import { NcertBooksModal } from './components/NcertBooksModal';
import { DownloadsNotesView } from './components/DownloadsNotesView';
import { DoubtChatView } from './components/DoubtChatView';
import { ProfileView } from './components/ProfileView';
import { MyCoursesView } from './components/MyCoursesView';
import { LiveClassesView } from './components/LiveClassesView';
import { DailyQuizView } from './components/DailyQuizView';
import { TopperLeaderboardView } from './components/TopperLeaderboardView';
import { InstallAppBanner } from './components/InstallAppBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AboutView } from './components/AboutView';
import { ContactView } from './components/ContactView';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { Footer } from './components/Footer';
import { AiTeacherStudioView } from './components/AiTeacherStudioView';
import { CartoonStudioView } from './components/CartoonStudioView';
import { PyqView } from './components/PyqView';
import { CrashCourseView } from './components/CrashCourseView';
import { AdminDailyTestPage } from './components/AdminDailyTestPage';
import { StudentDailyTestPage } from './components/StudentDailyTestPage';
import { ClassSelector, SelectedClass } from './components/ClassSelector';
import { Class9EmptyView } from './components/Class9EmptyView';
import { AdxBottomBanner } from './components/AdxBottomBanner';
import { AdxInterstitialManager } from './components/AdxInterstitialManager';
import { recordAppDownload, syncUserIdentityWithDownload } from './services/downloadTracker';

// Password check logic function as requested
function checkAdminSecret(enteredPass: string): boolean {
  return enteredPass === "#656920578506#";
}

function MainApp() {
  const { user, isAdmin, isVIP, vipDetails } = useAuth();

  // Clear any old stale firestore quota block flag on load
  React.useEffect(() => {
    try {
      localStorage.removeItem('bseb_firestore_quota_exhausted');
    } catch (e) {}
  }, []);

  // Automatically sync download/install tracker with logged-in user & standalone status
  React.useEffect(() => {
    if (user?.name && user?.email) {
      syncUserIdentityWithDownload(user.name, user.email);
    }
    const handleInstalled = () => {
      recordAppDownload({
        method: 'pwa_prompt',
        studentName: user?.name,
        studentEmail: user?.email
      });
    };
    window.addEventListener('appinstalled', handleInstalled);
    return () => window.removeEventListener('appinstalled', handleInstalled);
  }, [user?.name, user?.email]);

  // Screen Wake Lock API to prevent screen from turning off while app is open
  React.useEffect(() => {
    let wakeLock: any = null;
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator && (navigator as any).wakeLock) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch (err) {
        console.warn('Wake Lock request error:', err);
      }
    };

    requestWakeLock();

    const handleVisibilityChange = () => {
      if (wakeLock !== null && document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLock) {
        wakeLock.release().catch(() => {});
      }
    };
  }, []);
  
  const parseRouteFromLocation = React.useCallback(() => {
    if (typeof window === 'undefined') return { tab: 'home', subject: null as string | null };
    const rawHash = window.location.hash.replace(/^#/, '');
    const [hashPathPart, hashQueryPart] = rawHash.split('?');
    const hashPath = (hashPathPart || '').replace(/\/+$/, '');
    const hashParams = new URLSearchParams(hashQueryPart || '');
    const searchParams = new URLSearchParams(window.location.search);
    const pathname = window.location.pathname;

    const tabParam = hashParams.get('tab') || searchParams.get('tab');
    const subjectParam = hashParams.get('subject') || searchParams.get('subject') || null;

    if (hashPath === '/admin/daily-test' || pathname.endsWith('/admin/daily-test') || tabParam === 'admin_daily_test') {
      return { tab: 'admin_daily_test', subject: null };
    }
    if (hashPath === '/daily-test' || pathname.endsWith('/daily-test') || tabParam === 'daily_test') {
      return { tab: 'daily_test', subject: null };
    }
    if (hashPath === '/pyqs' || hashPath === '/pyq' || pathname.endsWith('/pyqs') || tabParam === 'pyqs') {
      return { tab: 'pyqs', subject: null };
    }
    if (hashPath === '/admin' || pathname.endsWith('/admin') || tabParam === 'admin') {
      return { tab: 'admin', subject: null };
    }
    if (hashPath === '/about' || pathname.includes('/about')) {
      return { tab: 'about', subject: null };
    }
    if (hashPath === '/contact' || pathname.includes('/contact')) {
      return { tab: 'contact', subject: null };
    }
    if (hashPath === '/privacy-policy' || hashPath === '/privacy' || pathname.includes('/privacy')) {
      return { tab: 'privacy', subject: null };
    }
    if (tabParam) {
      return { tab: tabParam, subject: subjectParam };
    }
    if (subjectParam) {
      return { tab: 'explorer', subject: subjectParam };
    }
    return { tab: 'home', subject: null };
  }, []);

  const getInitialTab = () => parseRouteFromLocation().tab;
  const getInitialSubject = () => parseRouteFromLocation().subject;

  const [activeTab, setActiveTab] = useState(getInitialTab());
  const [selectedSubject, setSelectedSubject] = useState<string | null>(getInitialSubject());
  const [selectedClass, setSelectedClass] = useState<SelectedClass>(() => {
    try {
      const saved = localStorage.getItem('vidya_selected_class');
      return saved === '9' ? '9' : '10';
    } catch {
      return '10';
    }
  });

  const handleClassChange = React.useCallback((nextClass: SelectedClass) => {
    setSelectedClass(nextClass);
    try {
      localStorage.setItem('vidya_selected_class', nextClass);
    } catch {}
    if (nextClass === '9' && selectedSubject) {
      setSelectedSubject(null);
      setActiveTab('home');
    }
  }, [selectedSubject]);

  const STUDY_AREA_TABS = React.useMemo(
    () => new Set(['home', 'my_courses', 'downloads', 'daily_quiz', 'daily_test', 'crash_course', 'pyqs', 'explorer']),
    []
  );
  const isInStudyArea = STUDY_AREA_TABS.has(activeTab);
  const showClass9Empty = isInStudyArea && selectedClass === '9';

  // Modals
  const [showVipModal, setShowVipModal] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoutine, setShowRoutine] = useState(false);
  const [showSocial, setShowSocial] = useState(false);
  const [showNcert, setShowNcert] = useState(false);
  const [adminVerified, setAdminVerified] = useState(() => {
    try {
      return localStorage.getItem('bseb_admin_verified') === 'true';
    } catch {
      return false;
    }
  });
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');

  // Effective Admin privilege check (Gmail Admin OR Verified Secret PIN Admin)
  const isEffectiveAdmin = Boolean(isAdmin || adminVerified);

  const mainScrollRef = React.useRef<HTMLElement>(null);

  // Deep-link navigation handler for Push Notification clicks & hash/URL parameters
  const handleNavigateDeepLink = React.useCallback((rawUrl: string) => {
    if (!rawUrl || typeof window === 'undefined') return;
    try {
      const normalizedRaw = rawUrl.startsWith('#') ? rawUrl.slice(1) : rawUrl;
      const parsed = new URL(normalizedRaw, window.location.origin);
      const hashPart = parsed.hash.replace(/^#/, '');
      const [hashPath, hashQuery] = hashPart.split('?');
      const path = (hashPath || parsed.pathname).replace(/\/+$/, '');
      const params = new URLSearchParams(hashQuery || parsed.search);
      const tab = params.get('tab');
      const subject = params.get('subject');

      if (path === '/daily-test' || path.endsWith('/daily-test') || tab === 'daily_test') {
        window.location.hash = '#/daily-test';
        setSelectedSubject(null);
        setActiveTab('daily_test');
      } else if (path === '/admin/daily-test' || tab === 'admin_daily_test') {
        window.location.hash = '#/admin/daily-test';
        setSelectedSubject(null);
        setActiveTab('admin_daily_test');
      } else if (tab === 'explorer' && subject) {
        window.location.hash = `#/?tab=explorer&subject=${encodeURIComponent(subject)}`;
        setSelectedSubject(subject);
        setActiveTab('explorer');
      } else if (tab === 'downloads') {
        window.location.hash = subject ? `#/?tab=downloads&subject=${encodeURIComponent(subject)}` : '#/?tab=downloads';
        if (subject) setSelectedSubject(subject);
        setActiveTab('downloads');
      } else if (tab === 'live') {
        window.location.hash = '#/?tab=live';
        setSelectedSubject(null);
        setActiveTab('live');
      } else if (tab === 'daily_quiz') {
        window.location.hash = '#/?tab=daily_quiz';
        setSelectedSubject(null);
        setActiveTab('daily_quiz');
      } else if (tab === 'crash_course') {
        window.location.hash = '#/?tab=crash_course';
        setSelectedSubject(null);
        setActiveTab('crash_course');
      } else if (path === '/pyqs' || path === '/pyq' || tab === 'pyqs') {
        window.location.hash = '#/pyqs';
        setSelectedSubject(null);
        setActiveTab('pyqs');
      } else if (tab === 'my_courses') {
        window.location.hash = '#/?tab=my_courses';
        setSelectedSubject(null);
        setActiveTab('my_courses');
      } else if (tab === 'leaderboard') {
        window.location.hash = '#/?tab=leaderboard';
        setSelectedSubject(null);
        setActiveTab('leaderboard');
      } else if (tab === 'chat') {
        window.location.hash = '#/?tab=chat';
        setSelectedSubject(null);
        setActiveTab('chat');
      } else if (subject) {
        window.location.hash = `#/?tab=explorer&subject=${encodeURIComponent(subject)}`;
        setSelectedSubject(subject);
        setActiveTab('explorer');
      } else {
        window.location.hash = '#/';
        setSelectedSubject(null);
        setActiveTab('home');
      }
    } catch (e) {
      console.warn('Deep link navigation error:', e);
    }
  }, []);

  // Listen to Service Worker push notification click messages
  React.useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    const onSwMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'BSEB_NOTIFICATION_CLICK' && event.data.url) {
        setShowNotifications(false);
        handleNavigateDeepLink(event.data.url);
      }
    };
    navigator.serviceWorker.addEventListener('message', onSwMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onSwMessage);
  }, [handleNavigateDeepLink]);

  // Auto-scroll to top when active tab or subject changes so user NEVER has to scroll up!
  React.useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activeTab, selectedSubject]);

  // Native Android and browser back-button handling
  React.useEffect(() => {
    const handlePopState = () => {
      // 1. If any modal or drawer is open, close it cleanly first
      if (showDrawer) {
        setShowDrawer(false);
        return;
      }
      if (showNotifications) {
        setShowNotifications(false);
        return;
      }
      if (showVipModal) {
        setShowVipModal(false);
        return;
      }
      if (showRoutine) {
        setShowRoutine(false);
        return;
      }
      if (showNcert) {
        setShowNcert(false);
        return;
      }
      if (showSocial) {
        setShowSocial(false);
        return;
      }
      // 2. If inside a subject explorer, return to home view
      if (selectedSubject) {
        setSelectedSubject(null);
        return;
      }

      // 3. If in a sub-tab, return to home tab
      if (activeTab !== 'home') {
        setActiveTab('home');
      }
    };

    const handleHashChange = () => {
      const next = parseRouteFromLocation();
      setSelectedSubject(next.subject);
      setActiveTab(next.tab);
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [
    showDrawer,
    showNotifications,
    showVipModal,
    showRoutine,
    showNcert,
    showSocial,
    selectedSubject,
    activeTab,
    parseRouteFromLocation
  ]);

  const handleTabChange = (tab: string) => {
    if (tab === activeTab) {
      // If clicking current active tab, smoothly scroll back to top of screen
      mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setSelectedSubject(null);
      setActiveTab(tab);
      try {
        const hash = tab === 'about' ? '#/about'
          : tab === 'contact' ? '#/contact'
          : tab === 'privacy' ? '#/privacy-policy'
          : tab === 'admin' ? '#/admin'
          : tab === 'admin_daily_test' ? '#/admin/daily-test'
          : tab === 'daily_test' ? '#/daily-test'
          : tab === 'pyqs' ? '#/pyqs'
          : tab === 'home' ? '#/'
          : `#/?tab=${encodeURIComponent(tab)}`;
        if (window.location.hash !== hash) {
          window.location.hash = hash;
        }
      } catch (e) {}
      mainScrollRef.current?.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const handleAdminClick = () => {
    setActiveTab('admin');
  };

  const handleDrawerNavigate = (view: string, extra?: any) => {
    switch (view) {
      case 'home':
        handleTabChange('home');
        break;
      case 'course':
        handleTabChange('my_courses');
        break;
      case 'daily_test':
        handleTabChange('daily_test');
        break;
      case 'admin_daily_test':
        handleTabChange('admin_daily_test');
        break;
      case 'live':
        handleTabChange('live');
        break;
      case 'leaderboard':
        handleTabChange('leaderboard');
        break;
      case 'chat':
        handleTabChange('chat');
        break;
      case 'profile':
        handleTabChange('profile');
        break;
      case 'routine':
        setShowRoutine(true);
        break;
      case 'ncert':
        setShowNcert(true);
        break;
      case 'social':
        setShowSocial(true);
        break;
      case 'crash_course':
        handleTabChange('crash_course');
        break;
      case 'pyqs':
        handleTabChange('pyqs');
        break;
      case 'ai_studio':
        handleTabChange('ai_studio');
        break;
      case 'cartoon_studio':
        handleTabChange('cartoon_studio');
        break;
      case 'admin':
        handleAdminClick();
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-screen w-full app-vibrant-canvas print:bg-white flex flex-col selection:bg-indigo-500/20 overflow-x-hidden text-slate-900">
      {/* Edge-to-Edge Full-Width Responsive App Container */}
      <div className="w-full min-h-screen flex flex-col relative overflow-x-hidden print:bg-white">
        {/* Top Header Bar with Hamburger Menu & Notifications */}
        <MobileTopBar
          onOpenDrawer={() => setShowDrawer(true)}
          onOpenNotifications={() => setShowNotifications(true)}
          onOpenVip={() => setShowVipModal(true)}
          onOpenAdmin={handleAdminClick}
          onGoHome={() => handleTabChange('home')}
          unreadCount={2}
        />

        {/* Side Drawer (Sliding Hamburger Menu) */}
        <AppDrawer
          isOpen={showDrawer}
          onClose={() => setShowDrawer(false)}
          onNavigate={(view, extra) => {
            handleDrawerNavigate(view, extra);
          }}
          onOpenVip={() => setShowVipModal(true)}
        />

        {/* Main Content Area */}
        <main ref={mainScrollRef} className="flex-1 w-full pb-40 print:pb-0">
          {isInStudyArea && (
            <ClassSelector
              selectedClass={selectedClass}
              onChange={handleClassChange}
            />
          )}

          {showClass9Empty && (
            <Class9EmptyView
              onSwitchToClass10={() => handleClassChange('10')}
              showContactBanner={activeTab === 'home'}
            />
          )}

          {!showClass9Empty && activeTab === 'home' && (
            <HomeScreen 
              onSelect={(id: string) => { 
                setSelectedSubject(id); 
                setActiveTab('explorer'); 
              }} 
              onNavigateTab={handleTabChange}
              onOpenNotifications={() => setShowNotifications(true)}
            />
          )}

          {!showClass9Empty && activeTab === 'my_courses' && (
            <MyCoursesView 
              onSelectSubject={(id: string) => { 
                setSelectedSubject(id); 
                setActiveTab('explorer'); 
              }} 
              onOpenVip={() => setShowVipModal(true)}
            />
          )}

          {activeTab === 'live' && (
            <LiveClassesView 
              onOpenVip={() => setShowVipModal(true)}
            />
          )}

          {activeTab === 'ai_studio' && (
            <AiTeacherStudioView onBack={() => setActiveTab('home')} />
          )}

          {activeTab === 'cartoon_studio' && (
            <CartoonStudioView onBack={() => setActiveTab('home')} />
          )}

          {!showClass9Empty && activeTab === 'crash_course' && (
            <CrashCourseView 
              onBack={() => setActiveTab('home')} 
              onOpenVip={() => setShowVipModal(true)} 
              onOpenPyq={() => handleTabChange('pyqs')}
            />
          )}

          {!showClass9Empty && activeTab === 'pyqs' && (
            <PyqView 
              onBack={() => setActiveTab('home')} 
              onOpenVip={() => setShowVipModal(true)} 
            />
          )}

          {!showClass9Empty && activeTab === 'daily_quiz' && (
            <DailyQuizView 
              onOpenVip={() => setShowVipModal(true)}
              onOpenPyq={() => handleTabChange('pyqs')}
              onSelectSubject={(id: string) => {
                setSelectedSubject(id);
                setActiveTab('explorer');
              }}
            />
          )}

          {!showClass9Empty && activeTab === 'daily_test' && (
            <StudentDailyTestPage 
              onBack={() => handleTabChange('home')}
              onNavigateToAdmin={() => handleTabChange('admin_daily_test')}
            />
          )}

          {activeTab === 'admin_daily_test' && (
            <AdminDailyTestPage 
              onBack={() => handleTabChange(isEffectiveAdmin ? 'admin' : 'home')}
              onNavigateToStudent={() => handleTabChange('daily_test')}
            />
          )}

          {activeTab === 'leaderboard' && (
            <TopperLeaderboardView 
              onOpenVip={() => setShowVipModal(true)}
            />
          )}

          {!showClass9Empty && activeTab === 'downloads' && (
            <DownloadsNotesView 
              onOpenSubject={(id: string) => { 
                setSelectedSubject(id); 
                setActiveTab('explorer'); 
              }} 
              onOpenVip={() => setShowVipModal(true)}
            />
          )}

          {activeTab === 'chat' && (
            <DoubtChatView onOpenVip={() => setShowVipModal(true)} />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              onOpenVip={() => setShowVipModal(true)}
              onOpenRoutine={() => setShowRoutine(true)}
              onOpenSocial={() => setShowSocial(true)}
              onOpenAdmin={() => setActiveTab('admin')}
              onOpenCourse={() => setActiveTab('my_courses')}
            />
          )}

          {!showClass9Empty && activeTab === 'explorer' && selectedSubject && (
            <SubjectsExplorer 
              subjectId={selectedSubject} 
              onBack={() => { 
                setActiveTab('home'); 
                setSelectedSubject(null); 
              }} 
            />
          )}

          {activeTab === 'admin' && adminVerified && (
            <AdminPanel onBack={() => setActiveTab('home')} />
          )}

          {activeTab === 'admin' && !adminVerified && (
            <div className="p-8 text-center max-w-md mx-auto my-12 bg-white rounded-3xl border border-stone-200 shadow-xl space-y-5">
              <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto text-2xl font-bold animate-pulse">
                🔑
              </div>
              
              <div className="space-y-1">
                <h2 className="text-xl font-black text-stone-900 tracking-tight">एडमिन पैनल सुरक्षा पासवर्ड</h2>
                <p className="text-stone-500 text-xs font-semibold">
                  एडमिन पैनल सुरक्षा के लिए कृपया सीक्रेट पासवर्ड दर्ज करें
                </p>
              </div>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (checkAdminSecret(adminPasswordInput)) {
                    setAdminVerified(true);
                    try {
                      localStorage.setItem('bseb_admin_verified', 'true');
                    } catch {}
                    setAdminPasswordError('');
                  } else {
                    setAdminPasswordError('गलत पासवर्ड! कृपया पुनः प्रयास करें।');
                  }
                }}
                className="space-y-4 pt-2"
              >
                <div>
                  <input
                    type="password"
                    value={adminPasswordInput}
                    onChange={(e) => {
                      setAdminPasswordInput(e.target.value);
                      setAdminPasswordError('');
                    }}
                    placeholder="सीक्रेट पासवर्ड यहाँ डालें..."
                    className="w-full px-4 py-3 text-center border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 font-bold tracking-widest text-lg bg-stone-50 text-stone-900"
                    autoFocus
                  />
                  {adminPasswordError && (
                    <p className="text-red-600 text-xs font-bold mt-2">{adminPasswordError}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-black py-3 rounded-xl shadow-md transition-all cursor-pointer text-sm"
                  >
                    🔓 प्रवेश करें / Verify Password
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAdminPasswordInput('');
                      setAdminPasswordError('');
                      setActiveTab('home');
                    }}
                    className="w-full bg-stone-100 text-stone-700 font-bold py-2.5 rounded-xl hover:bg-stone-200 transition-colors cursor-pointer text-xs"
                  >
                    होम पर वापस जाएँ
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'about' && (
            <AboutView onBack={() => setActiveTab('home')} />
          )}

          {activeTab === 'contact' && (
            <ContactView onBack={() => setActiveTab('home')} />
          )}

          {activeTab === 'privacy' && (
            <PrivacyPolicyView onBack={() => setActiveTab('home')} />
          )}

          {/* Inline Banner Ad Slot (renders tall 300×250 creatives unclipped above footer) */}
          <AdxBottomBanner activeTab={activeTab} mode="inline" />

          {/* App Footer with Information Pages Links */}
          <Footer onNavigate={handleTabChange} />
        </main>

        {/* Bottom Navigation Bar (Sticky Native App Footer) */}
        {activeTab !== 'admin' && (
          <BottomNavBar
            activeTab={activeTab === 'explorer' ? 'my_courses' : activeTab}
            onTabChange={handleTabChange}
          />
        )}

        {/* Global Modals */}
        {showVipModal && <PaywallModal onClose={() => setShowVipModal(false)} />}
        {showNotifications && (
          <NotificationsModal
            onClose={() => setShowNotifications(false)}
            onOpenVip={() => setShowVipModal(true)}
            onOpenCourse={() => {
              setActiveTab('my_courses');
              setSelectedSubject(null);
            }}
            onNavigateDeepLink={(url: string) => {
              setShowNotifications(false);
              handleNavigateDeepLink(url);
            }}
          />
        )}
        {showRoutine && <ClassRoutineModal onClose={() => setShowRoutine(false)} />}
        {showSocial && <SocialMediaModal onClose={() => setShowSocial(false)} />}
        {showNcert && (
          <NcertBooksModal
            onClose={() => setShowNcert(false)}
            onOpenSubject={(id) => {
              setSelectedSubject(id);
              setActiveTab('explorer');
            }}
          />
        )}

        <InstallAppBanner />
        <AdxBottomBanner activeTab={activeTab} />
        <AdxInterstitialManager activeTab={activeTab} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DataProvider>
          <MainApp />
        </DataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
