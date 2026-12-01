
import React from 'react';
import { Smartphone, Monitor, ShieldCheck } from 'lucide-react';
import { useNewsApp } from '../context/NewsAppContext';
import { AppView } from '../types/news';
import newsLogo from '../assets/images/logo.png';

export const TopBar: React.FC = () => {
  const {
    view,
    setView,
    lang,
    currentUser,
    setAuthModalOpen,
    pendingCitizenNews,
  } = useNewsApp();

  const navItems: {
    id: AppView;
    icon: React.ElementType;
    labelTa: string;
    labelEn: string;
  }[] = [
    { id: 'mobile', icon: Smartphone, labelTa: 'மொபைல் ஆப்', labelEn: 'Mobile App' },
    { id: 'website', icon: Monitor, labelTa: 'வெப்சைட்', labelEn: 'Website' },
    { id: 'admin', icon: ShieldCheck, labelTa: 'சூப்பர் அட்மின்', labelEn: 'Super Admin' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-16 flex items-center justify-between gap-3 sm:gap-6">

          {/* Brand Logo and Title */}
          <button
            type="button"
            onClick={() => setView('mobile')}
            className="flex items-center gap-2 sm:gap-3 text-left shrink-0 min-w-0 hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
          >
            <img
              src={newsLogo}
              alt="Namma Ooru News Logo"
              className="w-11 h-11 sm:w-14 sm:h-14 object-contain shrink-0"
            />

            <span className="font-serif text-base sm:text-2xl font-bold tracking-tight text-stone-900 whitespace-nowrap">
              {lang === 'ta' ? 'நம்ம ஊரு செய்திகள்' : 'Namma Ooru News'}
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Demo Platform Views"
            className="hidden md:flex items-center gap-4 lg:gap-8 text-sm font-medium text-stone-600"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = view === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`relative py-2 inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#9A3412] font-semibold'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />

                  <span>{lang === 'ta' ? item.labelTa : item.labelEn}</span>

                  {item.id === 'admin' && pendingCitizenNews.length > 0 && (
                    <span className="text-xs font-mono text-[#9A3412]">
                      ({pendingCitizenNews.length})
                    </span>
                  )}

                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#9A3412]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Login Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-4 py-2 text-[11px] sm:text-sm font-medium bg-stone-900 text-[#FBF9F5] rounded-lg hover:bg-[#9A3412] transition-colors whitespace-nowrap"
            >
              {view === 'website'
                ? (currentUser ? (lang === 'ta' ? 'கணக்கு' : 'Account') : (lang === 'ta' ? 'உள்நுழை / பதிவு' : 'Sign In / Join'))
                : currentUser
                  ? `${currentUser.name.split(' ')[0]} · ${currentUser.planTier.toUpperCase()}`
                  : lang === 'ta'
                    ? 'உள்நுழை / பதிவு'
                    : 'Sign In / Join'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile View Switcher"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-t border-stone-200 h-[56px] grid grid-cols-3 items-center"
      >
        {navItems.map((item) => {
          const isActive = view === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center px-1 transition-colors ${
                isActive ? 'text-[#9A3412]' : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Icon className="w-4 h-4" />

              <span className="text-[11px] font-medium mt-0.5 truncate max-w-[100px]">
                {lang === 'ta' ? item.labelTa : item.labelEn}
                {item.id === 'admin' && pendingCitizenNews.length > 0
                  ? ` (${pendingCitizenNews.length})`
                  : ''}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
