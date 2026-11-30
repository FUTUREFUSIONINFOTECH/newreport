import React, { useState } from 'react';
import newsLogo from './assets/images/logo.png';
import { Monitor, Smartphone, Columns2 } from 'lucide-react';
import { NewsAppProvider, useNewsApp } from './context/NewsAppContext';
import { TopBar } from './components/TopBar';
import { NewsFeedView } from './components/NewsFeedView';
import { CitizenSubmitView } from './components/CitizenSubmitView';
import { SubscriptionPlansView } from './components/SubscriptionPlansView';
import { MobileSuperAppView } from './components/MobileSuperAppView';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { NewsReaderModal } from './components/NewsReaderModal';
import { AuthModal } from './components/AuthModal';
import { MonitorFrame, MobileFrame } from './components/DeviceFrames';
import { Volume2, Film, Lock, ChevronLeft, ChevronRight, Newspaper, PenSquare, CreditCard, Check } from 'lucide-react';
import { DISTRICTS, SUBSCRIPTION_PLANS } from './data/seedData';
import { District, NewsFormat } from './types/news';

const CompactMobileCustomerApp: React.FC = () => {
  const {
    publishedNews,
    activeCarouselAds,
    lang,
    setLang,
    currentUser,
    freeReadsUsed,
    freeReadLimit,
    canAccessNewsItem,
    setSelectedNewsId,
    submitCitizenNews,
    upgradeUserPlan,
    setAuthModalOpen,
    showToast,
  } = useNewsApp();

  const [tab, setTab] = useState<'feed' | 'media' | 'upload' | 'plans'>('feed');
  const [adIdx, setAdIdx] = useState(0);
  const [mDistrict, setMDistrict] = useState<Exclude<District, 'All'>>('Chennai');
  const [mFormat, setMFormat] = useState<NewsFormat>('text');
  const [mTitle, setMTitle] = useState('');
  const [mBody, setMBody] = useState('');

  const mediaStories = publishedNews.filter((n) => n.format === 'audio' || n.format === 'video');
  const activeAd = activeCarouselAds[adIdx % Math.max(1, activeCarouselAds.length)];

  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (!mTitle.trim() || !mBody.trim()) return;
    submitCitizenNews({
      titleTa: mTitle.trim(),
      titleEn: mTitle.trim(),
      summaryTa: mBody.trim().slice(0, 100),
      summaryEn: mBody.trim().slice(0, 100),
      bodyTa: mBody.trim(),
      bodyEn: mBody.trim(),
      district: mDistrict,
      format: mFormat,
    });
    setMTitle('');
    setMBody('');
    showToast(
      lang === 'ta'
        ? 'மொபைல் ஆப் வழியாக செய்தி அட்மினுக்கு அனுப்பப்பட்டது!'
        : 'Submitted from Mobile App to Super Admin Queue!'
    );
    setTab('feed');
  };

  return (
    <MobileFrame
      label={
        lang === 'ta'
          ? 'கஸ்டமர் மொபைல் ஆப் · Mobile Frame'
          : 'Customer Mobile App · Mobile Frame'
      }
    >
      <div className="h-[60px] px-3 bg-[#FBF9F5] border-b border-stone-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={newsLogo}
            alt="Namma Ooru News"
            className="w-10 h-10 rounded-lg object-contain shrink-0"
          />
          <span className="font-serif font-bold text-base text-stone-900 truncate">
            {lang === 'ta' ? 'நம்ம ஊரு ஆப்' : 'Namma Ooru'}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLang(lang === 'ta' ? 'en' : 'ta')}
            className="px-2 py-1 text-[11px] font-medium bg-[#F4F0E8] border border-stone-200 rounded-md text-stone-800"
          >
            {lang === 'ta' ? 'EN' : 'தமிழ்'}
          </button>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="px-2.5 py-1 text-[11px] font-medium bg-stone-900 text-white rounded-md"
          >
            {currentUser ? currentUser.planTier.toUpperCase() : 'Join'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === 'feed' && (
          <>
            {(!currentUser || currentUser.planTier === 'free') && (
              <div className="p-3 bg-[#F4F0E8] border border-stone-200 rounded-xl flex items-center justify-between gap-2 text-xs">
                <span className="text-stone-700">
                  {lang === 'ta'
                    ? `இலவச வரம்பு: ${freeReadsUsed}/${freeReadLimit}`
                    : `Free limit: ${freeReadsUsed}/${freeReadLimit}`}
                </span>
                <button
                  type="button"
                  onClick={() => setTab('plans')}
                  className="font-semibold text-[#9A3412] shrink-0"
                >
                  {lang === 'ta' ? 'மேம்படுத்து →' : 'Upgrade →'}
                </button>
              </div>
            )}

            {activeAd && (
              <div className="bg-[#F4F0E8] border border-stone-200 rounded-2xl overflow-hidden">
                <div className="px-3 py-1.5 border-b border-stone-200 flex items-center justify-between text-[11px] text-stone-500">
                  <span>{activeAd.category} · Sponsor</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setAdIdx((p) => (p - 1 + activeCarouselAds.length) % activeCarouselAds.length)
                      }
                      aria-label="Prev ad"
                      className="p-1 hover:text-stone-900"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdIdx((p) => (p + 1) % activeCarouselAds.length)}
                      aria-label="Next ad"
                      className="p-1 hover:text-stone-900"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <img
                  src={activeAd.imageUrl}
                  alt={activeAd.sponsorName}
                  referrerPolicy="no-referrer"
                  className="w-full h-28 object-cover"
                />
                <div className="p-3">
                  <p className="text-[11px] text-stone-500 truncate">{activeAd.sponsorName}</p>
                  <p className="font-serif text-sm font-semibold text-stone-900 mt-0.5 line-clamp-2">
                    {lang === 'ta' ? activeAd.titleTa : activeAd.titleEn}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {publishedNews.map((item) => {
                const access = canAccessNewsItem(item);
                return (
                  <article
                    key={item.id}
                    onClick={() => setSelectedNewsId(item.id)}
                    className="bg-white border border-stone-200 rounded-2xl p-3.5 space-y-2 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                      <span>
                        <strong className="text-[#9A3412]">{item.district}</strong> · {item.dateLabel} ·{' '}
                        {item.format.toUpperCase()}
                      </span>
                      {!access.allowed && <Lock className="w-3.5 h-3.5 text-[#9A3412]" />}
                    </div>
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.titleEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-32 object-cover rounded-xl"
                      />
                    )}
                    <h3 className="font-serif text-sm font-bold text-stone-900 leading-snug">
                      {lang === 'ta' ? item.titleTa : item.titleEn}
                    </h3>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {tab === 'media' && (
          <div className="space-y-3">
            {mediaStories.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedNewsId(item.id)}
                className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs text-[#9A3412] font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    {item.format === 'audio' ? <Volume2 className="w-4 h-4" /> : <Film className="w-4 h-4" />}
                    {item.district} · {item.audioDuration || item.videoDuration}
                  </span>
                </div>
                <h3 className="font-serif text-sm font-bold text-stone-900">
                  {lang === 'ta' ? item.titleTa : item.titleEn}
                </h3>
              </div>
            ))}
          </div>
        )}

        {tab === 'upload' && (
          <form onSubmit={handleMobileSubmit} className="space-y-3">
            <select
              value={mDistrict}
              onChange={(e) => setMDistrict(e.target.value as Exclude<District, 'All'>)}
              className="w-full min-h-[42px] px-3 text-sm bg-white border border-stone-300 rounded-xl"
            >
              {DISTRICTS.filter((d) => d.id !== 'All').map((d) => (
                <option key={d.id} value={d.id}>
                  {lang === 'ta' ? d.labelTa : d.labelEn}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-4 gap-1 bg-[#F4F0E8] p-1 rounded-xl">
              {(['text', 'photo', 'audio', 'video'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setMFormat(fmt)}
                  className={`py-1.5 text-xs font-medium rounded-lg capitalize ${
                    mFormat === fmt ? 'bg-stone-900 text-white' : 'text-stone-700'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={mTitle}
              onChange={(e) => setMTitle(e.target.value)}
              placeholder={lang === 'ta' ? 'செய்தித் தலைப்பு' : 'Headline'}
              className="w-full min-h-[42px] px-3 text-sm bg-white border border-stone-300 rounded-xl"
            />
            <textarea
              rows={3}
              required
              value={mBody}
              onChange={(e) => setMBody(e.target.value)}
              placeholder={lang === 'ta' ? 'நடந்த விவரம்...' : 'What happened?'}
              className="w-full p-3 text-sm bg-white border border-stone-300 rounded-xl"
            />
            <button
              type="submit"
              className="w-full min-h-[44px] bg-stone-900 text-white text-sm font-medium rounded-xl"
            >
              {lang === 'ta' ? 'அட்மினுக்கு அனுப்புக' : 'Submit to Admin'}
            </button>
          </form>
        )}

        {tab === 'plans' && (
          <div className="space-y-3">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isCurrent = currentUser?.planTier === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`p-3.5 rounded-2xl border space-y-2 ${
                    isCurrent ? 'bg-[#F4F0E8] border-[#9A3412]' : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-sm font-bold text-stone-900">
                      {lang === 'ta' ? plan.nameTa : plan.nameEn}
                    </h3>
                    <span className="font-mono tabular-nums text-sm font-bold text-[#9A3412]">
                      ₹{plan.priceMonthly}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-stone-600">
                    <Check className="w-3.5 h-3.5 text-[#9A3412] shrink-0" />
                    <span>{(lang === 'ta' ? plan.featuresTa : plan.featuresEn)[0]}</span>
                  </div>
                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => {
                      if (!currentUser) {
                        setAuthModalOpen(true);
                        return;
                      }
                      upgradeUserPlan(currentUser.id, plan.id, 'Mobile UPI');
                    }}
                    className="w-full min-h-[38px] rounded-xl text-xs font-medium bg-stone-900 text-white disabled:bg-stone-300 disabled:text-stone-600"
                  >
                    {isCurrent ? (lang === 'ta' ? 'செயலில் உள்ளது' : 'Active') : lang === 'ta' ? 'தேர்ந்தெடு' : 'Select'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="h-[58px] bg-white/95 border-t border-stone-200 grid grid-cols-4 items-center shrink-0">
        {(
          [
            { id: 'feed', icon: Newspaper, labelTa: 'செய்திகள்', labelEn: 'Feed' },
            { id: 'media', icon: Volume2, labelTa: 'ஆடியோ', labelEn: 'Media' },
            { id: 'upload', icon: PenSquare, labelTa: 'அனுப்பு', labelEn: 'Upload' },
            { id: 'plans', icon: CreditCard, labelTa: 'திட்டங்கள்', labelEn: 'Plans' },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center ${
                active ? 'text-[#9A3412]' : 'text-stone-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium mt-0.5">
                {lang === 'ta' ? item.labelTa : item.labelEn}
              </span>
            </button>
          );
        })}
      </div>
    </MobileFrame>
  );
};

const AppShell: React.FC = () => {
  const { view, lang, toastMessage, setView } = useNewsApp();
  const [customerFrameMode, setCustomerFrameMode] = useState<'monitor' | 'dual'>('monitor');

  const isCustomerWebView = view === 'feed' || view === 'submit' || view === 'plans';

  const customerUrl =
    view === 'feed'
      ? 'https://nammaooru.in/tamilnadu-news'
      : view === 'submit'
      ? 'https://nammaooru.in/citizen-report'
      : 'https://nammaooru.in/subscription-plans';

  return (
    <div className="min-h-screen flex flex-col bg-[#EDE8DF] text-stone-900">
      <TopBar />

      {/* Customer Frame Switcher Bar (Website Monitor Frame / Mobile Frame / Both Side-by-Side) */}
      {isCustomerWebView && (
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-stone-600">
            {lang === 'ta'
              ? 'கஸ்டமர் ஆப் காட்சி: வெப்சைட் (மானிட்டர் ஃபிரேம்) & மொபைல் ஆப் (மொபைல் ஃபிரேம்)'
              : 'Customer App Presentation: Website Monitor Frame & Mobile Phone Frame'}
          </p>
          <div className="flex items-center p-1 bg-[#FBF9F5] border border-stone-300 rounded-lg gap-1">
            <button
              type="button"
              onClick={() => setCustomerFrameMode('monitor')}
              className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                customerFrameMode === 'monitor'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>{lang === 'ta' ? 'வெப்சைட் மானிட்டர்' : 'Website Monitor'}</span>
            </button>
            <button
              type="button"
              onClick={() => setView('mobile')}
              className="min-h-[34px] px-3 py-1 text-xs font-medium rounded-md inline-flex items-center gap-1.5 text-stone-700 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{lang === 'ta' ? 'மொபைல் ஃபிரேம்' : 'Mobile Frame'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCustomerFrameMode('dual')}
              className={`hidden xl:inline-flex min-h-[34px] px-3 py-1 text-xs font-medium rounded-md items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                customerFrameMode === 'dual'
                  ? 'bg-[#9A3412] text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>{lang === 'ta' ? 'இரண்டும் சேர்த்து' : 'Monitor + Mobile'}</span>
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {/* Customer App in Monitor Frame (or Side-by-Side Monitor + Mobile Frame) */}
        {isCustomerWebView && customerFrameMode === 'monitor' && (
          <MonitorFrame
            url={customerUrl}
            label={
              lang === 'ta'
                ? 'கஸ்டமர் வெப்சைட் · Website Monitor Frame'
                : 'Customer Website · Website Monitor Frame'
            }
          >
            {view === 'feed' && <NewsFeedView />}
            {view === 'submit' && <CitizenSubmitView />}
            {view === 'plans' && <SubscriptionPlansView />}
          </MonitorFrame>
        )}

        {isCustomerWebView && customerFrameMode === 'dual' && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-4 pb-10 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-8">
              <MonitorFrame
                url={customerUrl}
                label={
                  lang === 'ta'
                    ? 'கஸ்டமர் வெப்சைட் · Monitor Frame'
                    : 'Customer Website · Monitor Frame'
                }
              >
                {view === 'feed' && <NewsFeedView />}
                {view === 'submit' && <CitizenSubmitView />}
                {view === 'plans' && <SubscriptionPlansView />}
              </MonitorFrame>
            </div>
            <div className="xl:col-span-4 pt-4">
              <CompactMobileCustomerApp />
            </div>
          </div>
        )}

        {/* Customer Mobile App Dedicated Mobile Frame View */}
        {view === 'mobile' && <MobileSuperAppView />}

        {/* Super Admin App STRICTLY in Website Monitor Frame ONLY */}
        {view === 'admin' && (
          <MonitorFrame
            url="https://admin.nammaooru.in/super-admin-console"
            label={
              lang === 'ta'
                ? 'சூப்பர் அட்மின் தளம் · Website Monitor Frame Only'
                : 'Super Admin Portal · Website Monitor Frame Only'
            }
          >
            <SuperAdminDashboard />
          </MonitorFrame>
        )}
      </div>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-stone-300 bg-[#F4F0E8] py-6 px-4 sm:px-6 mb-[60px] lg:mb-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-600">
          <p className="font-serif font-medium text-stone-800">
            {lang === 'ta'
              ? 'நம்ம ஊரு செய்திகள் · தமிழ்நாடு உள்ளூர் செய்தி சூப்பர் ஆப்'
              : 'Namma Ooru News · Tamil Nadu Local News Super-App'}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setView('feed')}
              className="hover:text-[#9A3412] transition-colors"
            >
              {lang === 'ta' ? 'செய்திகள் (Monitor)' : 'News Feed (Monitor)'}
            </button>
            <button
              type="button"
              onClick={() => setView('mobile')}
              className="hover:text-[#9A3412] transition-colors"
            >
              {lang === 'ta' ? 'மொபைல் ஆப் (Mobile)' : 'Mobile App (Phone)'}
            </button>
            <button
              type="button"
              onClick={() => setView('plans')}
              className="hover:text-[#9A3412] transition-colors"
            >
              {lang === 'ta' ? 'சந்தா திட்டங்கள்' : 'Plans'}
            </button>
            <button
              type="button"
              onClick={() => setView('admin')}
              className="hover:text-[#9A3412] transition-colors"
            >
              {lang === 'ta' ? 'சூப்பர் அட்மின் (Monitor)' : 'Super Admin (Monitor)'}
            </button>
          </div>
        </div>
      </footer>

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm px-4 py-3 bg-stone-900 text-[#FBF9F5] text-xs sm:text-sm font-medium rounded-xl shadow-xl border border-stone-700"
        >
          {toastMessage}
        </div>
      )}

      <NewsReaderModal />
      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <NewsAppProvider>
      <AppShell />
    </NewsAppProvider>
  );
}
