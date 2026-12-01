import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  PenTool,
  Megaphone,
  Users,
  Check,
  X,
  RotateCcw,
  Plus,
  Search,
  Upload,
  Newspaper,
} from 'lucide-react';
import { DISTRICTS } from '../data/seedData';
import { useNewsApp } from '../context/NewsAppContext';
import { AdCategory, District, NewsFormat, PlanTier } from '../types/news';

type AdminTab = 'overview' | 'moderation' | 'publish' | 'published' | 'ads' | 'subscribers' | 'reporters';

export const SuperAdminDashboard: React.FC = () => {
  const {
    lang,
    newsItems,
    publishedNews,
    pendingCitizenNews,
    ads,
    subscribers,
    payments,
    approveNews,
    rejectNews,
    publishAdminNews,
    reporterEnquiries,
    updateReporterEnquiry,
    updateNews,
    addAdvertisement,
    toggleAdCarousel,
    updateAdvertisement,
    resetDemoData,
    showToast,
    setView,
  } = useNewsApp();

  const [tab, setTab] = useState<AdminTab>('overview');

  // Moderation edits & reject notes
  const [editTitles, setEditTitles] = useState<Record<string, string>>({});
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [rewardAmounts, setRewardAmounts] = useState<Record<string,string>>({});
  const [customerNewsRate, setCustomerNewsRate] = useState(0);
  const [reporterNewsRate, setReporterNewsRate] = useState(0);
  const [requestedDocs, setRequestedDocs] = useState<Record<string,string>>({});
  const [publishedEdits, setPublishedEdits] = useState<Record<string,string>>({});

  // Admin publish official news state
  const [pubTitleTa, setPubTitleTa] = useState('');
  const [pubTitleEn, setPubTitleEn] = useState('');
  const [pubSummary, setPubSummary] = useState('');
  const [pubBody, setPubBody] = useState('');
  const [pubDistrict, setPubDistrict] = useState<Exclude<District, 'All'>>('Chennai');
  const [pubFormat, setPubFormat] = useState<NewsFormat>('text');
  const [pubMediaUrl, setPubMediaUrl] = useState('');
  const [pubAttachmentUrl, setPubAttachmentUrl] = useState('');
  const [pubAttachmentName, setPubAttachmentName] = useState('');

  // Add Ad state
  const [showAdForm, setShowAdForm] = useState(false);
  const [adSponsor, setAdSponsor] = useState('');
  const [adCategory, setAdCategory] = useState<AdCategory>('Jewellery');
  const [adTitleTa, setAdTitleTa] = useState('');
  const [adOfferTa, setAdOfferTa] = useState('');
  const [adPhone, setAdPhone] = useState('+91 ');
  const [adLocation, setAdLocation] = useState('');
  const [adDuration, setAdDuration] = useState(30);
  const [adPayment, setAdPayment] = useState(18000);
  const [adDisplaySeconds, setAdDisplaySeconds] = useState(5);
  const [adMediaType, setAdMediaType] = useState<'image'|'video'|'text'>('image');
  const [adUploadUrl, setAdUploadUrl] = useState('');
  const [adImagePreset, setAdImagePreset] = useState(
    '/src/assets/images/ad_tamil_jewellery_1796042161070.jpg'
  );

  // Subscriber filters
  const [subQuery, setSubQuery] = useState('');
  const [subPlanFilter, setSubPlanFilter] = useState<'all' | PlanTier>('all');

  const stats = useMemo(() => {
    const adRevenue = payments
      .filter((p) => p.type === 'Advertisement' && p.status === 'Completed')
      .reduce((acc, p) => acc + p.amount, 0);
    const subRevenue = payments
      .filter((p) => p.type === 'Subscription' && p.status === 'Completed')
      .reduce((acc, p) => acc + p.amount, 0);
    const paidUsers = subscribers.filter((u) => u.planTier !== 'free').length;
    const activeAds = ads.filter((a) => a.activeInCarousel).length;

    return {
      totalRevenue: adRevenue + subRevenue,
      adRevenue,
      subRevenue,
      totalUsers: subscribers.length,
      paidUsers,
      pendingCount: pendingCitizenNews.length,
      publishedCount: publishedNews.length,
      activeAds,
    };
  }, [payments, subscribers, ads, pendingCitizenNews.length, publishedNews.length]);

  const filteredSubscribers = useMemo(() => {
    return subscribers.filter((u) => {
      if (subPlanFilter !== 'all' && u.planTier !== subPlanFilter) return false;
      if (subQuery.trim()) {
        const q = subQuery.trim().toLowerCase();
        const hay = `${u.name} ${u.phone} ${u.email} ${u.district}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subscribers, subQuery, subPlanFilter]);

  const citizenHistory = useMemo(
    () => newsItems.filter((n) => n.status !== 'pending'),
    [newsItems]
  );

  const handlePublishOfficial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTitleTa.trim() || !pubBody.trim()) return;
    publishAdminNews({
      titleTa: pubTitleTa.trim(),
      titleEn: pubTitleEn.trim() || pubTitleTa.trim(),
      summaryTa: pubSummary.trim() || pubBody.trim().slice(0, 120),
      summaryEn: pubSummary.trim() || pubBody.trim().slice(0, 120),
      bodyTa: pubBody.trim(),
      bodyEn: pubBody.trim(),
      district: pubDistrict,
      format: pubFormat,
      imageUrl:
        pubFormat === 'photo' && !pubMediaUrl
          ? '/src/assets/images/hero_chennai_metro_news_1796042160793.jpg'
          : undefined,
      mediaDataUrl: pubMediaUrl || undefined,
      attachmentDataUrl: pubAttachmentUrl || undefined,
      attachmentName: pubAttachmentName || undefined,
    });
    setPubTitleTa('');
    setPubTitleEn('');
    setPubSummary('');
    setPubBody('');
    setPubMediaUrl('');
    setPubAttachmentUrl('');
    setPubAttachmentName('');
    showToast(
      lang === 'ta'
        ? 'அதிகாரப்பூர்வ செய்தி நேரடி ஃபீடில் வெளியிடப்பட்டது!'
        : 'Official story published live to Website & Mobile App!'
    );
  };

  const handleCreateAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adSponsor.trim() || !adTitleTa.trim()) return;
    const start = '2026-11-30';
    const endDateObj = new Date('2026-11-30');
    endDateObj.setDate(endDateObj.getDate() + Number(adDuration || 15));
    const end = endDateObj.toISOString().slice(0, 10);

    addAdvertisement({
      sponsorName: adSponsor.trim(),
      category: adCategory,
      titleTa: adTitleTa.trim(),
      titleEn: adTitleTa.trim(),
      offerTa: adOfferTa.trim() || 'Special Tamil Nadu Reader Offer',
      offerEn: adOfferTa.trim() || 'Special Tamil Nadu Reader Offer',
      contactPhone: adPhone.trim(),
      location: adLocation.trim() || 'Tamil Nadu',
      imageUrl: adUploadUrl || adImagePreset,
      mediaType: adMediaType,
      displaySeconds: Number(adDisplaySeconds) || 5,
      durationDays: Number(adDuration) || 15,
      startDate: start,
      endDate: end,
      paymentAmount: Number(adPayment) || 10000,
      paymentStatus: 'Paid',
      activeInCarousel: true,
    });

    setAdSponsor('');
    setAdTitleTa('');
    setAdOfferTa('');
    setAdPhone('+91 ');
    setAdLocation('');
    setAdUploadUrl('');
    setShowAdForm(false);
  };

  const sidebarItems: { id: AdminTab; icon: React.ElementType; labelTa: string; labelEn: string; count?: number }[] = [
    { id: 'overview', icon: LayoutDashboard, labelTa: 'வருமானம் & சுருக்கம்', labelEn: 'Overview & Revenue' },
    {
      id: 'moderation',
      icon: ShieldCheck,
      labelTa: 'வாசகர் செய்தி சரிபார்ப்பு',
      labelEn: 'Citizen Moderation',
      count: stats.pendingCount,
    },
    { id: 'publish', icon: PenTool, labelTa: 'அட்மின் செய்தி வெளியீடு', labelEn: 'Publish Official News' },
    { id: 'published', icon: Newspaper, labelTa: 'வெளியிடப்பட்ட செய்திகள்', labelEn: 'Published News', count: stats.publishedCount },
    { id: 'ads', icon: Megaphone, labelTa: 'விளம்பரங்கள் & கேரசல்', labelEn: 'Ads & Carousel' },
    { id: 'subscribers', icon: Users, labelTa: 'சந்தாதாரர் & கட்டணம்', labelEn: 'Subscribers & Payments' },
    { id: 'reporters', icon: Users, labelTa: 'ரிப்போர்டர் விண்ணப்பங்கள்', labelEn: 'Reporter Enquiries', count: reporterEnquiries.filter(e=>e.status==='Pending').length },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-12">
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col lg:flex-row min-h-[720px]">
        {/* 240px Left Sidebar */}
        <aside className="lg:w-[250px] bg-[#F4F0E8]/70 border-b lg:border-b-0 lg:border-r border-stone-200 p-4 flex flex-col justify-between gap-6 shrink-0">
          <div className="space-y-4">
            <div className="px-2 pt-1">
              <p className="text-xs font-semibold text-[#9A3412]">Super Admin Console</p>
              <h1 className="font-serif text-lg font-bold text-stone-900 mt-0.5">
                {lang === 'ta' ? 'நிர்வாகப் பலகை' : 'Operations Desk'}
              </h1>
            </div>

            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`min-h-[42px] px-3 py-2 rounded-lg text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-700 hover:bg-stone-200/70'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{lang === 'ta' ? item.labelTa : item.labelEn}</span>
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span
                        className={`font-mono tabular-nums text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                          active ? 'bg-[#9A3412] text-white' : 'bg-[#9A3412]/15 text-[#9A3412]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-3 lg:pt-4 border-t border-stone-200 flex lg:flex-col gap-2">
            <button
              type="button"
              onClick={() => setView('website')}
              className="flex-1 lg:w-full min-h-[38px] px-3 py-1.5 text-xs font-medium bg-white border border-stone-300 text-stone-800 rounded-lg hover:border-[#9A3412] whitespace-nowrap"
            >
              {lang === 'ta' ? 'வெப்சைட் பார்க்க →' : 'View Website →'}
            </button>
            <button
              type="button"
              onClick={() => setView('mobile')}
              className="flex-1 lg:w-full min-h-[38px] px-3 py-1.5 text-xs font-medium bg-white border border-stone-300 text-stone-800 rounded-lg hover:border-[#9A3412] whitespace-nowrap"
            >
              {lang === 'ta' ? 'மொபைல் ஆப் பார்க்க →' : 'View Mobile App →'}
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {lang === 'ta' ? 'டெமோவை மீட்டமை' : 'Reset Demo Data'}
              </span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <section className="flex-1 flex flex-col min-w-0">
          {/* Top Breadcrumb Bar */}
          <div className="px-6 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-stone-500">
              <span>Super Admin</span> <span aria-hidden="true">/</span>{' '}
              <span className="font-semibold text-stone-900">
                {sidebarItems.find((s) => s.id === tab)?.[lang === 'ta' ? 'labelTa' : 'labelEn']}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab('publish')}
                className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium bg-stone-900 text-white rounded-lg hover:bg-[#9A3412] transition-colors whitespace-nowrap shrink-0"
              >
                {lang === 'ta' ? '+ புதிய செய்தி' : '+ New Story'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('ads');
                  setShowAdForm(true);
                }}
                className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium border border-stone-300 text-stone-800 rounded-lg hover:border-[#9A3412] whitespace-nowrap shrink-0"
              >
                {lang === 'ta' ? '+ புதிய விளம்பரம்' : '+ New Ad'}
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6 flex-1 overflow-x-auto">
            {/* TAB 1: OVERVIEW & REVENUE */}
            {tab === 'overview' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="p-4 border border-stone-200 rounded-xl bg-[#FBF9F5]">
                    <p className="text-xs text-stone-500">
                      {lang === 'ta' ? 'மொத்த வருமானம்' : 'Total Collected Revenue'}
                    </p>
                    <p className="mt-1.5 font-serif text-2xl font-bold text-stone-900 font-mono tabular-nums">
                      ₹{stats.totalRevenue.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-1 text-xs text-stone-600 font-mono tabular-nums">
                      Ads ₹{stats.adRevenue.toLocaleString('en-IN')} + Subs ₹
                      {stats.subRevenue.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="p-4 border border-stone-200 rounded-xl bg-[#FBF9F5]">
                    <p className="text-xs text-stone-500">
                      {lang === 'ta' ? 'பதிவு செய்த வாசகர்கள்' : 'Registered Users'}
                    </p>
                    <p className="mt-1.5 font-serif text-2xl font-bold text-stone-900 font-mono tabular-nums">
                      {stats.totalUsers}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700 font-mono tabular-nums">
                      {stats.paidUsers} {lang === 'ta' ? 'கட்டணச் சந்தாதாரர்கள்' : 'paid subscribers'}
                    </p>
                  </div>

                  <div className="p-4 border border-stone-200 rounded-xl bg-[#FBF9F5]">
                    <p className="text-xs text-stone-500">
                      {lang === 'ta' ? 'அங்கீகாரத்திற்காகக் காத்திருப்பு' : 'Pending Citizen Tips'}
                    </p>
                    <p className="mt-1.5 font-serif text-2xl font-bold text-[#9A3412] font-mono tabular-nums">
                      {stats.pendingCount}
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab('moderation')}
                      className="mt-1 text-xs font-medium text-stone-800 underline underline-offset-2"
                    >
                      {lang === 'ta' ? 'இப்போது சரிபார்க்க →' : 'Review queue →'}
                    </button>
                  </div>

                  <div className="p-4 border border-stone-200 rounded-xl bg-[#FBF9F5]">
                    <p className="text-xs text-stone-500">
                      {lang === 'ta' ? 'கேரசல் விளம்பரங்கள்' : 'Live Carousel Ads'}
                    </p>
                    <p className="mt-1.5 font-serif text-2xl font-bold text-stone-900 font-mono tabular-nums">
                      {stats.activeAds} / {ads.length}
                    </p>
                    <p className="mt-1 text-xs text-stone-600 font-mono tabular-nums">
                      {stats.publishedCount} {lang === 'ta' ? 'வெளியான செய்திகள்' : 'published stories'}
                    </p>
                  </div>
                </div>

                {/* Recent Payment Ledger */}
                <div className="border border-stone-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#F4F0E8]/70 border-b border-stone-200 flex items-center justify-between">
                    <h2 className="font-serif text-base font-semibold text-stone-900">
                      {lang === 'ta'
                        ? 'சமீபத்திய கட்டணப் பதிவுகள் (விளம்பரம் & சந்தா)'
                        : 'Recent Revenue Ledger (Advertisements & Subscriptions)'}
                    </h2>
                    <span className="text-xs text-stone-500 font-mono tabular-nums">
                      {payments.length} entries
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-stone-50 text-xs text-stone-500 border-b border-stone-200">
                        <tr>
                          <th className="py-2.5 px-4 font-semibold">Date</th>
                          <th className="py-2.5 px-4 font-semibold">Source</th>
                          <th className="py-2.5 px-4 font-semibold">Party / Customer</th>
                          <th className="py-2.5 px-4 font-semibold">Details</th>
                          <th className="py-2.5 px-4 font-semibold">Method</th>
                          <th className="py-2.5 px-4 font-semibold text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200">
                        {payments.map((pay) => (
                          <tr key={pay.id} className="hover:bg-stone-50/80">
                            <td className="py-2.5 px-4 text-xs font-mono tabular-nums text-stone-600 whitespace-nowrap">
                              {pay.date}
                            </td>
                            <td className="py-2.5 px-4 text-xs font-medium text-stone-800 whitespace-nowrap">
                              {pay.type}
                            </td>
                            <td className="py-2.5 px-4 font-medium text-stone-900 whitespace-nowrap">
                              {pay.partyName}
                            </td>
                            <td className="py-2.5 px-4 text-xs text-stone-600">
                              {pay.description}
                            </td>
                            <td className="py-2.5 px-4 text-xs text-stone-500 whitespace-nowrap">
                              {pay.method}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-stone-900 whitespace-nowrap">
                              ₹{pay.amount.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: CITIZEN NEWS MODERATION QUEUE */}
            {tab === 'moderation' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-stone-900">
                    {lang === 'ta'
                      ? 'வாசகர் அனுப்பிய செய்திகள் — அட்மின் சரிபார்ப்பு வரிசை'
                      : 'Pending Citizen Submissions (Awaiting Super Admin Approval)'}
                  </h2>
                  <p className="text-xs text-stone-600 mt-1">
                    {lang === 'ta'
                      ? 'கஸ்டமர்கள் அனுப்பிய செய்திகளைச் சரிபார்த்து "Approve & Publish" கொடுத்தால் மட்டுமே வாசகர் ஆப் மற்றும் வெப்சைட்டில் தெரியும்.'
                      : 'Verify facts and media below. Stories remain completely hidden from the public feed until you click Approve & Publish.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-stone-200 bg-[#F4F0E8] p-3">
                  <label className="text-xs font-semibold text-stone-700">Default customer news reward (₹)
                    <input type="number" min="0" value={customerNewsRate} onChange={e=>setCustomerNewsRate(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-stone-300 bg-white p-2 text-sm"/>
                  </label>
                  <label className="text-xs font-semibold text-stone-700">Default reporter news reward (₹)
                    <input type="number" min="0" value={reporterNewsRate} onChange={e=>setReporterNewsRate(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-stone-300 bg-white p-2 text-sm"/>
                  </label>
                  <p className="sm:col-span-2 text-[11px] text-stone-500">Set the default reward for each contributor type. Super Admin can override the amount for an individual story before publishing.</p>
                </div>
                {pendingCitizenNews.length === 0 ? (
                  <div className="p-8 border border-stone-200 rounded-xl text-center bg-[#FBF9F5] space-y-2">
                    <p className="font-serif text-lg font-medium text-stone-800">
                      {lang === 'ta'
                        ? 'சரிபார்ப்பில் நிலுவையில் உள்ள செய்திகள் இல்லை.'
                        : 'All citizen submissions have been reviewed.'}
                    </p>
                    <p className="text-xs text-stone-500">
                      {lang === 'ta'
                        ? 'புதிய வாசகர் செய்தியைச் சோதிக்க "செய்தி அனுப்ப" அல்லது "மொபைல் ஆப்" பக்கத்தில் ஒரு செய்தியைச் சமர்ப்பிக்கவும்.'
                        : 'Submit a new report from Submit News or Mobile App to test the moderation gate.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingCitizenNews.map((item) => (
                      <div
                        key={item.id}
                        className="p-5 border border-stone-200 rounded-xl bg-[#FBF9F5] space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 border-b border-stone-200 pb-3">
                          <span>
                            <strong className="text-[#9A3412]">{item.district}</strong> ·{' '}
                            {item.format.toUpperCase()} · {item.dateLabel}
                          </span>
                          <span>
                            {item.authorName}{' '}
                            {item.authorPhone && (
                              <span className="font-mono tabular-nums">({item.authorPhone})</span>
                            )}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                          <div className="md:col-span-8 space-y-3">
                            <div>
                              <label className="block text-[11px] font-medium text-stone-500 mb-1">
                                {lang === 'ta' ? 'தலைப்பு (தேவைப்பட்டால் திருத்தலாம்)' : 'Headline (editable before publish)'}
                              </label>
                              <input
                                type="text"
                                value={
                                  editTitles[item.id] ??
                                  (lang === 'ta' ? item.titleTa : item.titleEn)
                                }
                                onChange={(e) =>
                                  setEditTitles((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                className="w-full px-3 py-2 text-sm font-semibold bg-white border border-stone-300 rounded-lg"
                              />
                            </div>
                            <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                              {lang === 'ta' ? item.bodyTa : item.bodyEn}
                            </p>
                          </div>

                          <div className="md:col-span-4 space-y-3">
                            {(item.mediaDataUrl || item.imageUrl) && (
                              <div className="rounded-lg overflow-hidden border border-stone-200 bg-stone-100">
                                {item.format === 'audio' && item.mediaDataUrl ? (
                                  <audio controls src={item.mediaDataUrl} className="w-full p-2" />
                                ) : item.format === 'video' && item.mediaDataUrl ? (
                                  <video controls src={item.mediaDataUrl} className="w-full max-h-40" />
                                ) : (
                                  <img
                                    src={item.mediaDataUrl || item.imageUrl}
                                    alt={item.titleEn}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-36 object-cover"
                                  />
                                )}
                              </div>
                            )}
                            {item.attachmentDataUrl && (
                              <a href={item.attachmentDataUrl} download={item.attachmentName || 'news-attachment'} className="block text-xs text-[#9A3412] underline break-all">
                                📎 {item.attachmentName || 'Download attachment'}
                              </a>
                            )}

                            <input
                              type="text"
                              value={rejectReasons[item.id] ?? ''}
                              onChange={(e) =>
                                setRejectReasons((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }))
                              }
                              placeholder={
                                lang === 'ta'
                                  ? 'நிராகரிப்பு காரணம் (விருப்பம்)'
                                  : 'Rejection reason (optional)'
                              }
                              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                            />

                            <label className="block text-xs font-medium text-stone-700 mb-2">
                              {lang === 'ta' ? 'வெளியீட்டுக்கான பரிசுத் தொகை (₹)' : 'Reward amount on publish (₹)'}
                              <input type="number" min="0" value={rewardAmounts[item.id] ?? String(item.source === 'reporter' ? reporterNewsRate : customerNewsRate)} onChange={e=>setRewardAmounts(v=>({...v,[item.id]:e.target.value}))} placeholder="0" className="mt-1 w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"/>
                            </label>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  approveNews(
                                    item.id,
                                    lang === 'ta' ? editTitles[item.id] : undefined,
                                    lang === 'en' ? editTitles[item.id] : undefined,
                                    Number(rewardAmounts[item.id] ?? (item.source === 'reporter' ? reporterNewsRate : customerNewsRate))
                                  )
                                }
                                className="flex-1 min-h-[40px] px-3 py-2 bg-emerald-700 text-white text-xs font-medium rounded-lg hover:bg-emerald-800 flex items-center justify-center gap-1.5"
                              >
                                <Check className="w-4 h-4" />
                                <span>
                                  {lang === 'ta' ? 'அப்ரூவ் & வெளியிடு' : 'Approve & Publish'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => rejectNews(item.id, rejectReasons[item.id] || '')}
                                className="min-h-[40px] px-3 py-2 border border-red-300 text-red-700 text-xs font-medium rounded-lg hover:bg-red-50 flex items-center justify-center gap-1"
                              >
                                <X className="w-4 h-4" />
                                <span>{lang === 'ta' ? 'நிராகரி' : 'Reject'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {citizenHistory.length > 0 && (
                  <div className="pt-4 border-t border-stone-200 space-y-3">
                    <h3 className="font-serif text-base font-semibold text-stone-900">
                      {lang === 'ta' ? 'பரிசீலிக்கப்பட்ட வாசகர் செய்திகள்' : 'Reviewed Citizen History'}
                    </h3>
                    <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl">
                      {citizenHistory.map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-stone-900">
                              {lang === 'ta' ? item.titleTa : item.titleEn}
                            </span>
                            <span className="text-stone-500 ml-2">
                              · {item.district} · {item.authorName}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`font-semibold ${item.status === 'published' ? 'text-emerald-700' : 'text-red-700'}`}>
                              {item.status === 'published' ? 'Published' : 'Rejected'}
                            </span>
                            {item.status === 'published' && <>
                              <button type="button" onClick={()=>{const title=window.prompt('News title',item.titleEn);if(title===null)return;const summary=window.prompt('News summary',item.summaryEn);if(summary===null)return;const body=window.prompt('Full news content',item.bodyEn);if(body===null)return;updateNews(item.id,{titleEn:title,titleTa:title,summaryEn:summary,summaryTa:summary,bodyEn:body,bodyTa:body});showToast('Published news updated');}} className="rounded bg-stone-900 text-white px-2 py-1 text-xs">Edit News</button>
                            </>}
                            {item.status === 'rejected' && <span className="text-red-600">{item.rejectionReason}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: ADMIN PUBLISH OFFICIAL NEWS */}
            {tab === 'publish' && (
              <form onSubmit={handlePublishOfficial} className="max-w-2xl space-y-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-stone-900">
                    {lang === 'ta'
                      ? 'அட்மின் நேரடி செய்தி வெளியீடு (எந்த வடிவத்திலும்)'
                      : 'Publish Official News (Text, Photo, Audio, or Video)'}
                  </h2>
                  <p className="text-xs text-stone-600 mt-1">
                    {lang === 'ta'
                      ? 'அட்மின் வெளியிடும் செய்திகள் உடனடியாக வாசகர்களின் ஆப் & வெப்சைட்டில் தெரியும்.'
                      : 'Stories published by Super Admin appear immediately in Customer Website & Mobile App.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      District
                    </label>
                    <select
                      value={pubDistrict}
                      onChange={(e) => setPubDistrict(e.target.value as Exclude<District, 'All'>)}
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                    >
                      {DISTRICTS.filter((d) => d.id !== 'All').map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.labelTa} ({d.labelEn})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Format
                    </label>
                    <div className="grid grid-cols-4 gap-1 p-1 bg-[#F4F0E8] rounded-lg">
                      {(['text', 'photo', 'audio', 'video'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setPubFormat(fmt)}
                          className={`py-1.5 text-xs font-medium rounded-md capitalize ${
                            pubFormat === fmt ? 'bg-stone-900 text-white' : 'text-stone-700'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Tamil Headline *
                    </label>
                    <input
                      type="text"
                      required
                      value={pubTitleTa}
                      onChange={(e) => setPubTitleTa(e.target.value)}
                      placeholder="தமிழ் தலைப்பு"
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      English Headline
                    </label>
                    <input
                      type="text"
                      value={pubTitleEn}
                      onChange={(e) => setPubTitleEn(e.target.value)}
                      placeholder="Optional English headline"
                      className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Summary
                  </label>
                  <input
                    type="text"
                    value={pubSummary}
                    onChange={(e) => setPubSummary(e.target.value)}
                    placeholder="Short deck summary"
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Full Story Content *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={pubBody}
                    onChange={(e) => setPubBody(e.target.value)}
                    placeholder="Write full Tamil/English news report..."
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                  />
                </div>

                {pubFormat !== 'text' && (
                  <label className="flex items-center justify-center gap-2 p-3 border border-dashed border-stone-300 rounded-lg cursor-pointer hover:border-[#9A3412]">
                    <Upload className="w-4 h-4 text-stone-600" />
                    <span className="text-xs text-stone-700">
                      {pubMediaUrl ? 'Media attached' : `Upload ${pubFormat} file (optional)`}
                    </span>
                    <input
                      type="file"
                      accept={pubFormat === 'photo' ? 'image/*' : pubFormat === 'audio' ? 'audio/*' : 'video/*'}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') setPubMediaUrl(reader.result);
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                )}

                <div className="rounded-xl border border-stone-200 bg-[#FBF9F5] p-4 space-y-2">
                  <div>
                    <p className="text-sm font-semibold text-stone-900">Additional Attachment</p>
                    <p className="text-xs text-stone-500">Attach PDF, Word, image, audio, video, or any supporting document separately from the main news format.</p>
                  </div>
                  <label className="flex items-center gap-2 p-3 border border-dashed border-stone-300 rounded-lg cursor-pointer bg-white hover:border-[#9A3412]">
                    <Upload className="w-4 h-4 text-stone-600" />
                    <span className="text-xs text-stone-700">{pubAttachmentName || 'Choose attachment file'}</span>
                    <input type="file" accept="*/*" className="hidden" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setPubAttachmentName(file.name);
                      const reader = new FileReader();
                      reader.onload = () => { if (typeof reader.result === 'string') setPubAttachmentUrl(reader.result); };
                      reader.readAsDataURL(file);
                    }} />
                  </label>
                  {pubAttachmentUrl && (
                    <div className="flex items-center justify-between gap-3 rounded-lg bg-white border border-stone-200 p-2">
                      <span className="text-xs text-stone-700 truncate">{pubAttachmentName}</span>
                      <button type="button" onClick={() => { setPubAttachmentUrl(''); setPubAttachmentName(''); }} className="text-xs text-red-600 shrink-0">Remove</button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="min-h-[44px] px-6 py-2.5 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-[#9A3412] transition-colors"
                >
                  {lang === 'ta' ? 'இப்போதே வெளியிடுக' : 'Publish to Live Feed'}
                </button>
              </form>
            )}

            {/* PUBLISHED NEWS: shared live feed */}
            {tab === 'published' && (
              <section className="space-y-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-stone-900">{lang === 'ta' ? 'வெளியிடப்பட்ட செய்திகள்' : 'Published News'}</h2>
                  <p className="text-xs text-stone-600 mt-1">{lang === 'ta' ? 'மொபைல் ஆப், வெப்சைட் மற்றும் Super Admin-ல் ஒரே shared news list.' : 'All live stories shared by the mobile app, website and Super Admin.'}</p>
                </div>
                {publishedNews.length === 0 ? <p className="p-6 text-center text-sm text-stone-500 border rounded-xl">No published news yet.</p> : (
                  <div className="space-y-3">
                    {publishedNews.map((item) => (
                      <article key={item.id} className="border border-stone-200 rounded-xl p-4 bg-white space-y-2">
                        <div className="flex flex-wrap justify-between gap-2 text-xs text-stone-500">
                          <span>{item.district} · {item.format.toUpperCase()} · {item.dateLabel}</span>
                          <span className="text-emerald-700 font-semibold">PUBLISHED</span>
                        </div>
                        <h3 className="font-semibold text-stone-900">{lang === 'ta' ? item.titleTa : item.titleEn}</h3>
                        <p className="text-sm text-stone-600 whitespace-pre-line">{lang === 'ta' ? item.bodyTa : item.bodyEn}</p>
                        {item.mediaDataUrl && (
                          item.format === 'audio' ? <audio controls src={item.mediaDataUrl} className="w-full" /> :
                          item.format === 'video' ? <video controls src={item.mediaDataUrl} className="w-full max-h-64 rounded-lg" /> :
                          <img src={item.mediaDataUrl} alt={item.titleEn} className="max-h-56 rounded-lg object-contain" />
                        )}
                        {item.attachmentDataUrl && <a href={item.attachmentDataUrl} download={item.attachmentName || 'news-attachment'} className="inline-flex items-center gap-2 text-xs font-medium text-[#9A3412] underline">📎 {item.attachmentName || 'Download attachment'}</a>}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* TAB 4: ADVERTISEMENTS & CAROUSEL REVENUE */}
            {tab === 'ads' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-stone-900">
                      {lang === 'ta'
                        ? 'விளம்பரதாரர்கள், நாட்கள் & கட்டண விவரங்கள்'
                        : 'Advertisements, Duration & Sponsor Revenue'}
                    </h2>
                    <p className="text-xs text-stone-600 mt-1">
                      {lang === 'ta'
                        ? 'நகைக் கடைகள், ஹோட்டல்கள், பேக்கரி விளம்பரங்கள் யார் கொடுத்தார்கள், எத்தனை நாட்கள், எவ்வளவு கட்டணம் செலுத்தினார்கள் என்ற முழு விவரம்.'
                        : 'Track every Jewellery, Hotel, Bakery, or local retail sponsor, campaign duration in days, payment received, and live homepage carousel status.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAdForm((s) => !s)}
                    className="min-h-[40px] px-4 py-2 text-xs font-medium bg-[#9A3412] text-white rounded-lg hover:bg-[#7C2D12] inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lang === 'ta' ? 'புதிய விளம்பரம் சேர்க்க' : 'Add Sponsor Ad'}</span>
                  </button>
                </div>

                {showAdForm && (
                  <form
                    onSubmit={handleCreateAd}
                    className="p-5 bg-[#F4F0E8] border border-stone-200 rounded-xl space-y-4"
                  >
                    <h3 className="font-serif text-base font-semibold text-stone-900">
                      {lang === 'ta' ? 'புதிய விளம்பரப் பதிவு' : 'Register New Carousel Sponsor'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={adSponsor}
                        onChange={(e) => setAdSponsor(e.target.value)}
                        placeholder="Sponsor Business Name *"
                        className="min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg"
                      />
                      <select
                        value={adCategory}
                        onChange={(e) => setAdCategory(e.target.value as AdCategory)}
                        className="min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg"
                      >
                        <option value="Jewellery">Jewellery</option>
                        <option value="Hotel & Food">Hotel & Food</option>
                        <option value="Bakery">Bakery</option>
                        <option value="Textiles">Textiles</option>
                        <option value="Local Retail">Local Retail</option>\n                        <option value="Education">Education</option><option value="Healthcare">Healthcare</option><option value="Automobile">Automobile</option><option value="Real Estate">Real Estate</option><option value="Other">Other</option>
                      </select>
                      <input
                        type="text"
                        value={adLocation}
                        onChange={(e) => setAdLocation(e.target.value)}
                        placeholder="City / Address (e.g. Salem)"
                        className="min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={adTitleTa}
                        onChange={(e) => setAdTitleTa(e.target.value)}
                        placeholder="Campaign Title *"
                        className="min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg"
                      />
                      <input
                        type="text"
                        value={adOfferTa}
                        onChange={(e) => setAdOfferTa(e.target.value)}
                        placeholder="Offer Details (e.g. 15% Festival Discount)"
                        className="min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="tel"
                        value={adPhone}
                        onChange={(e) => setAdPhone(e.target.value)}
                        placeholder="Sponsor Phone"
                        className="min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg font-mono"
                      />
                      <div>
                        <input
                          type="number"
                          min={1}
                          value={adDuration}
                          onChange={(e) => setAdDuration(Number(e.target.value))}
                          placeholder="Days"
                          className="w-full min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <input
                          type="number"
                          min={500}
                          value={adPayment}
                          onChange={(e) => setAdPayment(Number(e.target.value))}
                          placeholder="Payment ₹"
                          className="w-full min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg font-mono tabular-nums"
                        />
                      </div>
                      <select
                        value={adImagePreset}
                        onChange={(e) => setAdImagePreset(e.target.value)}
                        className="min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg"
                      >
                        <option value="/src/assets/images/ad_tamil_jewellery_1796042161070.jpg">
                          Jewellery Banner
                        </option>
                        <option value="/src/assets/images/ad_south_indian_hotel_bakery_1796042161698.jpg">
                          Hotel / Bakery Banner
                        </option>
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select value={adMediaType} onChange={e=>setAdMediaType(e.target.value as 'image'|'video'|'text')} className="min-h-[40px] px-3 text-sm bg-white border border-stone-300 rounded-lg">
                        <option value="image">Image Ad</option><option value="video">Video Ad</option><option value="text">Text Ad</option>
                      </select>
                      <label className="text-xs text-stone-600">Display seconds
                        <input type="number" min="1" max="120" value={adDisplaySeconds} onChange={e=>setAdDisplaySeconds(Number(e.target.value))} className="mt-1 w-full min-h-[40px] px-3 border rounded-lg text-sm"/>
                      </label>
                      <label className="text-xs text-stone-600">Upload creative
                        <input type="file" accept="image/*,video/*" onChange={e=>{const f=e.target.files?.[0];if(!f)return;const reader=new FileReader();reader.onload=()=>setAdUploadUrl(typeof reader.result==='string'?reader.result:'');reader.readAsDataURL(f);}} className="mt-1 w-full text-xs"/>
                      </label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAdForm(false)}
                        className="min-h-[38px] px-4 py-1.5 text-xs font-medium border border-stone-300 rounded-lg bg-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="min-h-[38px] px-4 py-1.5 text-xs font-medium bg-stone-900 text-white rounded-lg"
                      >
                        Save & Add to Carousel
                      </button>
                    </div>
                  </form>
                )}

                <div className="border border-stone-200 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F4F0E8] text-xs text-stone-600 border-b border-stone-200">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Sponsor & Location</th>
                          <th className="py-3 px-4 font-semibold">Category</th>
                          <th className="py-3 px-4 font-semibold">Duration / Display</th>
                          <th className="py-3 px-4 font-semibold text-right">Paid (₹)</th>
                          <th className="py-3 px-4 font-semibold text-right">Clicks</th>
                          <th className="py-3 px-4 font-semibold text-right">Carousel</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200">
                        {ads.map((ad) => (
                          <tr key={ad.id} className="hover:bg-stone-50/80">
                            <td className="py-3 px-4">
                              <p className="font-semibold text-stone-900">{ad.sponsorName}</p>
                              <p className="text-xs text-stone-500">
                                {ad.location} · <span className="font-mono">{ad.contactPhone}</span>
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs text-stone-700 whitespace-nowrap">
                              {ad.category}
                            </td>
                            <td className="py-3 px-4 text-xs font-mono tabular-nums text-stone-700 whitespace-nowrap">
                              {ad.durationDays} days · {ad.displaySeconds || 5}s · {ad.mediaType || 'image'}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-stone-900 whitespace-nowrap">
                              ₹{ad.paymentAmount.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-stone-600">
                              {ad.clicks}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button type="button" onClick={()=>{
                                const nextSponsor=window.prompt('Business name',ad.sponsorName); if(nextSponsor===null)return;
                                const nextTitle=window.prompt('Advertisement title',ad.titleEn); if(nextTitle===null)return;
                                const nextOffer=window.prompt('Offer details',ad.offerEn); if(nextOffer===null)return;
                                const nextCity=window.prompt('City / Location',ad.location); if(nextCity===null)return;
                                const nextPhone=window.prompt('Contact phone',ad.contactPhone); if(nextPhone===null)return;
                                const nextDays=window.prompt('Campaign duration in days',String(ad.durationDays)); if(nextDays===null)return;
                                const nextAmount=window.prompt('Advertisement price (₹)',String(ad.paymentAmount)); if(nextAmount===null)return;
                                const nextSeconds=window.prompt('Display duration in seconds',String(ad.displaySeconds || 5)); if(nextSeconds===null)return;
                                updateAdvertisement(ad.id,{sponsorName:nextSponsor,titleEn:nextTitle,titleTa:nextTitle,offerEn:nextOffer,offerTa:nextOffer,location:nextCity,contactPhone:nextPhone,durationDays:Math.max(1,Number(nextDays)||ad.durationDays),paymentAmount:Number(nextAmount)||ad.paymentAmount,displaySeconds:Math.max(1,Number(nextSeconds)||5)});
                                showToast('Advertisement updated');
                              }} className="min-h-[32px] px-3 py-1 text-xs border rounded-md mr-2">Edit</button>
                              <button
                                type="button"
                                onClick={() => toggleAdCarousel(ad.id)}
                                className={`min-h-[32px] px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                                  ad.activeInCarousel
                                    ? 'bg-emerald-700 text-white'
                                    : 'bg-stone-200 text-stone-700'
                                }`}
                              >
                                {ad.activeInCarousel ? 'Live' : 'Paused'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: SUBSCRIBERS & PAYMENT DETAILS */}
             {tab === 'reporters' && (
              <section className="space-y-4">
                <h2 className="font-serif text-xl font-semibold text-stone-900">Reporter Enquiries & Verification</h2>
                {reporterEnquiries.length === 0 ? <p className="rounded-xl border p-6 text-sm text-stone-500">No reporter applications yet.</p> : reporterEnquiries.map(enq=>(
                  <article key={enq.id} className="rounded-xl border border-stone-200 bg-white p-4 space-y-3">
                    <div className="flex flex-wrap justify-between gap-2"><b>{enq.name}</b><span className="text-xs rounded-full bg-amber-50 px-2 py-1">{enq.status}</span></div>
                    <p className="text-xs text-stone-600">{enq.email} · {enq.phone} · {enq.city}</p>
                    <p className="text-sm">{enq.reason}</p>
                    <label className="block text-xs">Documents required<input value={requestedDocs[enq.id] ?? enq.requestedDocuments ?? ''} onChange={e=>setRequestedDocs(v=>({...v,[enq.id]:e.target.value}))} placeholder="ID proof, address proof, sample articles..." className="mt-1 w-full border rounded-lg p-2"/></label>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={()=>updateReporterEnquiry(enq.id,{status:'Documents Required',requestedDocuments:requestedDocs[enq.id] || 'Please upload the requested documents'})} className="rounded-lg border px-3 py-2 text-xs">Request documents</button>
                      <button type="button" onClick={()=>updateReporterEnquiry(enq.id,{status:'Approved'})} className="rounded-lg bg-emerald-700 text-white px-3 py-2 text-xs">Verify & approve reporter</button>
                      <button type="button" onClick={()=>updateReporterEnquiry(enq.id,{status:'Rejected',rejectionReason:'Application did not meet verification requirements'})} className="rounded-lg border border-red-300 text-red-700 px-3 py-2 text-xs">Reject</button>
                    </div>
                  </article>
                ))}
              </section>
            )}

{tab === 'subscribers' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-stone-900">
                      {lang === 'ta'
                        ? 'பதிவு செய்த வாசகர்கள் & சந்தா கட்டணப் பட்டியல்'
                        : 'Registered Customers & Plan Payments'}
                    </h2>
                    <p className="text-xs text-stone-600 mt-1">
                      {lang === 'ta'
                        ? `மொத்த வாசகர்கள்: ${subscribers.length} · கட்டணச் சந்தாதாரர்கள்: ${stats.paidUsers}`
                        : `Total Registered: ${subscribers.length} · Paid Subscribers: ${stats.paidUsers}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={subQuery}
                        onChange={(e) => setSubQuery(e.target.value)}
                        placeholder="Search name, phone, city..."
                        className="min-h-[38px] pl-9 pr-3 text-xs bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <select
                      value={subPlanFilter}
                      onChange={(e) => setSubPlanFilter(e.target.value as 'all' | PlanTier)}
                      className="min-h-[38px] px-3 text-xs bg-white border border-stone-300 rounded-lg"
                    >
                      <option value="all">All Plans</option>
                      <option value="free">Free</option>
                      <option value="basic">Basic (₹99)</option>
                      <option value="plus">Plus (₹199)</option>
                      <option value="super">Super (₹349)</option>
                    </select>
                  </div>
                </div>

                <div className="border border-stone-200 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F4F0E8] text-xs text-stone-600 border-b border-stone-200">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Subscriber</th>
                          <th className="py-3 px-4 font-semibold">District</th>
                          <th className="py-3 px-4 font-semibold">Plan Tier</th>
                          <th className="py-3 px-4 font-semibold">Registered</th>
                          <th className="py-3 px-4 font-semibold">Last Paid</th>
                          <th className="py-3 px-4 font-semibold text-right">Total Paid</th>
                          <th className="py-3 px-4 font-semibold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200">
                        {filteredSubscribers.map((sub) => (
                          <tr key={sub.id} className="hover:bg-stone-50/80">
                            <td className="py-3 px-4">
                              <p className="font-semibold text-stone-900">{sub.name}</p>
                              <p className="text-xs text-stone-500 font-mono tabular-nums">
                                {sub.phone} · {sub.email}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs text-stone-700">{sub.district}</td>
                            <td className="py-3 px-4 text-xs font-mono uppercase font-semibold text-[#9A3412]">
                              {sub.planTier}
                            </td>
                            <td className="py-3 px-4 text-xs font-mono tabular-nums text-stone-600 whitespace-nowrap">
                              {sub.registeredDate}
                            </td>
                            <td className="py-3 px-4 text-xs font-mono tabular-nums text-stone-600 whitespace-nowrap">
                              {sub.lastPaymentDate}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-stone-900">
                              ₹{sub.totalPaid.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4 text-right text-xs font-medium">
                              <span
                                className={
                                  sub.status === 'Active' ? 'text-emerald-700' : 'text-amber-700'
                                }
                              >
                                {sub.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
