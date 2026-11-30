import React, { useState } from 'react';
import newsLogo from '../assets/images/logo.png';
import {
  Newspaper,
  Volume2,
  PenSquare,
  CreditCard,
  Lock,
  Check,
  Film,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { DISTRICTS, SUBSCRIPTION_PLANS } from '../data/seedData';
import { useNewsApp } from '../context/NewsAppContext';
import { District, NewsFormat } from '../types/news';

import { MobileFrame } from './DeviceFrames';

type MobileTab = 'feed' | 'media' | 'upload' | 'plans';

export const MobileSuperAppView: React.FC = () => {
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
    setView,
    showToast,
  } = useNewsApp();

  const [tab, setTab] = useState<MobileTab>('feed');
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
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Customer Mobile App in Mobile Frame */}
        <div className="lg:col-span-5 flex justify-center">
          <MobileFrame
            label={
              lang === 'ta'
                ? 'கஸ்டமர் மொபைல் ஆப் · Mobile Frame'
                : 'Customer Mobile App · Mobile Frame'
            }
          >
            {/* Mobile App Top Bar with Namma Ooru News Logo */}
            <div className="h-[60px] px-3 bg-[#FBF9F5] border-b border-stone-200 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={newsLogo}
                  alt="Namma Ooru News Logo"
                  className="w-10 h-10 object-contain shrink-0"
                />
                <span className="font-serif font-bold text-sm sm:text-base text-stone-900 truncate">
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

            {/* Mobile Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {tab === 'feed' && (
                <>
                  {/* Free usage banner if free */}
                  {(!currentUser || currentUser.planTier === 'free') && (
                    <div className="p-3 bg-[#F4F0E8] border border-stone-200 rounded-xl flex items-center justify-between gap-2 text-xs">
                      <span className="text-stone-700">
                        {lang === 'ta'
                          ? `இலவச வரம்பு: ${freeReadsUsed}/${freeReadLimit}`
                          : `Free limit: ${freeReadsUsed}/${freeReadLimit} read`}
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

                  {/* Mobile Sponsor Carousel */}
                  {activeAd && (
                    <div className="bg-[#F4F0E8] border border-stone-200 rounded-2xl overflow-hidden">
                      <div className="px-3 py-1.5 border-b border-stone-200 flex items-center justify-between text-[11px] text-stone-500">
                        <span>{activeAd.category} · Sponsor</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setAdIdx(
                                (p) => (p - 1 + activeCarouselAds.length) % activeCarouselAds.length
                              )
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

                  {/* Mobile Feed Cards */}
                  <div className="space-y-3">
                    {publishedNews.map((item) => {
                      const access = canAccessNewsItem(item);
                      return (
                        <article
                          key={item.id}
                          onClick={() => setSelectedNewsId(item.id)}
                          className="bg-white border border-stone-200 rounded-2xl p-3.5 space-y-2 cursor-pointer active:scale-[0.99] transition-transform"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                            <span>
                              <strong className="text-[#9A3412]">{item.district}</strong> ·{' '}
                              {item.dateLabel} · {item.format.toUpperCase()}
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
                          <p className="text-xs text-stone-600 line-clamp-2">
                            {lang === 'ta' ? item.summaryTa : item.summaryEn}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'media' && (
                <div className="space-y-3">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    {lang === 'ta' ? 'ஆடியோ & வீடியோ செய்திகள்' : 'Audio & Video Bulletins'}
                  </h2>
                  {mediaStories.map((item) => {
                    const access = canAccessNewsItem(item);
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedNewsId(item.id)}
                        className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2 cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-xs text-stone-500">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#9A3412]">
                            {item.format === 'audio' ? (
                              <Volume2 className="w-4 h-4" />
                            ) : (
                              <Film className="w-4 h-4" />
                            )}
                            {item.district} · {item.audioDuration || item.videoDuration}
                          </span>
                          {!access.allowed && <Lock className="w-3.5 h-3.5 text-[#9A3412]" />}
                        </div>
                        <h3 className="font-serif text-sm font-bold text-stone-900">
                          {lang === 'ta' ? item.titleTa : item.titleEn}
                        </h3>
                        <p className="text-xs text-stone-600">
                          {lang === 'ta' ? item.summaryTa : item.summaryEn}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === 'upload' && (
                <form onSubmit={handleMobileSubmit} className="space-y-3">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    {lang === 'ta' ? 'செய்தி அனுப்பவும்' : 'Report Local News'}
                  </h2>
                  <p className="text-xs text-stone-600 bg-[#F4F0E8] p-3 rounded-xl border border-stone-200">
                    {lang === 'ta'
                      ? 'அட்மின் பரிசீலித்து அனுமதித்த பிறகே இது செய்தி ஃபீடில் வெளியாகும்.'
                      : 'Routed to Super Admin review before going live.'}
                  </p>
                  <select
                    value={mDistrict}
                    onChange={(e) => setMDistrict(e.target.value as Exclude<District, 'All'>)}
                    className="w-full min-h-[44px] px-3 text-sm bg-white border border-stone-300 rounded-xl"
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
                        className={`py-2 text-xs font-medium rounded-lg capitalize ${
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
                    className="w-full min-h-[44px] px-3 text-sm bg-white border border-stone-300 rounded-xl"
                  />
                  <textarea
                    rows={4}
                    required
                    value={mBody}
                    onChange={(e) => setMBody(e.target.value)}
                    placeholder={lang === 'ta' ? 'நடந்த விவரம்...' : 'What happened?'}
                    className="w-full p-3 text-sm bg-white border border-stone-300 rounded-xl"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[46px] bg-stone-900 text-white text-sm font-medium rounded-xl"
                  >
                    {lang === 'ta' ? 'அட்மினுக்கு அனுப்புக' : 'Submit to Admin'}
                  </button>
                </form>
              )}

              {tab === 'plans' && (
                <div className="space-y-3">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    {lang === 'ta' ? 'மொபைல் சந்தா திட்டங்கள்' : 'Mobile App Subscriptions'}
                  </h2>
                  <p className="text-xs text-stone-600">
                    {lang === 'ta'
                      ? 'இலவசம்: தினம் 3 செய்திகள் மட்டுமே. கட்டணத் திட்டங்களில் அனைத்தையும் அணுகலாம்.'
                      : 'Free tier includes 3 daily stories. Pick a paid tier below:'}
                  </p>
                  {SUBSCRIPTION_PLANS.map((plan) => {
                    const isCurrent = currentUser?.planTier === plan.id;
                    return (
                      <div
                        key={plan.id}
                        className={`p-4 rounded-2xl border space-y-2 ${
                          isCurrent
                            ? 'bg-[#F4F0E8] border-[#9A3412]'
                            : 'bg-white border-stone-200'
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
                        <ul className="space-y-1 text-xs text-stone-600">
                          {(lang === 'ta' ? plan.featuresTa : plan.featuresEn)
                            .slice(0, 2)
                            .map((f, idx) => (
                              <li key={idx} className="flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-[#9A3412] shrink-0" />
                                <span>{f}</span>
                              </li>
                            ))}
                        </ul>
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
                          className="w-full min-h-[40px] rounded-xl text-xs font-medium bg-stone-900 text-white disabled:bg-stone-300 disabled:text-stone-600"
                        >
                          {isCurrent
                            ? lang === 'ta'
                              ? 'செயலில் உள்ளது'
                              : 'Current Plan'
                            : lang === 'ta'
                            ? 'தேர்ந்தெடுக்கவும்'
                            : 'Activate Plan'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Mobile Bottom Tab Bar (Thumb-Zone Navigation, 58px height) */}
            <div className="h-[58px] bg-white/95 backdrop-blur-md border-t border-stone-200 grid grid-cols-4 items-center shrink-0">
              {(
                [
                  { id: 'feed', icon: Newspaper, labelTa: 'செய்திகள்', labelEn: 'Feed' },
                  { id: 'media', icon: Volume2, labelTa: 'ஆடியோ/வீடியோ', labelEn: 'Media' },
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
        </div>

        {/* Right Column: Live Super-App Synchronization & Walkthrough */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2 border-b border-stone-200 pb-5">
            <p className="text-xs font-semibold text-[#9A3412]">
              {lang === 'ta'
                ? 'மொபைல் ஆப் · வெப்சைட் · சூப்பர் ஆப்'
                : 'Unified Mobile + Web Super-App Preview'}
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
              {lang === 'ta'
                ? 'நேரலை ஒத்திசைவு கொண்ட வாசகர் மொபைல் செயலி'
                : 'Live-Synchronized Customer Mobile App'}
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              {lang === 'ta'
                ? 'இடதுபுறத்தில் உள்ள மொபைல் திரையில் நீங்களே நேரடியாகச் செய்திகளைப் படிக்கலாம், விளம்பரக் கேரசலைப் பார்க்கலாம், புதிய செய்தியைப் பதிவேற்றலாம் மற்றும் சந்தா திட்டங்களை மாற்றலாம்.'
                : 'Interact directly with the touch-first mobile app on the left. Every citizen report uploaded here routes to Super Admin, and every Admin approval or sponsor ad appears instantly inside the phone.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 bg-white border border-stone-200 rounded-xl space-y-2">
              <p className="text-xs font-semibold text-[#9A3412]">01. Multi-Format Local Feed</p>
              <h3 className="font-serif text-lg font-semibold text-stone-900">
                {lang === 'ta'
                  ? 'டெக்ஸ்ட், ஆடியோ, வீடியோ & போட்டோ'
                  : 'Text, Audio, Video & Photo'}
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                {lang === 'ta'
                  ? 'தமிழ்நாடு மாவட்டங்களின் அனைத்து வடிவ செய்திகளும் மொபைல் & வெப்சைட்டில் ஒரே நேரத்தில் கிடைக்கும்.'
                  : 'District stories from Chennai, Madurai, Coimbatore, Trichy, Salem, and Tirunelveli.'}
              </p>
            </div>

            <div className="p-5 bg-white border border-stone-200 rounded-xl space-y-2">
              <p className="text-xs font-semibold text-[#9A3412]">02. Non-Intrusive Ad Carousel</p>
              <h3 className="font-serif text-lg font-semibold text-stone-900">
                {lang === 'ta' ? 'வருமானம் தரும் விளம்பரக் கேரசல்' : 'Sponsor Carousel Revenue'}
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                {lang === 'ta'
                  ? 'நகைக் கடைகள், ஹோட்டல்கள், பேக்கரி விளம்பரங்கள் செய்திகளைப் பாதிக்காமல் அழகாகக் காட்டப்படும்.'
                  : 'Jewellery, hotel, and bakery ads rotate smoothly without interrupting article reading.'}
              </p>
            </div>

            <div className="p-5 bg-white border border-stone-200 rounded-xl space-y-2">
              <p className="text-xs font-semibold text-[#9A3412]">03. Admin Moderation Gate</p>
              <h3 className="font-serif text-lg font-semibold text-stone-900">
                {lang === 'ta'
                  ? 'பயனர் செய்தி -> அட்மின் சரிபார்ப்பு'
                  : 'Citizen Upload -> Admin Gate'}
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                {lang === 'ta'
                  ? 'மொபைலில் Upload பிரிவில் செய்தி அனுப்பிப் பாருங்கள்; அட்மின் அனுமதித்தால் மட்டுமே ஃபீடில் வரும்.'
                  : 'Try submitting a tip in the Upload tab, then switch to Super Admin to approve and publish it.'}
              </p>
            </div>

            <div className="p-5 bg-white border border-stone-200 rounded-xl space-y-2">
              <p className="text-xs font-semibold text-[#9A3412]">04. Paid Subscription Tiers</p>
              <h3 className="font-serif text-lg font-semibold text-stone-900">
                {lang === 'ta' ? 'இலவச வரம்பு & 3 கட்டணத் திட்டங்கள்' : 'Free Cap & 3 Paid Tiers'}
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                {lang === 'ta'
                  ? 'இலவசத்தில் 3 செய்திகள் மட்டுமே; ₹99, ₹199, ₹349 திட்டங்களில் முழு அணுகல்.'
                  : 'Switch to Plans inside the mobile frame to test instant upgrade and unlock audio/video.'}
              </p>
            </div>
          </div>

          <div className="p-5 bg-[#F4F0E8] border border-stone-200 rounded-xl flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-stone-800">
              {lang === 'ta'
                ? 'அனைத்து மாற்றங்களையும் சூப்பர் அட்மின் டாஷ்போர்டில் சரிபார்க்க:'
                : 'Inspect live metrics, pending approvals, ad sponsors & payments:'}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setView('feed')}
                className="min-h-[42px] px-4 py-2 border border-stone-300 bg-white text-stone-900 text-xs font-medium rounded-lg hover:border-[#9A3412] transition-colors whitespace-nowrap shrink-0"
              >
                {lang === 'ta' ? 'வெப்சைட் மானிட்டர் ஃபிரேம்' : 'View in Website Monitor'}
              </button>
              <button
                type="button"
                onClick={() => setView('admin')}
                className="min-h-[42px] px-5 py-2 bg-stone-900 text-white text-xs font-medium rounded-lg hover:bg-[#9A3412] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{lang === 'ta' ? 'சூப்பர் அட்மின் திறக்க' : 'Open Super Admin'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
