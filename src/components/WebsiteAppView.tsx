import React, { useMemo, useState } from 'react';
import {
  Newspaper, Headphones, Megaphone, FileText, UserRound, Bell, Heart,
  MessageCircle, Share2, CalendarDays, Search, Pencil, Wallet, CreditCard,
  Settings, Upload, ArrowLeft, ArrowRight, CheckCircle2, Clock, XCircle,
  Image as ImageIcon, Video, Volume2, MapPin, LogIn, Save, SlidersHorizontal
} from 'lucide-react';
import { useNewsApp } from '../context/NewsAppContext';
import { DISTRICTS, SUBSCRIPTION_PLANS } from '../data/seedData';
import { CitizenSubmitView } from './CitizenSubmitView';
import { SubscriptionPlansView } from './SubscriptionPlansView';
import { NewsItem } from '../types/news';

type Page = 'feed' | 'media' | 'ads' | 'myNews' | 'profile' | 'plans' | 'enquiry' | 'upload' | 'wallet' | 'settings';

const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
const niceDate = (value: string) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
};

export const WebsiteAppView: React.FC = () => {
  const {
    lang, setLang, publishedNews, newsItems, ads, currentUser, notifications,
    setSelectedNewsId, addNewsComment, updateNews, updateUserProfile, setAuthModalOpen,
    submitReporterEnquiry, reporterEnquiries, updateReporterEnquiry, withdrawWallet,
    showToast, freeReadsUsed, freeReadLimit
  } = useNewsApp();
  const [page,setPage] = useState<Page>('feed');
  const [district,setDistrict] = useState('All');
  const [format,setFormat] = useState('all');
  const [search,setSearch] = useState('');
  const [selectedDate,setSelectedDate] = useState('');
  const [liked,setLiked] = useState<string[]>([]);
  const [commentOpen,setCommentOpen] = useState<Record<string,boolean>>({});
  const [drafts,setDrafts] = useState<Record<string,string>>({});
  const [profileEdit,setProfileEdit] = useState(false);
  const [profile,setProfile] = useState({name:'',phone:'',email:'',district:'Chennai'});
  const [withdrawAmount,setWithdrawAmount] = useState('');
  const [enquiry,setEnquiry] = useState({name:'',email:'',phone:'',city:'',reason:''});
  const [settings,setSettings] = useState({notifications:true,language:lang,compact:false});

  const filtered = useMemo(()=>publishedNews.filter(n=>{
    if(district!=='All' && n.district!==district) return false;
    if(format!=='all' && n.format!==format) return false;
    if(selectedDate && (n.publishedAt || '').slice(0,10)!==selectedDate) return false;
    if(search.trim() && !`${n.titleTa} ${n.titleEn} ${n.summaryTa} ${n.summaryEn} ${n.district}`.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  }),[publishedNews,district,format,selectedDate,search]);

  const myNews = useMemo(()=>newsItems.filter(n=>currentUser && n.source!=='admin' && (n.authorPhone===currentUser.phone || n.authorName.startsWith(currentUser.name))),[newsItems,currentUser]);
  const mediaNews = publishedNews.filter(n=>n.format==='audio'||n.format==='video');
  const activeAds = ads;
  const unread = notifications.filter(n=>!n.read && (!currentUser || n.userId===currentUser.id)).length;

  const toggleLike=(item:NewsItem)=>{
    const isLiked=liked.includes(item.id);
    setLiked(v=>isLiked?v.filter(id=>id!==item.id):[...v,item.id]);
    updateNews(item.id,{likes:Math.max(0,(item.likes||0)+(isLiked?-1:1))});
  };
  const share=(item:NewsItem)=>{
    const url=window.location.href;
    if(navigator.share) void navigator.share({title:item.titleEn,text:item.summaryEn,url}).catch(()=>{});
    else { void navigator.clipboard?.writeText(url); showToast(lang==='ta'?'செய்தி இணைப்பு நகலெடுக்கப்பட்டது':'Story link copied'); }
  };
  const title=(n:NewsItem)=>lang==='ta'?n.titleTa:n.titleEn;

  const nav: {id:Page;label:string;icon:React.ElementType}[]=[
    {id:'feed',label:lang==='ta'?'செய்தி ஃபீட்':'News Feed',icon:Newspaper},
    {id:'media',label:lang==='ta'?'மீடியா':'Media',icon:Headphones},
    {id:'ads',label:lang==='ta'?'விளம்பரங்கள்':'Ads',icon:Megaphone},
    {id:'myNews',label:lang==='ta'?'என் செய்திகள்':'My News',icon:FileText},
    {id:'profile',label:lang==='ta'?'என் சுயவிவரம்':'My Profile',icon:UserRound},
  ];

  const SectionTitle=({eyebrow,heading,description}:{eyebrow:string;heading:string;description?:string})=><div className="mb-7 border-b border-slate-200 pb-5"><p className="text-xs uppercase tracking-[.18em] font-bold text-emerald-700">{eyebrow}</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{heading}</h1>{description&&<p className="mt-2 text-sm text-slate-500">{description}</p>}</div>;
  const Card=({children,className=''}:{children:React.ReactNode;className?:string})=><div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;

  return <div className="w-full min-h-[820px] bg-[#f5f7f6] text-slate-800">
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1500px] mx-auto px-5 lg:px-8 h-[76px] flex items-center justify-between gap-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center"><Newspaper className="w-6 h-6"/></div>
          <div className="min-w-0"><p className="font-bold text-lg tracking-tight text-slate-900">Namma Ooru News</p><p className="text-[10px] uppercase tracking-[.16em] text-slate-400">Tamil Nadu · Local News Network</p></div>
        </div>
        <nav className="hidden xl:flex items-center gap-1">
          {nav.map(item=>{const I=item.icon;return <button key={item.id} onClick={()=>setPage(item.id)} className={`px-3 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 ${page===item.id?'bg-emerald-50 text-emerald-800':'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}><I className="w-4 h-4"/>{item.label}</button>})}
        </nav>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={()=>setLang(lang==='ta'?'en':'ta')} className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold">{lang==='ta'?'English':'தமிழ்'}</button>
          <button onClick={()=>showToast(unread?`${unread} unread notifications`:'No new notifications')} className="relative w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600"><Bell className="w-5 h-5"/>{unread>0&&<span className="absolute -right-1 -top-1 min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[9px] flex items-center justify-center">{unread}</span>}</button>
          <button onClick={()=>currentUser?setPage('profile'):setAuthModalOpen(true)} className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-900 text-white px-3 py-2 text-xs font-semibold"><UserRound className="w-4 h-4"/>{currentUser?.name?.split(' ')[0]||'Sign in'}</button>
        </div>
      </div>
      <nav className="xl:hidden flex overflow-x-auto px-3 pb-2 gap-1">
        {nav.map(item=>{const I=item.icon;return <button key={item.id} onClick={()=>setPage(item.id)} className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${page===item.id?'bg-emerald-50 text-emerald-800':'text-slate-500'}`}><I className="w-4 h-4"/>{item.label}</button>})}
      </nav>
    </header>

    <main className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {page==='feed'&&<>
        <SectionTitle eyebrow="LOCAL NEWS · LIVE UPDATES" heading={lang==='ta'?'தமிழ்நாட்டின் உள்ளூர் செய்திகள்':'Stories from your neighbourhood'} description={lang==='ta'?'மாவட்டம், தேதி மற்றும் செய்தி வகை அடிப்படையில் செய்திகளைத் தேடுங்கள்.':'Browse verified local stories by district, date and format.'}/>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6">
          <div className="space-y-5">
            <Card className="p-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1"><Search className="absolute left-3 top-3 w-4 h-4 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search news, district or topic" className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-emerald-600"/></div>
                <div className="flex flex-wrap gap-2">
                  <select value={district} onChange={e=>setDistrict(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm"><option value="All">All districts</option>{DISTRICTS.filter(d=>d.id!=='All').map(d=><option key={d.id} value={d.id}>{d.labelEn}</option>)}</select>
                  <select value={format} onChange={e=>setFormat(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm"><option value="all">All formats</option><option value="text">Text</option><option value="photo">Photo</option><option value="audio">Audio</option><option value="video">Video</option></select>
                  <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"><CalendarDays className="w-4 h-4 text-emerald-700"/><input aria-label="Filter news by date" type="date" max={todayLocal()} value={selectedDate} onChange={e=>setSelectedDate(e.target.value)} className="w-[130px] bg-transparent text-xs outline-none"/></label>
                  {selectedDate&&<button onClick={()=>setSelectedDate('')} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold">Clear date</button>}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-500"><span className="inline-flex items-center gap-1"><SlidersHorizontal className="w-3.5 h-3.5"/> Filters</span><span>· Future dates are disabled</span><span>· {filtered.length} stories</span></div>
            </Card>
            {filtered.length===0?<Card className="p-12 text-center text-slate-500">No stories found for these filters.</Card>:filtered.map((item,index)=><Card key={item.id} className="overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)]">
                {(item.imageUrl||item.mediaDataUrl)&&<button onClick={()=>setSelectedNewsId(item.id)} className="h-48 md:h-full bg-slate-100 overflow-hidden"><img src={item.mediaDataUrl&&item.format==='photo'?item.mediaDataUrl:item.imageUrl} alt={title(item)} className="w-full h-full object-cover"/></button>}
                <div className="p-5 lg:p-6 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 text-[11px] text-slate-500"><span className="font-bold text-emerald-700">{item.district}</span><span>·</span><span>{niceDate(item.publishedAt)}</span><span>·</span><span className="uppercase">{item.format}</span>{index===0&&<span className="rounded-full bg-amber-50 text-amber-800 px-2 py-0.5 font-bold">LATEST</span>}</div>
                  <button onClick={()=>setSelectedNewsId(item.id)} className="block text-left mt-2 text-xl lg:text-2xl font-bold leading-snug text-slate-900 hover:text-emerald-800">{title(item)}</button>
                  <p className="mt-2 text-sm leading-6 text-slate-600 line-clamp-3">{lang==='ta'?item.summaryTa:item.summaryEn}</p>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-5">
                    <button onClick={()=>toggleLike(item)} className={`inline-flex items-center gap-1.5 text-xs font-bold ${liked.includes(item.id)?'text-red-600':'text-slate-500 hover:text-red-600'}`}><Heart className={`w-4 h-4 ${liked.includes(item.id)?'fill-red-600':''}`}/>{item.likes||0} Likes</button>
                    <button onClick={()=>setCommentOpen(v=>({...v,[item.id]:!v[item.id]}))} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-700"><MessageCircle className="w-4 h-4"/>{item.comments?.length||0} Comments</button>
                    <button onClick={()=>share(item)} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-700"><Share2 className="w-4 h-4"/>Share</button>
                    <button onClick={()=>setSelectedNewsId(item.id)} className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-emerald-800">Read story <ArrowRight className="w-3.5 h-3.5"/></button>
                  </div>
                  {commentOpen[item.id]&&<div className="mt-4 border-t border-slate-100 pt-4 space-y-3">
                    {(item.comments||[]).map(c=><p key={c.id} className="text-xs text-slate-600"><b className="text-slate-800">{c.author}</b> · {c.text}</p>)}
                    <form onSubmit={e=>{e.preventDefault();if(!drafts[item.id]?.trim())return;addNewsComment(item.id,drafts[item.id]);setDrafts(v=>({...v,[item.id]:''}));}} className="flex gap-2"><input value={drafts[item.id]||''} onChange={e=>setDrafts(v=>({...v,[item.id]:e.target.value}))} placeholder="Write a comment..." className="flex-1 min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-xs"/><button className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white">Post</button></form>
                  </div>}
                </div>
              </div>
            </Card>)}
          </div>
          <aside className="space-y-5">
            <Card className="p-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Your reading</p><p className="mt-2 text-3xl font-bold text-slate-900">{freeReadsUsed}<span className="text-sm text-slate-400"> / {freeReadLimit}</span></p><p className="text-xs text-slate-500 mt-1">Free stories used</p><button onClick={()=>setPage('plans')} className="mt-4 w-full rounded-xl bg-slate-900 text-white py-2.5 text-xs font-bold">View subscription plans</button></Card>
            <Card className="p-5"><p className="font-bold text-slate-900">Submit a local story</p><p className="mt-1 text-xs leading-5 text-slate-500">Send a verified local update to our editorial team.</p><button onClick={()=>setPage('upload')} className="mt-3 w-full rounded-xl border border-emerald-700 text-emerald-800 py-2.5 text-xs font-bold">Upload news</button></Card>
            <Card className="p-5"><p className="font-bold text-slate-900">District coverage</p><div className="mt-3 flex flex-wrap gap-2">{DISTRICTS.filter(d=>d.id!=='All').map(d=><button key={d.id} onClick={()=>setDistrict(d.id)} className="rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-600">{d.labelEn}</button>)}</div></Card>
          </aside>
        </div>
      </>}

      {page==='media'&&<><SectionTitle eyebrow="AUDIO · VIDEO" heading="Media Centre" description="Listen to local audio bulletins and watch verified video reports."/><div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">{mediaNews.map(n=><Card key={n.id} className="overflow-hidden"><div className="h-40 bg-slate-100 flex items-center justify-center">{n.imageUrl?<img src={n.imageUrl} className="w-full h-full object-cover" alt={title(n)}/>:n.format==='audio'?<Headphones className="w-14 h-14 text-emerald-700"/>:<Video className="w-14 h-14 text-emerald-700"/>}</div><div className="p-5"><p className="text-[11px] uppercase font-bold text-emerald-700">{n.format} · {n.district}</p><h3 className="mt-2 font-bold text-slate-900">{title(n)}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{lang==='ta'?n.summaryTa:n.summaryEn}</p><button onClick={()=>setSelectedNewsId(n.id)} className="mt-4 text-xs font-bold text-emerald-800">Open media →</button></div></Card>)}</div></>}

      {page==='ads'&&<><SectionTitle eyebrow="SPONSORS & PROMOTIONS" heading="Advertisements" description="Browse every sponsor advertisement configured in Namma Ooru News, including active and inactive campaigns."/><div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">{activeAds.map(ad=><Card key={ad.id} className="overflow-hidden"><div className="h-44 bg-slate-100">{ad.imageUrl?<img src={ad.imageUrl} alt={ad.sponsorName} className="w-full h-full object-cover"/>:<div className="h-full flex items-center justify-center text-emerald-700"><Megaphone className="w-12 h-12"/></div>}</div><div className="p-5"><div className="flex justify-between gap-2"><span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">{ad.category}</span><span className={`text-[10px] rounded-full px-2 py-1 ${ad.activeInCarousel ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>{ad.activeInCarousel ? 'Active' : 'Inactive'}</span></div><h3 className="mt-2 font-bold text-lg text-slate-900">{lang==='ta'?ad.titleTa:ad.titleEn}</h3><p className="mt-1 text-sm text-slate-600">{lang==='ta'?ad.offerTa:ad.offerEn}</p><div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-xs text-slate-500"><span>{ad.sponsorName}</span><span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3"/>{ad.location}</span></div>{ad.contactPhone&&<a className="mt-3 inline-flex text-xs font-bold text-emerald-800" href={`tel:${ad.contactPhone}`}>Contact sponsor</a>}</div></Card>)}</div>{activeAds.length===0&&<Card className="p-12 text-center text-slate-500">No advertisements have been added yet.</Card>}</>}

      {page==='myNews'&&<><SectionTitle eyebrow="CONTRIBUTOR DASHBOARD" heading="My News" description="Track your submitted stories, editorial decisions, verification and rewards."/><div className="flex justify-end mb-4"><button onClick={()=>setPage('upload')} className="rounded-xl bg-emerald-700 text-white px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2"><Upload className="w-4 h-4"/> Submit a story</button></div>{!currentUser?<Card className="p-10 text-center"><p className="text-slate-600">Sign in to view your submissions.</p><button onClick={()=>setAuthModalOpen(true)} className="mt-4 rounded-xl bg-slate-900 text-white px-5 py-2 text-sm">Sign in</button></Card>:<div className="space-y-4">{myNews.map(n=><Card key={n.id} className="p-5"><div className="flex flex-col md:flex-row md:items-start justify-between gap-3"><div><p className="text-[11px] font-bold uppercase text-slate-400">{n.district} · {niceDate(n.publishedAt)}</p><h3 className="mt-1 text-lg font-bold text-slate-900">{title(n)}</h3><p className="mt-1 text-sm text-slate-500">{n.summaryEn}</p></div><span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${n.status==='published'?'bg-emerald-50 text-emerald-800':n.status==='rejected'?'bg-red-50 text-red-700':'bg-amber-50 text-amber-800'}`}>{n.status.toUpperCase()}</span></div>{n.status==='published'&&<div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900 flex flex-wrap gap-4"><span className="inline-flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Verified & published</span><span>Verification reward: ₹{n.rewardAmount||0}</span></div>}{n.status==='rejected'&&<div className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-800"><b>Rejection reason:</b> {n.rejectionReason||'Reason not provided'}</div>}{n.status==='pending'&&<p className="mt-4 text-xs text-amber-800 inline-flex items-center gap-1"><Clock className="w-4 h-4"/> Waiting for editorial verification</p>}</Card>)}{myNews.length===0&&<Card className="p-10 text-center text-sm text-slate-500">You have not submitted any news yet.</Card>}</div>}</>}

      {page==='profile'&&<><SectionTitle eyebrow="ACCOUNT CENTRE" heading="My Profile" description="Manage your personal information, membership, wallet and account preferences."/>{!currentUser?<Card className="max-w-xl p-8"><p className="text-sm text-slate-600">Please sign in to view and manage your profile.</p><button onClick={()=>setAuthModalOpen(true)} className="mt-4 rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-bold">Sign in / Register</button></Card>:<div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6"><div className="space-y-5"><Card className="p-6"><div className="flex items-center gap-4"><div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center"><UserRound className="w-8 h-8"/></div><div className="flex-1"><h2 className="text-xl font-bold text-slate-900">{currentUser.name}</h2><p className="text-sm text-slate-500">{currentUser.email} · {currentUser.phone}</p><p className="text-xs text-emerald-700 mt-1">{currentUser.role==='reporter'?'Verified Reporter':'Registered Reader'} · {currentUser.district}</p></div><button onClick={()=>{setProfile({name:currentUser.name,phone:currentUser.phone,email:currentUser.email,district:currentUser.district});setProfileEdit(v=>!v)}} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold inline-flex items-center gap-2"><Pencil className="w-4 h-4"/> Edit profile</button></div>{profileEdit&&<form className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3" onSubmit={e=>{e.preventDefault();updateUserProfile(currentUser.id,profile as any);setProfileEdit(false);showToast('Profile updated successfully')}}><input required value={profile.name} onChange={e=>setProfile(v=>({...v,name:e.target.value}))} placeholder="Full name" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"/><input required value={profile.phone} onChange={e=>setProfile(v=>({...v,phone:e.target.value}))} placeholder="Phone" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"/><input value={profile.email} onChange={e=>setProfile(v=>({...v,email:e.target.value}))} placeholder="Email" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"/><select value={profile.district} onChange={e=>setProfile(v=>({...v,district:e.target.value}))} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">{DISTRICTS.filter(d=>d.id!=='All').map(d=><option key={d.id} value={d.id}>{d.labelEn}</option>)}</select><button className="md:col-span-2 rounded-xl bg-emerald-700 text-white py-2.5 text-sm font-bold inline-flex items-center justify-center gap-2"><Save className="w-4 h-4"/> Save changes</button></form>}</Card><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[{p:'plans' as Page,i:CreditCard,t:'Plans & Subscriptions',d:'Monthly and yearly membership plans'},{p:'wallet' as Page,i:Wallet,t:'Wallet',d:`Available balance ₹${currentUser.walletBalance||0}`},{p:'enquiry' as Page,i:FileText,t:'Reporter Enquiry',d:'Apply or track reporter verification'},{p:'upload' as Page,i:Upload,t:'News Upload',d:'Submit text, photo, audio or video news'},{p:'settings' as Page,i:Settings,t:'Settings',d:'Language and account preferences'}].map(x=>{const I=x.i;return <button key={x.p} onClick={()=>setPage(x.p)} className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-emerald-500 hover:shadow-sm"><I className="w-6 h-6 text-emerald-700"/><h3 className="mt-3 font-bold text-slate-900">{x.t}</h3><p className="mt-1 text-xs text-slate-500">{x.d}</p><span className="mt-4 inline-flex text-xs font-bold text-emerald-800">Open <ArrowRight className="ml-1 w-3.5 h-3.5"/></span></button>})}</div></div><aside className="space-y-4"><Card className="p-6 bg-slate-900 text-white border-slate-900"><p className="text-xs text-slate-300">Wallet balance</p><p className="mt-2 text-4xl font-bold">₹{currentUser.walletBalance||0}</p><button onClick={()=>setPage('wallet')} className="mt-5 rounded-xl bg-white text-slate-900 px-4 py-2.5 text-xs font-bold">View wallet</button></Card><Card className="p-5"><p className="text-xs text-slate-400 font-bold uppercase">Current plan</p><p className="mt-2 text-xl font-bold text-slate-900">{SUBSCRIPTION_PLANS.find(p=>p.id===currentUser.planTier)?.nameEn||'Free'}</p><button onClick={()=>setPage('plans')} className="mt-3 text-xs font-bold text-emerald-800">Manage subscription →</button></Card></aside></div>}</>}

      {page==='plans'&&<><div className="mb-4"><button onClick={()=>setPage('profile')} className="text-xs font-bold text-emerald-800 inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4"/> Back to Profile</button></div><SubscriptionPlansView/></>}
      {page==='upload'&&<><div className="mb-4"><button onClick={()=>setPage('profile')} className="text-xs font-bold text-emerald-800 inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4"/> Back to Profile</button></div><CitizenSubmitView/></>}
      {page==='enquiry'&&<><SectionTitle eyebrow="REPORTER NETWORK" heading="Reporter Enquiry" description="Apply to become a verified local reporter. Our editorial team will review your details."/><Card className="max-w-3xl p-6"><form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={e=>{e.preventDefault();if(!currentUser){setAuthModalOpen(true);return;}submitReporterEnquiry({...enquiry,name:enquiry.name||currentUser.name,email:enquiry.email||currentUser.email,phone:enquiry.phone||currentUser.phone});showToast('Reporter enquiry submitted');}}>{(['name','email','phone','city'] as const).map(k=><label key={k} className="text-xs font-semibold text-slate-600 capitalize">{k}<input required value={enquiry[k]} onChange={e=>setEnquiry(v=>({...v,[k]:e.target.value}))} className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"/></label>)}<label className="md:col-span-2 text-xs font-semibold text-slate-600">Why do you want to become a reporter?<textarea required rows={4} value={enquiry.reason} onChange={e=>setEnquiry(v=>({...v,reason:e.target.value}))} className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"/></label><button className="md:col-span-2 rounded-xl bg-emerald-700 text-white py-3 text-sm font-bold">Submit enquiry</button></form><div className="mt-6 space-y-2">{reporterEnquiries.filter(e=>e.userId===currentUser?.id).map(e=><div key={e.id} className="rounded-xl bg-slate-50 p-4 text-xs"><b>Application: {e.status}</b>{e.requestedDocuments&&<p className="mt-1">Requested documents: {e.requestedDocuments}</p>}{e.rejectionReason&&<p className="mt-1 text-red-700">Reason: {e.rejectionReason}</p>}{e.status==='Documents Required'&&<label className="mt-3 block">Upload documents<input type="file" accept="image/*,.pdf" className="mt-1 block" onChange={ev=>{const f=ev.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>updateReporterEnquiry(e.id,{uploadedDocuments:String(r.result),status:'Pending'});r.readAsDataURL(f)}}/></label>}</div>)}</div></Card></>}
      {page==='wallet'&&<><SectionTitle eyebrow="REWARDS & PAYOUTS" heading="My Wallet" description="View your approved news rewards and request a withdrawal."/><div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6"><Card className="p-7 bg-slate-900 text-white"><p className="text-sm text-slate-300">Available balance</p><p className="mt-2 text-5xl font-bold">₹{currentUser?.walletBalance||0}</p><p className="mt-3 text-xs text-slate-400">Rewards are credited after Super Admin approves submitted news.</p></Card><Card className="p-6"><h3 className="font-bold text-slate-900">Request withdrawal</h3><p className="mt-1 text-xs text-slate-500">Enter an amount up to your available balance.</p><input type="number" min="1" max={currentUser?.walletBalance||0} value={withdrawAmount} onChange={e=>setWithdrawAmount(e.target.value)} placeholder="Amount in ₹" className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/><button onClick={()=>{if(!currentUser){setAuthModalOpen(true);return;}withdrawWallet(Number(withdrawAmount));setWithdrawAmount('')}} className="mt-3 w-full rounded-xl bg-emerald-700 text-white py-3 text-sm font-bold">Request withdrawal</button></Card></div></>}
      {page==='settings'&&<><SectionTitle eyebrow="PREFERENCES" heading="Settings" description="Manage website preferences and account access."/><Card className="max-w-3xl divide-y divide-slate-100">{[{k:'notifications' as const,t:'Email and app notifications',d:'Receive important updates about news and account activity.'},{k:'compact' as const,t:'Compact news cards',d:'Use a denser layout for browsing the feed.'}].map(s=><div key={s.k} className="p-5 flex items-center justify-between gap-4"><div><p className="font-bold text-sm text-slate-900">{s.t}</p><p className="mt-1 text-xs text-slate-500">{s.d}</p></div><button onClick={()=>setSettings(v=>({...v,[s.k]:!v[s.k]}))} className={`w-12 h-7 rounded-full p-1 ${settings[s.k]?'bg-emerald-600':'bg-slate-300'}`}><span className={`block w-5 h-5 rounded-full bg-white transition-transform ${settings[s.k]?'translate-x-5':'translate-x-0'}`}/></button></div>)}<div className="p-5 flex items-center justify-between"><div><p className="font-bold text-sm text-slate-900">Language</p><p className="text-xs text-slate-500">Tamil / English</p></div><button onClick={()=>setLang(lang==='ta'?'en':'ta')} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold">{lang==='ta'?'Switch to English':'தமிழுக்கு மாற்று'}</button></div><div className="p-5 flex items-center justify-between"><div><p className="font-bold text-sm text-slate-900">Account</p><p className="text-xs text-slate-500">Sign in or change your account</p></div><button onClick={()=>setAuthModalOpen(true)} className="rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-bold">Manage account</button></div></Card></>}
    </main>
    <footer className="border-t border-slate-200 bg-white"><div className="max-w-[1500px] mx-auto px-5 lg:px-8 py-6 flex flex-col sm:flex-row justify-between gap-2 text-xs text-slate-400"><span>© 2026 Namma Ooru News</span><span>Verified local news · Tamil Nadu</span></div></footer>
  </div>;
};
