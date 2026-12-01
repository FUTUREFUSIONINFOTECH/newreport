import React, { useMemo, useState } from 'react';
import newsLogo from '../assets/images/logo.png';
import { SponsorCarousel } from './SponsorCarousel';
import {
  UserRound,
  Newspaper,
  Volume2,
  PenSquare,
  CreditCard,
  Lock,
  Check,
  Film,
  ArrowRight,
  Heart,
  MessageCircle,
  Share2,
  Wallet,
  Bell,
  Megaphone,
  Upload,
  CalendarDays,
  Settings,
  Pencil,
  ChevronLeft,
  FileText,
  CircleCheck,
  Clock3,
  XCircle,
} from 'lucide-react';
import { DISTRICTS, SUBSCRIPTION_PLANS } from '../data/seedData';
import { useNewsApp } from '../context/NewsAppContext';
import { District, NewsFormat } from '../types/news';

import { MobileFrame } from './DeviceFrames';

type MobileTab = 'feed' | 'media' | 'ads' | 'myNews' | 'profile' | 'upload' | 'plans' | 'wallet' | 'enquiry' | 'settings' | 'notifications';

export const MobileSuperAppView: React.FC = () => {
  const {
    publishedNews,
    newsItems,
    ads,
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
    addNewsLike,
    addNewsComment,
    reporterEnquiries,
    submitReporterEnquiry,
    updateReporterEnquiry,
    notifications,
    withdrawWallet,
    updateNews,
    updateUserProfile,
  } = useNewsApp();

  const [tab, setTab] = useState<MobileTab>('feed');
  const [mDistrict, setMDistrict] = useState<Exclude<District, 'All'>>('Chennai');
  const [mFormat, setMFormat] = useState<NewsFormat>('text');
  const [mTitle, setMTitle] = useState('');
  const [mBody, setMBody] = useState('');
  const [mAttachment, setMAttachment] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [likedNewsIds, setLikedNewsIds] = useState<string[]>([]);
  const [commentOpen, setCommentOpen] = useState<Record<string, boolean>>({});
  const [profileEdit, setProfileEdit] = useState(false);
  const [profileDraft, setProfileDraft] = useState({name:'', phone:'', email:'', district:'Chennai' as Exclude<District,'All'>});
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileType, setUploadFileType] = useState('');
  const [uploadPreview, setUploadPreview] = useState('');
  const [mediaType, setMediaType] = useState<'audio' | 'video'>('audio');
  const [commentDrafts, setCommentDrafts] = useState<Record<string,string>>({});
  const [reporterForm, setReporterForm] = useState({name:'',email:'',phone:'',city:'',reason:''});
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [mobileBilling, setMobileBilling] = useState<'monthly'|'yearly'>('monthly');

  const mediaStories = publishedNews.filter((n) => n.format === mediaType);
  const todayLocal = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; })();
  const calendarNews = selectedDate ? publishedNews.filter(n => n.publishedAt.slice(0,10) === selectedDate) : publishedNews;
  const myNews = newsItems.filter(n => n.authorPhone === currentUser?.phone || (n.source === 'citizen' && n.authorName === currentUser?.name));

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
      mediaDataUrl: mAttachment || undefined,
      attachmentName: mAttachment ? 'Mobile attachment' : undefined,
    });
    setMTitle('');
    setMBody('');
    setMAttachment('');
    setUploadFileName(''); setUploadFileType(''); setUploadPreview('');
    showToast(
      lang === 'ta'
        ? 'மொபைல் ஆப் வழியாக செய்தி அட்மினுக்கு அனுப்பப்பட்டது!'
        : 'Submitted from Mobile App to Super Admin Queue!'
    );
    setTab('myNews');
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
                  aria-label={lang === 'ta' ? 'அறிவிப்புகள்' : 'Notifications'}
                  onClick={() => currentUser ? setTab('notifications') : setAuthModalOpen(true)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700"
                >
                  <Bell className="h-4.5 w-4.5" />
                  {!!notifications?.filter(n => !n.read && (!currentUser || n.userId === currentUser.id)).length && (
                    <span className="absolute -right-1 -top-1 min-w-4 h-4 rounded-full bg-red-600 px-1 text-[9px] font-bold text-white flex items-center justify-center">
                      {notifications.filter(n => !n.read && (!currentUser || n.userId === currentUser.id)).length}
                    </span>
                  )}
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

                  <section className="rounded-2xl border border-stone-200 bg-white p-3.5 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2"><CalendarDays className="w-4 h-4 text-[#9A3412]"/><div><h3 className="text-sm font-bold text-stone-900">{lang === 'ta' ? 'செய்தி நாட்காட்டி' : 'News Calendar'}</h3><p className="text-[10px] text-stone-500">{lang === 'ta' ? 'இன்றைய மற்றும் முந்தைய செய்திகள்' : 'Today and previous dates only'}</p></div></div>
                      <span className="text-[10px] font-semibold rounded-full bg-[#F4F0E8] px-2.5 py-1 text-stone-700">{selectedDate || todayLocal}</span>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return <button key={key} type="button" onClick={()=>setSelectedDate(key===todayLocal?'':key)} className={`min-w-[52px] rounded-xl border px-2 py-2 text-center ${((selectedDate||todayLocal)===key)?'bg-stone-900 text-white border-stone-900':'bg-white text-stone-700 border-stone-200'}`}><span className="block text-[9px] uppercase">{d.toLocaleDateString(lang==='ta'?'ta-IN':'en-IN',{weekday:'short'})}</span><span className="block text-base font-bold">{d.getDate()}</span><span className="block text-[9px]">{d.toLocaleDateString('en-IN',{month:'short'})}</span></button>})}
                    </div>
                    <div className="flex items-center gap-2">
                      <input aria-label="Select past news date" type="date" max={todayLocal} value={selectedDate || todayLocal} onChange={e=>{if(e.target.value && e.target.value<=todayLocal)setSelectedDate(e.target.value===todayLocal?'':e.target.value);}} className="min-w-0 flex-1 border border-stone-200 rounded-xl px-3 py-2 text-xs bg-[#FBF9F5]"/>
                      <button type="button" onClick={()=>setSelectedDate('')} className="text-xs font-semibold text-[#9A3412] whitespace-nowrap">{lang==='ta'?'இன்று':'Today'}</button>
                    </div>
                  </section>
                  {/* Shared sponsor carousel: same component as the website */}
                  <SponsorCarousel compact />

                  {/* Mobile Feed Cards */}
                  <div className="space-y-3">
                    {calendarNews.map((item) => {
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
                          <div className="flex items-center gap-4 border-t border-stone-100 pt-2" onClick={e=>e.stopPropagation()}>
                            <button type="button" onClick={()=>{const liked=likedNewsIds.includes(item.id);setLikedNewsIds(v=>liked?v.filter(id=>id!==item.id):[...v,item.id]);updateNews(item.id,{likes:Math.max(0,(item.likes||0)+(liked?-1:1))});}} className={`inline-flex items-center gap-1 text-xs font-semibold ${likedNewsIds.includes(item.id)?'text-red-600':'text-stone-600'}`}><Heart className={`w-4 h-4 ${likedNewsIds.includes(item.id)?'fill-red-600 text-red-600':''}`}/> {item.likes || 0}</button>
                            <button type="button" onClick={()=>setCommentOpen(v=>({...v,[item.id]:!v[item.id]}))} className="inline-flex items-center gap-1 text-xs text-stone-600"><MessageCircle className="w-4 h-4"/> {item.comments?.length || 0} {lang==='ta'?'கருத்துகள்':'Comments'}</button>
                            <button type="button" onClick={()=>{const url=window.location.href; if(navigator.share) navigator.share({title:item.titleEn,text:item.summaryEn,url}); else {navigator.clipboard?.writeText(url);showToast(lang==='ta'?'App link நகலெடுக்கப்பட்டது':'App link copied');}}} className="text-xs text-stone-600"><Share2 className="w-4 h-4"/></button>
                          </div>
                          {commentOpen[item.id] && <div className="space-y-2 border-t border-stone-100 pt-2" onClick={e=>e.stopPropagation()}>
                            {(item.comments || []).map(c=><p key={c.id} className="text-[11px] text-stone-600"><b>{c.author}:</b> {c.text}</p>)}
                            <form className="flex gap-2" onSubmit={e=>{e.preventDefault();addNewsComment(item.id,commentDrafts[item.id] || '');setCommentDrafts(v=>({...v,[item.id]:''}));}}>
                              <input value={commentDrafts[item.id] || ''} onChange={e=>setCommentDrafts(v=>({...v,[item.id]:e.target.value}))} placeholder={lang==='ta'?'உங்கள் கருத்தை எழுதுங்கள்...':'Write a comment...'} className="min-w-0 flex-1 text-xs border border-stone-200 rounded-xl px-3 py-2"/>
                              <button type="submit" className="rounded-xl bg-stone-900 text-white px-3 text-xs">{lang==='ta'?'அனுப்பு':'Send'}</button>
                            </form>
                          </div>}
                        </article>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'media' && (
                <div className="space-y-3">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    {lang === 'ta' ? 'மீடியா செய்திகள்' : 'Media'}
                  </h2>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F4F0E8] p-1">
                    <button type="button" onClick={()=>setMediaType('audio')} className={`rounded-lg py-2 text-sm ${mediaType==='audio'?'bg-stone-900 text-white':'text-stone-700'}`}>Audio</button>
                    <button type="button" onClick={()=>setMediaType('video')} className={`rounded-lg py-2 text-sm ${mediaType==='video'?'bg-stone-900 text-white':'text-stone-700'}`}>Video</button>
                  </div>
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
                <section className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A3412]">Citizen Reporter</p>
                      <h2 className="mt-1 font-serif text-lg font-bold text-stone-900">{lang === 'ta' ? 'புதிய செய்தி பதிவு' : 'Submit a News Story'}</h2>
                    </div>
                    <button type="button" onClick={() => setTab('myNews')} className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-[11px] font-semibold text-stone-700">{lang === 'ta' ? 'என் செய்திகள்' : 'My News'}</button>
                  </div>
                  <div className="rounded-xl border border-[#d6c4b8] bg-[#F4F0E8] p-3 text-xs leading-5 text-[#7c2d12]">
                    {lang === 'ta' ? 'உங்கள் செய்தியை இங்கே பதிவு செய்யுங்கள். சூப்பர் அட்மின் சரிபார்த்து அனுமதித்த பிறகே அது பொதுச் செய்தி ஃபீடில் வெளியாகும். அதன் நிலையை My News பகுதியில் பார்க்கலாம்.' : 'Submit your local story here. It will appear in the public feed only after Super Admin review and approval. Track its status in My News.'}
                  </div>
                  <form onSubmit={handleMobileSubmit} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm">
                    <label className="block space-y-1"><span className="text-xs font-semibold text-stone-700">{lang === 'ta' ? 'மாவட்டம்' : 'District'}</span>
                      <select value={mDistrict} onChange={e => setMDistrict(e.target.value as Exclude<District, 'All'>)} className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm">
                        {DISTRICTS.filter(d => d.id !== 'All').map(d => <option key={d.id} value={d.id}>{lang === 'ta' ? d.labelTa : d.labelEn}</option>)}
                      </select>
                    </label>
                    <div><span className="mb-1.5 block text-xs font-semibold text-stone-700">{lang === 'ta' ? 'செய்தி வகை' : 'News format'}</span>
                      <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#F4F0E8] p-1">{(['text', 'photo', 'audio', 'video'] as const).map(fmt => <button key={fmt} type="button" onClick={() => setMFormat(fmt)} className={`rounded-lg py-2 text-[11px] font-semibold capitalize ${mFormat === fmt ? 'bg-[#9A3412] text-white shadow-sm' : 'text-stone-700'}`}>{fmt}</button>)}</div>
                    </div>
                    <label className="block space-y-1"><span className="text-xs font-semibold text-stone-700">{lang === 'ta' ? 'செய்தித் தலைப்பு *' : 'Headline *'}</span><input type="text" required value={mTitle} onChange={e => setMTitle(e.target.value)} placeholder={lang === 'ta' ? 'செய்தியின் தலைப்பை உள்ளிடவும்' : 'Enter news headline'} className="w-full min-h-[44px] rounded-xl border border-stone-300 px-3 text-sm"/></label>
                    <label className="block space-y-1"><span className="text-xs font-semibold text-stone-700">{lang === 'ta' ? 'முழு செய்தி விவரம் *' : 'Full news details *'}</span><textarea rows={5} required value={mBody} onChange={e => setMBody(e.target.value)} placeholder={lang === 'ta' ? 'எங்கே, எப்போது, என்ன நடந்தது என்பதை விவரிக்கவும்...' : 'Describe what happened, where and when...'} className="w-full rounded-xl border border-stone-300 p-3 text-sm"/></label>
                    <div className="space-y-2"><span className="block text-xs font-semibold text-stone-700">{lang === 'ta' ? 'புகைப்படம் / ஆடியோ / வீடியோ / ஆவணம் இணைக்கவும்' : 'Attach photo / audio / video / document'}</span>
                      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#c9b8aa] bg-[#FBF9F5] p-5 text-center transition hover:border-[#9A3412]">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-[#F4F0E8]"><Upload className="h-5 w-5 text-[#9A3412]"/></span>
                        <span className="text-xs font-bold text-stone-800">{lang === 'ta' ? 'கோப்பை தேர்வு செய்ய தட்டவும்' : 'Tap to choose a file'}</span>
                        <span className="text-[10px] text-stone-500">JPG, PNG, MP3, MP4, PDF, DOC</span>
                        <input type="file" accept="image/*,audio/*,video/*,.pdf,.doc,.docx" onChange={e => { const f = e.target.files?.[0]; if (!f) return; setUploadFileName(f.name); setUploadFileType(f.type || 'Document'); const reader = new FileReader(); reader.onload = () => { const data = typeof reader.result === 'string' ? reader.result : ''; setMAttachment(data); setUploadPreview(f.type.startsWith('image/') ? data : ''); }; reader.readAsDataURL(f); }} className="hidden"/>
                      </label>
                      {mAttachment && <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-2.5">{uploadPreview ? <img src={uploadPreview} alt="Selected attachment preview" className="h-14 w-14 rounded-lg object-cover"/> : <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-[#F4F0E8]"><FileText className="h-6 w-6 text-[#9A3412]"/></div>}<div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-stone-800">{uploadFileName}</p><p className="mt-1 text-[10px] text-stone-500">{uploadFileType || 'File attached'}</p></div><button type="button" onClick={() => { setMAttachment(''); setUploadFileName(''); setUploadFileType(''); setUploadPreview(''); }} className="rounded-lg px-2 py-1 text-[10px] font-bold text-red-600">{lang === 'ta' ? 'நீக்கு' : 'Remove'}</button></div>}
                    </div>
                    <button type="submit" disabled={!mTitle.trim() || !mBody.trim()} className="w-full min-h-[46px] rounded-xl bg-[#9A3412] px-4 text-sm font-bold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-40">{lang === 'ta' ? 'செய்தியை சமர்ப்பிக்கவும்' : 'Submit News for Review'}</button>
                  </form>
                </section>
              )}

              {tab === 'ads' && (
                <section className="space-y-3">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-stone-900">{lang === 'ta' ? 'விளம்பரங்கள்' : 'Advertisements'}</h2>
                    <p className="text-xs text-stone-500">{lang === 'ta' ? 'செயலில் உள்ள மற்றும் பட்டியலிடப்பட்ட அனைத்து விளம்பரங்களும்' : 'Browse all advertisements in the app'}</p>
                  </div>
                  {ads.length === 0 ? <p className="rounded-xl border bg-white p-4 text-sm text-stone-500">No advertisements available.</p> : ads.map(ad => (
                    <article key={ad.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                      {ad.mediaType === 'video' && ad.imageUrl ? <video src={ad.imageUrl} controls playsInline className="h-40 w-full object-cover"/> : ad.mediaType === 'text' ? <div className="flex min-h-36 items-center justify-center bg-[#FFF7E8] p-5 text-center font-serif text-lg font-bold text-amber-950">{lang === 'ta' ? ad.titleTa : ad.titleEn}</div> : ad.imageUrl ? <img src={ad.imageUrl} alt={ad.sponsorName} className="h-40 w-full object-cover"/> : null}
                      <div className="space-y-2 p-3">
                        <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-amber-800">{ad.sponsorName}</span><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${ad.activeInCarousel ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'}`}>{ad.activeInCarousel ? 'ACTIVE' : 'INACTIVE'}</span></div>
                        <h3 className="text-sm font-bold text-stone-900">{lang === 'ta' ? ad.titleTa : ad.titleEn}</h3>
                        <p className="text-xs text-stone-600">{lang === 'ta' ? ad.offerTa : ad.offerEn}</p>
                        <p className="text-[10px] text-stone-500">{ad.category} · {ad.location}</p>
                        {ad.contactPhone && <a className="inline-flex rounded-lg bg-stone-900 px-3 py-2 text-xs font-semibold text-white" href={`tel:${ad.contactPhone}`}>{lang === 'ta' ? 'தொடர்பு கொள்ள' : 'Contact Sponsor'}</a>}
                      </div>
                    </article>
                  ))}
                </section>
              )}
              {tab === 'notifications' && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between"><h2 className="font-serif text-lg font-bold text-stone-900">{lang === 'ta' ? 'அறிவிப்புகள்' : 'Notifications'}</h2><button type="button" onClick={() => setTab('feed')} className="text-xs font-semibold text-[#9A3412]">Back to Feed</button></div>
                  {!currentUser ? <button type="button" onClick={() => setAuthModalOpen(true)} className="w-full rounded-xl border bg-white p-4 text-sm">Sign in to view notifications</button> : notifications.filter(n => n.userId === currentUser.id).length === 0 ? <p className="rounded-xl border bg-white p-4 text-sm text-stone-500">No notifications yet.</p> : notifications.filter(n => n.userId === currentUser.id).map(n => <article key={n.id} className="rounded-xl border border-stone-200 bg-white p-3"><div className="flex items-start gap-2"><Bell className="mt-0.5 h-4 w-4 text-[#9A3412]"/><div><h3 className="text-sm font-semibold text-stone-900">{n.title}</h3><p className="mt-1 text-xs text-stone-600">{n.message}</p><p className="mt-2 text-[10px] text-stone-400">{n.date}</p></div></div></article>)}
                </section>
              )}
              {tab === 'myNews' && (
                <section className="space-y-3">
                  <div className="flex items-start justify-between gap-2"><div><h2 className="font-serif text-lg font-bold text-stone-900">{lang==='ta'?'என் செய்திகள்':'My News'}</h2><p className="text-xs text-stone-500">{lang==='ta'?'நீங்கள் அனுப்பிய செய்திகளின் நிலை மற்றும் சரிபார்ப்பு விவரம்':'Track submitted news, review status and verification details'}</p></div><button type="button" onClick={()=>setTab('upload')} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#9A3412] px-3 py-2.5 text-[11px] font-bold text-white shadow-sm"><Upload className="h-3.5 w-3.5"/>{lang==='ta'?'செய்தி பதிவு':'Submit News'}</button></div>
                  {myNews.length===0 && <div className="rounded-2xl border border-dashed p-6 text-center text-xs text-stone-500">{lang==='ta'?'இதுவரை செய்தி எதுவும் அனுப்பவில்லை':'You have not submitted any news yet.'}</div>}
                  {myNews.map(n=><article key={n.id} className="rounded-2xl border border-stone-200 bg-white p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold text-stone-900">{lang==='ta'?n.titleTa:n.titleEn}</h3><span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${n.status==='published'?'bg-emerald-50 text-emerald-700':n.status==='rejected'?'bg-red-50 text-red-700':'bg-amber-50 text-amber-700'}`}>{n.status.toUpperCase()}</span></div>
                    <p className="text-[11px] text-stone-500">{n.dateLabel} · {n.district} · {n.format.toUpperCase()}</p>
                    {n.status==='published' && <div className="rounded-xl bg-emerald-50 p-3 space-y-1"><p className="flex items-center gap-1 text-xs font-semibold text-emerald-800"><CircleCheck className="w-4 h-4"/> {lang==='ta'?'வெற்றிகரமாக வெளியிடப்பட்டது':'Published & verified'}</p><p className="text-xs text-emerald-800">{lang==='ta'?'சூப்பர் அட்மின் சரிபார்ப்பு முடிந்தது':'Super Admin verification complete'} · {lang==='ta'?'வெகுமதி':'Reward'}: ₹{n.rewardAmount||0}</p></div>}
                    {n.status==='pending' && <p className="flex items-center gap-1 text-xs text-amber-700"><Clock3 className="w-4 h-4"/> {lang==='ta'?'சூப்பர் அட்மின் சரிபார்ப்பில் உள்ளது':'Waiting for Super Admin review'}</p>}
                    {n.status==='rejected' && <div className="rounded-xl bg-red-50 p-3"><p className="flex items-center gap-1 text-xs font-semibold text-red-700"><XCircle className="w-4 h-4"/> {lang==='ta'?'நிராகரிக்கப்பட்டது':'Rejected'}</p><p className="text-xs text-red-700 mt-1">{lang==='ta'?'காரணம்':'Reason'}: {n.rejectionReason || (lang==='ta'?'காரணம் வழங்கப்படவில்லை':'No reason provided')}</p></div>}
                  </article>)}
                </section>
              )}
              {tab === 'wallet' && (
                <section className="space-y-3">
                  <button type="button" onClick={()=>setTab('profile')} className="text-xs text-[#9A3412] flex items-center gap-1"><ChevronLeft className="w-4 h-4"/> Profile</button>
                  <div className="rounded-2xl bg-stone-900 text-white p-4"><p className="text-xs opacity-75">Wallet balance</p><p className="text-3xl font-bold">₹{currentUser?.walletBalance || 0}</p></div>
                  <input type="number" min="1" value={withdrawAmount} onChange={e=>setWithdrawAmount(e.target.value)} placeholder="Withdrawal amount" className="w-full border rounded-lg p-3 text-sm"/>
                  <button type="button" onClick={()=>{withdrawWallet(Number(withdrawAmount));setWithdrawAmount('');}} className="w-full rounded-lg bg-stone-900 text-white py-3 text-sm">Request withdrawal</button>
                  <p className="text-xs text-stone-500">Published news rewards are credited after Super Admin approval. Withdrawal requests remain pending until processed.</p>
                </section>
              )}
              {tab === 'profile' && (
                <section className="space-y-3">
                  <h2 className="font-serif text-lg font-bold text-stone-900">{lang==='ta'?'என் சுயவிவரம்':'My Profile'}</h2>
                  {!currentUser ? <div className="rounded-2xl border p-4 text-center space-y-2"><p className="text-sm">Please sign in to view your profile.</p><button type="button" onClick={()=>setAuthModalOpen(true)} className="rounded-xl bg-stone-900 px-4 py-2 text-xs text-white">Sign in</button></div> : <>
                    <div className="rounded-2xl border border-stone-200 bg-white p-4 flex items-center gap-3"><div className="w-12 h-12 rounded-full bg-[#F4F0E8] flex items-center justify-center"><UserRound className="w-6 h-6 text-[#9A3412]"/></div><div className="min-w-0 flex-1"><p className="font-bold text-stone-900">{currentUser.name}</p><p className="text-xs text-stone-500">{currentUser.role==='reporter'?'Verified Reporter':'Customer'} · {currentUser.phone}</p></div><button type="button" onClick={()=>{setProfileDraft({name:currentUser.name,phone:currentUser.phone,email:currentUser.email,district:currentUser.district});setProfileEdit(v=>!v);}} className="text-xs font-semibold text-[#9A3412] flex items-center gap-1"><Pencil className="w-3.5 h-3.5"/> Edit</button></div>
                    {profileEdit && <form className="rounded-xl border p-3 space-y-2" onSubmit={e=>{e.preventDefault();updateUserProfile(currentUser.id,profileDraft);setProfileEdit(false);showToast('Profile updated');}}>{(['name','phone','email'] as const).map(k=><input key={k} required value={profileDraft[k]} onChange={e=>setProfileDraft(v=>({...v,[k]:e.target.value}))} placeholder={k} className="w-full border rounded-lg p-2 text-sm"/>)}<select value={profileDraft.district} onChange={e=>setProfileDraft(v=>({...v,district:e.target.value as Exclude<District,'All'>}))} className="w-full border rounded-lg p-2 text-sm">{DISTRICTS.filter(d=>d.id!=='All').map(d=><option key={d.id} value={d.id}>{d.labelEn}</option>)}</select><button className="w-full rounded-lg bg-stone-900 text-white py-2 text-xs">Save Profile</button></form>}
                    <div className="space-y-2">
                      {[{id:'plans' as const,icon:CreditCard,title:'Plans & Subscription',desc:'Monthly / Yearly plans and benefits'},{id:'wallet' as const,icon:Wallet,title:'Wallet',desc:`Available balance ₹${currentUser.walletBalance||0}`},{id:'enquiry' as const,icon:Newspaper,title:'Reporter Enquiry',desc:'Apply to become a verified reporter'},{id:'settings' as const,icon:Settings,title:'Settings',desc:'App preferences and account settings'}].map(item=>{const Icon=item.icon;return <button key={item.id} type="button" onClick={()=>setTab(item.id)} className="w-full rounded-xl border border-stone-200 bg-white p-3 flex items-center gap-3 text-left"><Icon className="w-5 h-5 text-[#9A3412]"/><span className="min-w-0 flex-1"><b className="block text-xs text-stone-900">{item.title}</b><small className="text-[10px] text-stone-500">{item.desc}</small></span><ArrowRight className="w-4 h-4 text-stone-400"/></button>})}
                    </div>
                    {notifications?.length>0 && <div className="rounded-xl border p-3"><b className="text-sm">Notifications</b>{notifications.slice(0,5).map(n=><p key={n.id} className="text-xs py-2 border-b">{n.title}: {n.message}</p>)}</div>}
                  </>}
                </section>
              )}
              {tab === 'enquiry' && (
                <section className="space-y-3"><button type="button" onClick={()=>setTab('profile')} className="text-xs text-[#9A3412] flex items-center gap-1"><ChevronLeft className="w-4 h-4"/> Profile</button><h2 className="font-serif text-lg font-bold">Reporter Enquiry</h2>
                  {currentUser?.role==='reporter'?<p className="text-sm text-emerald-700">Your reporter account is verified.</p>:<form className="space-y-2 border rounded-xl p-3" onSubmit={e=>{e.preventDefault();submitReporterEnquiry(reporterForm);showToast('Reporter enquiry submitted');}}><p className="text-xs text-stone-500">Submit your details to apply as a reporter.</p>{(['name','email','phone','city','reason'] as const).map(k=><input key={k} required value={reporterForm[k]} onChange={e=>setReporterForm(v=>({...v,[k]:e.target.value}))} placeholder={k==='reason'?'Why do you want to become a reporter?':k} className="w-full border rounded-lg p-2 text-sm"/>)}<button className="w-full bg-stone-900 text-white rounded-lg py-2 text-sm">Submit enquiry</button></form>}
                  {reporterEnquiries?.filter(e=>e.userId===currentUser?.id).map(e=><div key={e.id} className="text-xs text-stone-600 space-y-2 border rounded-xl p-3"><p>Application status: <b>{e.status}</b>. {e.requestedDocuments||''}</p>{e.status==='Documents Required' && <label className="block">Upload requested documents<input type="file" accept="image/*,.pdf" onChange={ev=>{const f=ev.target.files?.[0];if(!f)return;const rd=new FileReader();rd.onload=()=>updateReporterEnquiry(e.id,{uploadedDocuments:typeof rd.result==='string'?rd.result:f.name,status:'Pending'});rd.readAsDataURL(f);}} className="mt-1 w-full"/></label>}</div>)}
                </section>
              )}
               {tab === 'settings' && <section className="space-y-3"><button type="button" onClick={()=>setTab('profile')} className="text-xs text-[#9A3412] flex items-center gap-1"><ChevronLeft className="w-4 h-4"/> Profile</button><h2 className="font-serif text-lg font-bold">Settings</h2><div className="rounded-xl border p-3 space-y-3"><button type="button" onClick={()=>setTab('upload')} className="w-full flex items-center gap-3 text-left text-sm"><PenSquare className="h-4 w-4 text-[#9A3412]"/> News Upload <ArrowRight className="ml-auto h-4 w-4"/></button><div className="border-t border-stone-100"/><button type="button" onClick={()=>setLang(lang==='ta'?'en':'ta')} className="w-full text-left text-sm">Language: {lang==='ta'?'தமிழ்':'English'} <span className="float-right text-[#9A3412]">Change</span></button><button type="button" onClick={()=>setAuthModalOpen(true)} className="w-full text-left text-sm">Account / Sign in <span className="float-right text-[#9A3412]">Open</span></button></div></section>}
              {tab === 'plans' && (
                <div className="space-y-3">
                  <button type="button" onClick={()=>setTab('profile')} className="text-xs text-[#9A3412] flex items-center gap-1"><ChevronLeft className="w-4 h-4"/> Profile</button>
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    {lang === 'ta' ? 'மொபைல் சந்தா திட்டங்கள்' : 'Mobile App Subscriptions'}
                  </h2>
                  <p className="text-xs text-stone-600">
                    {lang === 'ta'
                      ? 'இலவசம்: தினம் 3 செய்திகள் மட்டுமே. கட்டணத் திட்டங்களில் அனைத்தையும் அணுகலாம்.'
                      : 'Free tier includes 3 daily stories. Pick a paid tier below:'}
                  </p>
                  <div className="grid grid-cols-2 gap-2 bg-[#F4F0E8] p-1 rounded-lg">
                    <button type="button" onClick={()=>setMobileBilling('monthly')} className={`py-2 rounded-md text-xs ${mobileBilling==='monthly'?'bg-stone-900 text-white':'text-stone-700'}`}>Monthly</button>
                    <button type="button" onClick={()=>setMobileBilling('yearly')} className={`py-2 rounded-md text-xs ${mobileBilling==='yearly'?'bg-stone-900 text-white':'text-stone-700'}`}>Yearly</button>
                  </div>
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
                            ₹{mobileBilling === 'yearly' ? plan.priceMonthly * 12 : plan.priceMonthly}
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
                            upgradeUserPlan(currentUser.id, plan.id, `Mobile UPI (${mobileBilling})`, mobileBilling === 'yearly' ? plan.priceMonthly * 12 : plan.priceMonthly);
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
            <div className="h-[62px] bg-white/95 backdrop-blur-md border-t border-stone-200 grid grid-cols-5 items-center shrink-0">
              {([
                {id:'feed' as const,icon:Newspaper,labelTa:'Feed',labelEn:'Feed'},
                {id:'media' as const,icon:Volume2,labelTa:'Media',labelEn:'Media'},
                {id:'ads' as const,icon:Megaphone,labelTa:'Ads',labelEn:'Ads'},
                {id:'myNews' as const,icon:FileText,labelTa:'My News',labelEn:'My News'},
                {id:'profile' as const,icon:UserRound,labelTa:'Profile',labelEn:'Profile'},
              ]).map(item=>{const Icon=item.icon;const active=tab===item.id;return <button key={item.id} type="button" onClick={()=>setTab(item.id)} className={`min-h-[48px] flex flex-col items-center justify-center ${active?'text-[#9A3412]':'text-stone-500'}`}><Icon className="w-5 h-5"/><span className="text-[10px] font-semibold mt-0.5">{lang==='ta'?item.labelTa:item.labelEn}</span></button>;})}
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
                onClick={() => setView('website')}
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
