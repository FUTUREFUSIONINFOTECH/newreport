import React, { useMemo, useState } from 'react';
import {
  Bell, Newspaper, Volume2, Megaphone, FileText, UserRound, Settings,
  PenSquare, CreditCard, Wallet, ArrowLeft, ArrowRight, Film, Image as ImageIcon,
  Heart, MessageCircle, Share2, Search, CalendarDays, MapPin, PlayCircle,
  Edit3, LogOut, Send, CheckCircle2, Clock3, X, Languages, UploadCloud
} from 'lucide-react';
import { useNewsApp } from '../context/NewsAppContext';
import { SponsorCarousel } from './SponsorCarousel';
import { CitizenSubmitView } from './CitizenSubmitView';
import { SubscriptionPlansView } from './SubscriptionPlansView';
import { NewsItem } from '../types/news';

type WebTab = 'feed' | 'media' | 'ads' | 'myNews' | 'profile' | 'notifications';
type ProfilePage = 'home' | 'edit' | 'settings' | 'upload' | 'plans' | 'wallet' | 'enquiry';

const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
const dateMatches = (label: string, selected: string) => {
  if (!selected) return true;
  const d = new Date(label);
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0,10) === selected;
  return label.includes(selected.split('-').reverse().join('/')) || label.includes(selected);
};

export const WebsiteCustomerApp: React.FC = () => {
  const {
    lang, setLang, currentUser, setAuthModalOpen, publishedNews, newsItems,
    ads, notifications, setSelectedNewsId, addNewsLike, addNewsComment, updateNews,
    updateUserProfile, submitReporterEnquiry, withdrawWallet, showToast, signOut
  } = useNewsApp();
  const [tab, setTab] = useState<WebTab>('feed');
  const [profilePage, setProfilePage] = useState<ProfilePage>('home');
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('All');
  const [format, setFormat] = useState('all');
  const [date, setDate] = useState('');
  const [liked, setLiked] = useState<string[]>([]);
  const [commentOpen, setCommentOpen] = useState<string[]>([]);
  const [commentText, setCommentText] = useState<Record<string,string>>({});
  const [editForm, setEditForm] = useState({name:'',phone:'',email:'',district:''});
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [enquiry, setEnquiry] = useState({name:'',email:'',phone:'',city:'',reason:''});

  const mine = newsItems.filter(n => n.authorPhone === currentUser?.phone || (n.source === 'citizen' && n.authorName === currentUser?.name));
  const media = publishedNews.filter(n => n.format === 'audio' || n.format === 'video');
  const unread = notifications.filter(n => !n.read && (!currentUser || n.userId === currentUser.id)).length;
  const filtered = useMemo(() => publishedNews.filter(n => {
    const q=search.trim().toLowerCase();
    const text=`${n.titleTa} ${n.titleEn} ${n.summaryTa} ${n.summaryEn} ${n.district}`.toLowerCase();
    return (!q || text.includes(q)) && (district==='All' || n.district===district) &&
      (format==='all' || n.format===format) && dateMatches(n.dateLabel,date);
  }), [publishedNews,search,district,format,date]);

  const goProfilePage = (page: ProfilePage) => {
    if (!currentUser) { setAuthModalOpen(true); return; }
    if (page === 'edit') setEditForm({name:currentUser.name,phone:currentUser.phone,email:currentUser.email,district:currentUser.district});
    if (page === 'enquiry') setEnquiry({name:currentUser.name,email:currentUser.email,phone:currentUser.phone,city:currentUser.district,reason:''});
    setTab('profile'); setProfilePage(page);
  };
  const nav = [
    { id: 'feed' as const, label: lang==='ta'?'செய்திகள்':'News Feed', icon: Newspaper },
    { id: 'media' as const, label: lang==='ta'?'மீடியா':'Media', icon: Volume2 },
    { id: 'ads' as const, label: lang==='ta'?'விளம்பரங்கள்':'Ads', icon: Megaphone },
    { id: 'myNews' as const, label: lang==='ta'?'என் செய்திகள்':'My News', icon: FileText },
    { id: 'profile' as const, label: lang==='ta'?'என் சுயவிவரம்':'My Profile', icon: UserRound },
  ];
  const toggleLike = (n: NewsItem) => {
    const already=liked.includes(n.id);
    if (already) updateNews(n.id,{likes:Math.max(0,(n.likes||0)-1)});
    else addNewsLike(n.id);
    setLiked(prev=>already?prev.filter(x=>x!==n.id):[...prev,n.id]);
  };
  const shareNews = async (n: NewsItem) => {
    const title=lang==='ta'?n.titleTa:n.titleEn;
    const url=window.location.href;
    try {
      if (navigator.share) await navigator.share({title,text:title,url});
      else { await navigator.clipboard.writeText(`${title} ${url}`); showToast(lang==='ta'?'செய்தி இணைப்பு நகலெடுக்கப்பட்டது':'Story link copied'); }
    } catch { /* user cancelled share */ }
  };
  const renderNewsCard = (n: NewsItem, featured=false) => {
    const title=lang==='ta'?n.titleTa:n.titleEn;
    const summary=lang==='ta'?n.summaryTa:n.summaryEn;
    const isLiked=liked.includes(n.id);
    const isOpen=commentOpen.includes(n.id);
    return <article key={n.id} className={`group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,.05)] transition hover:-translate-y-0.5 hover:shadow-lg ${featured?'lg:grid lg:grid-cols-[1.05fr_.95fr]':''}`}>
      <button type="button" onClick={()=>setSelectedNewsId(n.id)} className={`relative block w-full overflow-hidden bg-slate-100 text-left ${featured?'h-64 lg:h-full lg:min-h-[330px]':'h-52'}`}>
        {(n.mediaDataUrl && n.format==='photo') || n.imageUrl ? <img src={n.mediaDataUrl && n.format==='photo'?n.mediaDataUrl:n.imageUrl} alt={title} loading="lazy" onError={e=>{e.currentTarget.style.display='none';}} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.025]"/> :
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#fbf1ec] via-slate-100 to-amber-50 text-slate-400"><Newspaper className="h-10 w-10"/><span className="text-xs font-semibold tracking-wide">{n.district} · NAMMA OORU</span></div>}
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#87381f] shadow">{n.district}</span>
        {n.format==='video' && <span className="absolute inset-0 grid place-items-center"><PlayCircle className="h-14 w-14 text-white drop-shadow-lg"/></span>}
      </button>
      <div className="flex min-w-0 flex-col p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500"><span>{n.dateLabel}</span><span>•</span><span className="uppercase tracking-wide">{n.format}</span><span className="ml-auto rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{n.authorName}</span></div>
        <button type="button" onClick={()=>setSelectedNewsId(n.id)} className="text-left"><h3 className={`${featured?'text-2xl sm:text-3xl':'text-xl'} font-bold leading-tight tracking-tight text-slate-900 hover:text-[#87381f]`}>{title}</h3><p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{summary}</p></button>
        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={()=>toggleLike(n)} className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold transition ${isLiked?'bg-rose-50 text-rose-600':'text-slate-600 hover:bg-slate-50'}`}><Heart className={`h-4 w-4 ${isLiked?'fill-rose-600 text-rose-600':''}`}/>{n.likes||0} {lang==='ta'?'விருப்பங்கள்':'Likes'}</button>
            <button type="button" onClick={()=>setCommentOpen(p=>isOpen?p.filter(x=>x!==n.id):[...p,n.id])} className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"><MessageCircle className="h-4 w-4"/>{n.comments?.length||0} {lang==='ta'?'கருத்துகள்':'Comments'}</button>
            <button type="button" onClick={()=>shareNews(n)} className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"><Share2 className="h-4 w-4"/>{lang==='ta'?'பகிர்':'Share'}</button>
            <button type="button" onClick={()=>setSelectedNewsId(n.id)} className="ml-auto inline-flex items-center gap-1 px-2 py-2 text-xs font-bold text-[#87381f]">{lang==='ta'?'முழுச் செய்தி':'Read story'} <ArrowRight className="h-4 w-4"/></button>
          </div>
          {isOpen && <div className="mt-3 rounded-xl bg-slate-50 p-3">
            {(n.comments||[]).map(c=><div key={c.id} className="mb-2 text-xs"><b className="text-slate-800">{c.author}</b><p className="mt-0.5 text-slate-600">{c.text}</p></div>)}
            <form onSubmit={e=>{e.preventDefault();const value=commentText[n.id]||'';if(value.trim()){addNewsComment(n.id,value);setCommentText(p=>({...p,[n.id]:''}));}}} className="flex gap-2">
              <input value={commentText[n.id]||''} onChange={e=>setCommentText(p=>({...p,[n.id]:e.target.value}))} placeholder={lang==='ta'?'கருத்தை எழுதுங்கள்...':'Write a comment...'} className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#a84b2b]"/>
              <button className="rounded-lg bg-[#963f23] px-3 text-white"><Send className="h-4 w-4"/></button>
            </form>
          </div>}
        </div>
      </div>
    </article>;
  };

  return <main className="website-app min-h-[760px] bg-[#f5f7f6] text-slate-900">
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 lg:px-10">
        <div className="flex min-w-0 items-center gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#87381f] text-white shadow"><Newspaper className="h-6 w-6"/></div><div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#87381f]">NAMMA OORU NEWS</p><h1 className="text-lg font-extrabold tracking-tight sm:text-xl">{lang==='ta'?'உங்கள் ஊர் · உங்கள் செய்திகள்':'Your Town. Your News.'}</h1></div></div>
        <div className="flex items-center gap-2"><button type="button" onClick={()=>setLang(lang==='ta'?'en':'ta')} className="hidden rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:inline-flex"><Languages className="mr-2 h-4 w-4"/>{lang==='ta'?'English':'தமிழ்'}</button><button type="button" onClick={()=>setTab('notifications')} aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"><Bell className="h-5 w-5"/>{unread>0&&<span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{unread}</span>}</button><button type="button" onClick={()=>setAuthModalOpen(true)} className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-[#87381f]">{currentUser?(lang==='ta'?'கணக்கு':'Account'):(lang==='ta'?'உள்நுழை':'Sign in')}</button></div>
      </div>
      <nav className="mx-auto flex max-w-[1440px] gap-2 overflow-x-auto px-4 pb-3 lg:px-10" aria-label="Website navigation">{nav.map(item=>{const Icon=item.icon;return <button key={item.id} type="button" onClick={()=>{setTab(item.id);if(item.id==='profile')setProfilePage('home');}} className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${tab===item.id?'bg-[#87381f] text-white shadow':'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}><Icon className="h-4 w-4"/>{item.label}</button>;})}</nav>
    </header>

    <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-10">
      {tab==='feed'&&<div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_310px]">
        <section className="min-w-0 space-y-6">
          <div className="rounded-2xl bg-gradient-to-r from-[#552316] via-[#6f2d1b] to-[#a94d2d] p-6 text-white shadow-lg sm:p-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#edc8b8]">{lang==='ta'?'தமிழ்நாடு · உள்ளூர் பதிப்பு':'TAMIL NADU · LOCAL EDITION'}</p><div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{lang==='ta'?'இன்றைய முக்கிய செய்திகள்':'Top Stories Today'}</h2><p className="mt-2 text-sm text-[#f4dfd5]">{lang==='ta'?'உங்கள் மாவட்டத்தின் நம்பகமான செய்திகள்':'Trusted updates from your district'}</p></div><span className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold">{filtered.length} {lang==='ta'?'செய்திகள்':'Stories'}</span></div></div>
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="grid gap-3 md:grid-cols-[1fr_auto_auto]"><label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={lang==='ta'?'செய்திகளைத் தேடுங்கள்':'Search news, district...'} className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm outline-none focus:border-[#963f23]"/></label><label className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs text-slate-500"><MapPin className="h-4 w-4"/><select value={district} onChange={e=>setDistrict(e.target.value)} className="bg-transparent font-semibold text-slate-700 outline-none"><option>All</option>{['Chennai','Madurai','Coimbatore','Trichy','Salem','Tirunelveli'].map(d=><option key={d}>{d}</option>)}</select></label><label className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs text-slate-500"><CalendarDays className="h-4 w-4"/><input type="date" value={date} max={todayLocal()} onChange={e=>setDate(e.target.value)} className="w-full bg-transparent font-semibold text-slate-700 outline-none"/></label></div><div className="flex flex-wrap gap-2">{['all','text','photo','audio','video'].map(f=><button key={f} onClick={()=>setFormat(f)} className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${format===f?'bg-[#87381f] text-white':'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{f==='all'?'All formats':f}</button>)}{(date||search||district!=='All'||format!=='all')&&<button onClick={()=>{setDate('');setSearch('');setDistrict('All');setFormat('all');}} className="ml-auto text-xs font-bold text-rose-600">Clear filters</button>}</div></div>
          {filtered.length===0?<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">No stories match these filters.</div>:<div className="space-y-6">{filtered.map((n,i)=>renderNewsCard(n,i===0))}</div>}
        </section>
        <aside className="space-y-5"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="font-extrabold">Sponsored</h3><div className="mt-4"><SponsorCarousel/></div></div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="font-extrabold">{lang==='ta'?'உங்கள் செய்தியை அனுப்புங்கள்':'Have a local story?'}</h3><p className="mt-2 text-sm leading-6 text-slate-500">Share verified updates from your neighbourhood with our editorial team.</p><button onClick={()=>goProfilePage('upload')} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#87381f] px-4 py-3 text-sm font-bold text-white"><UploadCloud className="h-4 w-4"/>Upload News</button></div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="font-extrabold">District coverage</h3><div className="mt-3 flex flex-wrap gap-2">{['Chennai','Madurai','Coimbatore','Trichy','Salem','Tirunelveli'].map(x=><button key={x} onClick={()=>setDistrict(x)} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-[#fbf1ec] hover:text-[#87381f]">{x}</button>)}</div></div></aside>
      </div>}

      {tab==='media'&&<section className="space-y-6"><div className="rounded-2xl bg-slate-900 p-7 text-white"><p className="text-xs font-bold uppercase tracking-widest text-[#dfaa93]">Watch & Listen</p><h2 className="mt-2 text-3xl font-extrabold">{lang==='ta'?'ஆடியோ & வீடியோ செய்திகள்':'Media Centre'}</h2><p className="mt-2 text-sm text-slate-300">{media.length} media stories</p></div><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{media.map(n=><article key={n.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><button onClick={()=>setSelectedNewsId(n.id)} className="relative block h-52 w-full bg-slate-100">{n.imageUrl||n.mediaDataUrl?<img src={n.mediaDataUrl||n.imageUrl} alt="" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-[#87381f]">{n.format==='audio'?<Volume2 className="h-12 w-12"/>:<Film className="h-12 w-12"/>}</div>}<span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-[10px] font-extrabold uppercase">{n.format}</span></button><div className="p-5"><h3 className="font-bold">{lang==='ta'?n.titleTa:n.titleEn}</h3><p className="mt-2 text-xs text-slate-500">{n.district} · {n.dateLabel}</p><button onClick={()=>setSelectedNewsId(n.id)} className="mt-4 text-sm font-bold text-[#87381f]">Play / Read →</button></div></article>)}</div></section>}

      {tab==='ads'&&<section className="space-y-6"><div className="rounded-2xl bg-gradient-to-r from-amber-800 to-orange-600 p-7 text-white"><p className="text-xs font-bold uppercase tracking-widest text-amber-100">Local Business Partners</p><h2 className="mt-2 text-3xl font-extrabold">{lang==='ta'?'விளம்பரங்கள் & ஸ்பான்சர்கள்':'Ads & Sponsors'}</h2><p className="mt-2 text-sm text-amber-50">Discover offers from businesses around your town.</p></div><SponsorCarousel/><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{ads.map(ad=><article key={ad.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">{ad.mediaType==='video'&&ad.imageUrl?<video src={ad.imageUrl} controls className="h-48 w-full object-cover"/>:ad.mediaType==='text'?<div className="flex h-48 items-center justify-center bg-amber-50 p-6 text-center text-xl font-extrabold">{lang==='ta'?ad.titleTa:ad.titleEn}</div>:ad.imageUrl?<img src={ad.imageUrl} alt={ad.sponsorName} loading="lazy" className="h-48 w-full object-cover"/>:<div className="grid h-48 place-items-center bg-amber-50"><ImageIcon className="h-12 w-12 text-amber-700"/></div>}<div className="p-5"><div className="flex items-center justify-between gap-2"><b className="text-sm text-amber-800">{ad.sponsorName}</b><span className={`rounded-full px-2 py-1 text-[10px] font-extrabold ${ad.activeInCarousel?'bg-[#fbf1ec] text-[#963f23]':'bg-slate-100 text-slate-500'}`}>{ad.activeInCarousel?'ACTIVE':'INACTIVE'}</span></div><h3 className="mt-2 font-bold">{lang==='ta'?ad.titleTa:ad.titleEn}</h3><p className="mt-2 text-sm text-slate-600">{lang==='ta'?ad.offerTa:ad.offerEn}</p><p className="mt-3 text-xs text-slate-500">{ad.category} · {ad.location}</p>{ad.contactPhone&&<a href={`tel:${ad.contactPhone}`} className="mt-4 inline-flex rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white">Contact sponsor</a>}</div></article>)}</div></section>}

      {tab==='myNews'&&<section className="mx-auto max-w-5xl space-y-5"><div className="rounded-2xl bg-indigo-950 p-7 text-white"><p className="text-xs font-bold uppercase tracking-widest text-indigo-200">Contributor Studio</p><h2 className="mt-2 text-3xl font-extrabold">My News</h2><p className="mt-2 text-sm text-indigo-100">Track review, publication and reward status of your submissions.</p></div>{!currentUser?<button onClick={()=>setAuthModalOpen(true)} className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">Sign in to view your news</button>:mine.length===0?<div className="rounded-2xl border border-dashed bg-white p-12 text-center text-slate-500">You have not submitted any news yet.</div>:mine.map(n=><article key={n.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-extrabold">{lang==='ta'?n.titleTa:n.titleEn}</h3><span className={`rounded-full px-3 py-1 text-[10px] font-extrabold uppercase ${n.status==='published'?'bg-[#fbf1ec] text-[#963f23]':n.status==='rejected'?'bg-rose-50 text-rose-700':'bg-amber-50 text-amber-700'}`}>{n.status}</span></div><p className="mt-2 text-xs text-slate-500">{n.dateLabel} · {n.district} · {n.format}</p>{n.status==='published'&&<div className="mt-4 flex items-center gap-3 rounded-xl bg-[#fbf1ec] p-4 text-sm text-[#6f2d1b]"><CheckCircle2 className="h-5 w-5"/><div><b>Verified & Published</b><p>Reward: ₹{n.rewardAmount||0}</p></div></div>}{n.status==='rejected'&&<div className="mt-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-800"><b>Rejection reason</b><p className="mt-1">{n.rejectionReason||'No reason provided'}</p></div>}{n.status==='pending'&&<p className="mt-4 flex items-center gap-2 text-sm text-amber-700"><Clock3 className="h-4 w-4"/>Under editorial review</p>}</article>)}</section>}

      {tab==='notifications'&&<section className="mx-auto max-w-4xl space-y-4"><h2 className="text-3xl font-extrabold">Notifications</h2>{!currentUser?<button onClick={()=>setAuthModalOpen(true)} className="rounded-xl bg-slate-900 px-4 py-3 text-white">Sign in to view notifications</button>:notifications.filter(n=>n.userId===currentUser.id).map(n=><article key={n.id} className="rounded-xl border border-slate-200 bg-white p-5"><b>{n.title}</b><p className="mt-1 text-sm text-slate-600">{n.message}</p><p className="mt-2 text-xs text-slate-400">{n.date}</p></article>)}</section>}

      {tab==='profile'&&<section className="mx-auto max-w-5xl space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#87381f]">Account Centre</p><h2 className="mt-1 text-3xl font-extrabold">{profilePage==='home'?'My Profile':profilePage==='edit'?'Edit Profile':profilePage==='plans'?'Plans & Subscription':profilePage==='wallet'?'My Wallet':profilePage==='enquiry'?'Reporter Enquiry':profilePage==='upload'?'Upload News':'Settings'}</h2></div>{profilePage!=='home'&&<button onClick={()=>setProfilePage('home')} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold"><ArrowLeft className="h-4 w-4"/>Back to profile</button>}</div>
        {profilePage==='home'&&(!currentUser?<div className="rounded-2xl bg-white p-8 text-center shadow-sm"><UserRound className="mx-auto h-10 w-10 text-[#87381f]"/><p className="mt-3 font-bold">Sign in to view your profile</p><button onClick={()=>setAuthModalOpen(true)} className="mt-4 rounded-xl bg-[#87381f] px-5 py-3 text-sm font-bold text-white">Sign in</button></div>:<><div className="rounded-3xl bg-gradient-to-r from-slate-950 to-[#6f2d1b] p-7 text-white shadow-lg"><div className="flex flex-wrap items-center gap-5"><div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/15"><UserRound className="h-8 w-8"/></div><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-widest text-[#edc8b8]">Signed in account</p><h3 className="mt-1 text-2xl font-extrabold">{currentUser.name}</h3><p className="mt-1 text-sm text-slate-300">{currentUser.email} · {currentUser.phone}</p><p className="mt-1 text-xs text-[#edc8b8]">{currentUser.district} · {currentUser.planTier.toUpperCase()} PLAN</p></div><button onClick={()=>goProfilePage('edit')} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-slate-900"><Edit3 className="h-4 w-4"/>Edit profile</button></div></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[{id:'plans' as const,icon:CreditCard,label:'Plans & Subscriptions',desc:'Compare monthly and yearly plans'},{id:'wallet' as const,icon:Wallet,label:'Wallet',desc:`Balance ₹${currentUser.walletBalance||0}`},{id:'enquiry' as const,icon:FileText,label:'Reporter Enquiry',desc:'Apply to become a reporter'},{id:'upload' as const,icon:PenSquare,label:'News Upload',desc:'Submit a local news story'},{id:'settings' as const,icon:Settings,label:'Settings',desc:'Language and account preferences'}].map(x=>{const Icon=x.icon;return <button key={x.id} onClick={()=>goProfilePage(x.id)} className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#dfaa93] hover:shadow-md"><Icon className="h-6 w-6 text-[#87381f]"/><b className="mt-4 block text-sm">{x.label}</b><span className="mt-1 block text-xs leading-5 text-slate-500">{x.desc}</span><span className="mt-4 flex items-center text-xs font-bold text-[#87381f]">Open <ArrowRight className="ml-1 h-4 w-4"/></span></button>})}</div></>)}
        {profilePage==='edit'&&currentUser&&<form onSubmit={e=>{e.preventDefault();updateUserProfile(currentUser.id,{...editForm,district:editForm.district as typeof currentUser.district});showToast('Profile updated');setProfilePage('home');}} className="grid gap-4 rounded-2xl border bg-white p-6 sm:grid-cols-2"><label className="text-xs font-bold">Full name<input required value={editForm.name} onChange={e=>setEditForm({...editForm,name:e.target.value})} className="mt-2 h-11 w-full rounded-lg border px-3 text-sm"/></label><label className="text-xs font-bold">Phone<input required value={editForm.phone} onChange={e=>setEditForm({...editForm,phone:e.target.value})} className="mt-2 h-11 w-full rounded-lg border px-3 text-sm"/></label><label className="text-xs font-bold">Email<input required type="email" value={editForm.email} onChange={e=>setEditForm({...editForm,email:e.target.value})} className="mt-2 h-11 w-full rounded-lg border px-3 text-sm"/></label><label className="text-xs font-bold">District<select value={editForm.district} onChange={e=>setEditForm({...editForm,district:e.target.value})} className="mt-2 h-11 w-full rounded-lg border px-3 text-sm">{['Chennai','Madurai','Coimbatore','Trichy','Salem','Tirunelveli'].map(x=><option key={x}>{x}</option>)}</select></label><button className="rounded-xl bg-[#87381f] px-5 py-3 text-sm font-bold text-white sm:col-span-2">Save profile</button></form>}
        {profilePage==='settings'&&<div className="divide-y rounded-2xl border bg-white p-5"><button onClick={()=>setLang(lang==='ta'?'en':'ta')} className="flex w-full items-center gap-3 py-4 text-left text-sm font-bold"><Languages className="h-5 w-5 text-[#87381f]"/>Language: {lang==='ta'?'தமிழ்':'English'}<ArrowRight className="ml-auto h-4 w-4"/></button><button onClick={()=>goProfilePage('upload')} className="flex w-full items-center gap-3 py-4 text-left text-sm font-bold"><UploadCloud className="h-5 w-5 text-[#87381f]"/>News Upload<ArrowRight className="ml-auto h-4 w-4"/></button><button onClick={()=>setAuthModalOpen(true)} className="flex w-full items-center gap-3 py-4 text-left text-sm font-bold"><UserRound className="h-5 w-5 text-[#87381f]"/>Account & Sign in<ArrowRight className="ml-auto h-4 w-4"/></button><button onClick={signOut} className="flex w-full items-center gap-3 py-4 text-left text-sm font-bold text-rose-600"><LogOut className="h-5 w-5"/>Sign out</button></div>}
        {profilePage==='upload'&&<div className="rounded-2xl border bg-white p-5"><CitizenSubmitView/></div>}
        {profilePage==='plans'&&<div className="rounded-2xl border bg-white p-5"><SubscriptionPlansView/></div>}
        {profilePage==='wallet'&&currentUser&&<div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]"><div className="rounded-2xl bg-gradient-to-br from-[#552316] to-[#963f23] p-7 text-white"><p className="text-sm text-[#f4dfd5]">Available balance</p><p className="mt-2 text-4xl font-extrabold">₹{currentUser.walletBalance||0}</p></div><form onSubmit={e=>{e.preventDefault();const amount=Number(withdrawAmount);if(amount>0){withdrawWallet(amount);setWithdrawAmount('');}}} className="rounded-2xl border bg-white p-6"><h3 className="font-extrabold">Withdraw wallet balance</h3><p className="mt-1 text-xs text-slate-500">Enter an amount within your available balance.</p><input type="number" min="1" max={currentUser.walletBalance||0} value={withdrawAmount} onChange={e=>setWithdrawAmount(e.target.value)} required className="mt-4 h-12 w-full rounded-xl border px-4 text-sm" placeholder="Amount in ₹"/><button disabled={!currentUser.walletBalance||Number(withdrawAmount)<=0||Number(withdrawAmount)>(currentUser.walletBalance||0)} className="mt-3 rounded-xl bg-[#87381f] px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Request withdrawal</button></form></div>}
        {profilePage==='enquiry'&&<form onSubmit={e=>{e.preventDefault();submitReporterEnquiry(enquiry);setProfilePage('home');}} className="grid gap-4 rounded-2xl border bg-white p-6 sm:grid-cols-2"><h3 className="text-xl font-extrabold sm:col-span-2">Reporter application</h3>{(['name','email','phone','city'] as const).map(k=><label key={k} className="text-xs font-bold capitalize">{k}<input required value={enquiry[k]} onChange={e=>setEnquiry({...enquiry,[k]:e.target.value})} className="mt-2 h-11 w-full rounded-lg border px-3 text-sm"/></label>)}<label className="text-xs font-bold sm:col-span-2">Why would you like to become a reporter?<textarea required rows={4} value={enquiry.reason} onChange={e=>setEnquiry({...enquiry,reason:e.target.value})} className="mt-2 w-full rounded-lg border p-3 text-sm"/></label><button className="rounded-xl bg-[#87381f] px-5 py-3 text-sm font-bold text-white sm:col-span-2">Submit enquiry</button></form>}
      </section>}
    </div>
    <footer className="border-t border-slate-200 bg-white px-5 py-6 text-center text-xs text-slate-500">© {new Date().getFullYear()} Namma Ooru News · Local stories, trusted voices.</footer>
  </main>;
};
