import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ADS,
  INITIAL_NEWS,
  INITIAL_PAYMENTS,
  INITIAL_SUBSCRIBERS,
  SUBSCRIPTION_PLANS,
} from '../data/seedData';
import {
  AdCategory,
  Advertisement,
  AppView,
  District,
  LanguageMode,
  NewsFormat,
  NewsItem,
  PaymentRecord,
  PlanTier,
  SubscriberUser,
  WebsiteSubView,
} from '../types/news';

interface PersistedState {
  newsItems: NewsItem[];
  ads: Advertisement[];
  subscribers: SubscriberUser[];
  payments: PaymentRecord[];
  currentUserId: string | null;
  readStoryIds: string[];
  reporterEnquiries?: ReporterEnquiry[];
  notifications?: AppNotification[];
}

const STORAGE_KEY = 'namma_ooru_superapp_demo_v1';

interface ReporterEnquiry { id: string; userId: string; name: string; email: string; phone: string; city: string; reason: string; status: 'Pending' | 'Documents Required' | 'Approved' | 'Rejected'; requestedDocuments?: string; uploadedDocuments?: string; rejectionReason?: string; }
interface AppNotification { id: string; userId: string; title: string; message: string; date: string; read: boolean; }

interface SubmitCitizenPayload {
  titleTa: string;
  titleEn: string;
  summaryTa: string;
  summaryEn: string;
  bodyTa: string;
  bodyEn: string;
  district: Exclude<District, 'All'>;
  format: NewsFormat;
  imageUrl?: string;
  mediaDataUrl?: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
}

interface PublishAdminPayload extends SubmitCitizenPayload {
  featured?: boolean;
  audioDuration?: string;
  videoDuration?: string;
}

interface AddAdPayload {
  sponsorName: string;
  category: AdCategory;
  titleTa: string;
  titleEn: string;
  offerTa: string;
  offerEn: string;
  contactPhone: string;
  location: string;
  imageUrl: string;
  durationDays: number;
  startDate: string;
  endDate: string;
  paymentAmount: number;
  paymentStatus: 'Paid' | 'Pending';
  activeInCarousel: boolean;
  mediaType?: 'image' | 'video' | 'text';
  displaySeconds?: number;
}

interface RegisterUserPayload {
  name: string;
  phone: string;
  email: string;
  district: Exclude<District, 'All'>;
  planTier: PlanTier;
  paymentMethod?: string;
}

interface NewsAppContextValue {
  view: AppView;
  setView: (view: AppView) => void;
  websiteSubView: WebsiteSubView;
  setWebsiteSubView: (sub: WebsiteSubView) => void;
  mobileTab: 'feed' | 'media' | 'upload' | 'plans';
  setMobileTab: (tab: 'feed' | 'media' | 'upload' | 'plans') => void;
  openPlansView: () => void;
  openSubmitView: () => void;
  lang: LanguageMode;
  setLang: (lang: LanguageMode) => void;
  newsItems: NewsItem[];
  publishedNews: NewsItem[];
  pendingCitizenNews: NewsItem[];
  ads: Advertisement[];
  activeCarouselAds: Advertisement[];
  subscribers: SubscriberUser[];
  payments: PaymentRecord[];
  currentUser: SubscriberUser | null;
  readStoryIds: string[];
  reporterEnquiries: ReporterEnquiry[];
  notifications: AppNotification[];
  freeReadsUsed: number;
  freeReadLimit: number;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  selectedNewsId: string | null;
  setSelectedNewsId: (id: string | null) => void;
  canAccessNewsItem: (item: NewsItem) => { allowed: boolean; reason?: 'limit_reached' | 'media_locked' | 'signed_out' };
  markStoryRead: (id: string) => void;
  submitCitizenNews: (payload: SubmitCitizenPayload) => NewsItem;
  publishAdminNews: (payload: PublishAdminPayload) => NewsItem;
  approveNews: (id: string, editedTitleTa?: string, editedTitleEn?: string, rewardAmount?: number) => void;
  addNewsLike: (id: string) => void;
  addNewsComment: (id: string, comment: string) => void;
  submitReporterEnquiry: (payload: {name:string;email:string;phone:string;city:string;reason:string}) => void;
  updateReporterEnquiry: (id:string, updates: Partial<ReporterEnquiry>) => void;
  updateNews: (id:string, updates: Partial<NewsItem>) => void;
  withdrawWallet: (amount:number) => void;
  rejectNews: (id: string, reason: string) => void;
  addAdvertisement: (payload: AddAdPayload) => void;
  toggleAdCarousel: (id: string) => void;
  updateAdvertisement: (id:string, updates:Partial<Advertisement>) => void;
  recordAdClick: (id: string) => void;
  registerUser: (payload: RegisterUserPayload) => SubscriberUser;
  updateUserProfile: (
    userId: string,
    updates: Pick<SubscriberUser, 'name' | 'phone' | 'email' | 'district'>
  ) => void;
  signInAsUser: (userId: string) => void;
  signOut: () => void;
  upgradeUserPlan: (userId: string, planTier: PlanTier, method: string, paidAmount?: number) => void;
  resetDemoData: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const NewsAppContext = createContext<NewsAppContextValue | undefined>(undefined);

function getDefaultState(): PersistedState {
  return {
    newsItems: INITIAL_NEWS,
    ads: INITIAL_ADS,
    subscribers: INITIAL_SUBSCRIBERS,
    payments: INITIAL_PAYMENTS,
    currentUserId: INITIAL_SUBSCRIBERS[0].id,
    readStoryIds: [],
    reporterEnquiries: [],
    notifications: [],
  };
}

function isLegacyViteAssetPath(imageUrl?: string): boolean {
  return Boolean(
    imageUrl &&
      (imageUrl.startsWith('/src/assets/') ||
        imageUrl.startsWith('src/assets/') ||
        imageUrl.includes('/src/assets/'))
  );
}

function loadState(): PersistedState {
  if (typeof window === 'undefined') return getDefaultState();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();

    const parsed = JSON.parse(raw) as Partial<PersistedState>;

    if (
      !Array.isArray(parsed.newsItems) ||
      !Array.isArray(parsed.ads) ||
      !Array.isArray(parsed.subscribers) ||
      !Array.isArray(parsed.payments)
    ) {
      return getDefaultState();
    }

    // Older demo data stored source paths such as /src/assets/images/...
    // Those paths are not served by Vite in the browser. Restore the
    // imported Vite asset URLs from seedData for the matching demo records.
    const newsItems = parsed.newsItems.map((item) => {
      if (!isLegacyViteAssetPath(item.imageUrl)) return item;

      const seededItem = INITIAL_NEWS.find((news) => news.id === item.id);
      return seededItem
        ? { ...item, imageUrl: seededItem.imageUrl }
        : { ...item, imageUrl: undefined };
    });

    const ads = parsed.ads.map((ad) => {
      if (!isLegacyViteAssetPath(ad.imageUrl)) return ad;

      const seededAd = INITIAL_ADS.find((initialAd) => initialAd.id === ad.id);
      return seededAd
        ? { ...ad, imageUrl: seededAd.imageUrl }
        : { ...ad, imageUrl: '' };
    });

    return {
      newsItems,
      ads,
      subscribers: parsed.subscribers,
      payments: parsed.payments,
      currentUserId: parsed.currentUserId ?? INITIAL_SUBSCRIBERS[0].id,
      readStoryIds: Array.isArray(parsed.readStoryIds) ? parsed.readStoryIds : [],
      reporterEnquiries: Array.isArray(parsed.reporterEnquiries) ? parsed.reporterEnquiries : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    };
  } catch {
    return getDefaultState();
  }
}

export const NewsAppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [view, setView] = useState<AppView>('mobile');
  const [websiteSubView, setWebsiteSubView] = useState<WebsiteSubView>('feed');
  const [mobileTab, setMobileTab] = useState<'feed' | 'media' | 'upload' | 'plans'>('feed');
  const [lang, setLang] = useState<LanguageMode>('ta');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const openPlansView = () => {
    if (view === 'mobile') {
      setMobileTab('plans');
    } else {
      setView('website');
      setWebsiteSubView('plans');
    }
  };

  const openSubmitView = () => {
    if (view === 'mobile') {
      setMobileTab('upload');
    } else {
      setView('website');
      setWebsiteSubView('submit');
    }
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state]);

  // Keep website/mobile/admin previews in sync when the same demo is open in
  // multiple tabs or browser windows on the same origin.
  useEffect(() => {
    const syncFromOtherTab = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const incoming = JSON.parse(event.newValue) as PersistedState;
        if (Array.isArray(incoming.newsItems) && Array.isArray(incoming.ads)) {
          setState(incoming);
        }
      } catch {
        // Ignore malformed or partial external updates.
      }
    };
    window.addEventListener('storage', syncFromOtherTab);
    return () => window.removeEventListener('storage', syncFromOtherTab);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.subscribers.find((u) => u.id === state.currentUserId) ?? null;
  }, [state.subscribers, state.currentUserId]);

  const publishedNews = useMemo(
    () =>
      state.newsItems
        .filter((n) => n.status === 'published')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [state.newsItems]
  );

  const pendingCitizenNews = useMemo(
    () =>
      state.newsItems
        .filter((n) => n.status === 'pending')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [state.newsItems]
  );

  const activeCarouselAds = useMemo(
    () => state.ads.filter((ad) => ad.activeInCarousel),
    [state.ads]
  );

  const freeReadLimit = 3;
  const freeReadsUsed = state.readStoryIds.length;

  const canAccessNewsItem = (item: NewsItem) => {
    if (!currentUser) {
      // Unregistered visitors get 1 preview, then prompt sign in/plan
      if (state.readStoryIds.length >= 1 && !state.readStoryIds.includes(item.id)) {
        return { allowed: false, reason: 'signed_out' as const };
      }
      if (item.format === 'audio' || item.format === 'video') {
        return { allowed: false, reason: 'media_locked' as const };
      }
      return { allowed: true };
    }

    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === currentUser.planTier) ?? SUBSCRIPTION_PLANS[0];
    if (plan.id === 'free') {
      if ((item.format === 'audio' && !plan.audioAccess) || (item.format === 'video' && !plan.videoAccess)) {
        return { allowed: false, reason: 'media_locked' as const };
      }
      if (!state.readStoryIds.includes(item.id) && state.readStoryIds.length >= freeReadLimit) {
        return { allowed: false, reason: 'limit_reached' as const };
      }
      return { allowed: true };
    }

    if (plan.id === 'basic' && (item.format === 'audio' || item.format === 'video')) {
      return { allowed: false, reason: 'media_locked' as const };
    }

    return { allowed: true };
  };

  const markStoryRead = (id: string) => {
    setState((prev) => {
      const alreadyRead = prev.readStoryIds.includes(id);
      return {
        ...prev,
        readStoryIds: alreadyRead ? prev.readStoryIds : [...prev.readStoryIds, id],
        newsItems: prev.newsItems.map((n) => (n.id === id ? { ...n, views: n.views + 1 } : n)),
      };
    });
  };

  const submitCitizenNews = (payload: SubmitCitizenPayload): NewsItem => {
    const nowIso = new Date().toISOString().slice(0, 19);
    const item: NewsItem = {
      id: `news-citizen-${Date.now()}`,
      titleTa: payload.titleTa,
      titleEn: payload.titleEn || payload.titleTa,
      summaryTa: payload.summaryTa,
      summaryEn: payload.summaryEn || payload.summaryTa,
      bodyTa: payload.bodyTa,
      bodyEn: payload.bodyEn || payload.bodyTa,
      district: payload.district,
      format: payload.format,
      status: 'pending', // Strictly goes to Super Admin moderation queue first!
      source: currentUser?.role === 'reporter' ? 'reporter' : 'citizen',
      authorName: currentUser ? `${currentUser.name}${currentUser.role === 'reporter' ? ' (Reporter)' : ' (பயனர்)'}` : 'Citizen Reporter',
      authorPhone: currentUser?.phone,
      dateLabel: 'நவ 30, 2026',
      publishedAt: nowIso,
      readTimeMinutes: 2,
      audioDuration: payload.format === 'audio' ? '01:30' : undefined,
      videoDuration: payload.format === 'video' ? '02:10' : undefined,
      imageUrl: payload.imageUrl,
      mediaDataUrl: payload.mediaDataUrl,
      attachmentDataUrl: payload.attachmentDataUrl,
      views: 0,
      attachmentName: payload.attachmentName,
      likes: 0,
      comments: [],
    };

    setState((prev) => ({
      ...prev,
      newsItems: [item, ...prev.newsItems],
    }));

    return item;
  };

  const publishAdminNews = (payload: PublishAdminPayload): NewsItem => {
    const nowIso = new Date().toISOString().slice(0, 19);
    const item: NewsItem = {
      id: `news-admin-${Date.now()}`,
      titleTa: payload.titleTa,
      titleEn: payload.titleEn || payload.titleTa,
      summaryTa: payload.summaryTa,
      summaryEn: payload.summaryEn || payload.summaryTa,
      bodyTa: payload.bodyTa,
      bodyEn: payload.bodyEn || payload.bodyTa,
      district: payload.district,
      format: payload.format,
      status: 'published',
      source: 'admin',
      authorName: 'Super Admin Editorial Desk',
      dateLabel: 'நவ 30, 2026',
      publishedAt: nowIso,
      readTimeMinutes: 3,
      audioDuration: payload.format === 'audio' ? payload.audioDuration || '02:00' : undefined,
      videoDuration: payload.format === 'video' ? payload.videoDuration || '03:15' : undefined,
      imageUrl: payload.imageUrl,
      mediaDataUrl: payload.mediaDataUrl,
      attachmentDataUrl: payload.attachmentDataUrl,
      attachmentName: payload.attachmentName,
      views: 1,
      featured: payload.featured,
      likes: 0,
      comments: [],
    };

    setState((prev) => ({
      ...prev,
      newsItems: [item, ...prev.newsItems],
    }));
    return item;
  };

  const approveNews = (id: string, editedTitleTa?: string, editedTitleEn?: string, rewardAmount = 0) => {
    setState((prev) => {
      const target = prev.newsItems.find((n) => n.id === id);
      const amount = Math.max(0, Number(rewardAmount) || 0);
      const updatedNews = prev.newsItems.map((n) => n.id === id ? {
        ...n, status: 'published' as const,
        titleTa: editedTitleTa?.trim() ? editedTitleTa.trim() : n.titleTa,
        titleEn: editedTitleEn?.trim() ? editedTitleEn.trim() : n.titleEn,
        publishedAt: new Date().toISOString().slice(0, 19), rewardAmount: amount,
      } : n);
      const owner = target?.authorPhone ? prev.subscribers.find(u => u.phone === target.authorPhone) : undefined;
      const alreadyCredited = prev.payments.some(p => p.id === `news-reward-${id}`);
      return {
        ...prev,
        newsItems: updatedNews,
        subscribers: owner && amount > 0 && !alreadyCredited ? prev.subscribers.map(u => u.id === owner.id ? {...u, walletBalance: (u.walletBalance || 0) + amount} : u) : prev.subscribers,
        payments: owner && amount > 0 && !alreadyCredited ? [{id:`news-reward-${id}`,type:'News Reward' as const,partyName:owner.name,description:`Reward for ${target?.titleEn || 'published news'}`,amount,date:new Date().toISOString().slice(0,10),method:'Wallet Credit',status:'Completed' as const},...prev.payments] : prev.payments,
        notifications: owner ? [{id:`notification-${Date.now()}`,userId:owner.id,title:'News published',message:`Your news was published. Reward credited: ₹${amount}`,date:new Date().toISOString(),read:false},...(prev.notifications || [])] : prev.notifications || [],
      };
    });
    showToast(
      lang === 'ta'
        ? 'செய்தி அங்கீகரிக்கப்பட்டு வாசகர் செயலியில் வெளியிடப்பட்டது.'
        : 'Story approved and published to the live Customer Feed.'
    );
  };

  const addNewsLike = (id: string) => setState(prev => ({...prev, newsItems: prev.newsItems.map(n => n.id === id ? {...n, likes: (n.likes || 0) + 1} : n)}));
  const addNewsComment = (id: string, comment: string) => {
    if (!comment.trim()) return;
    setState(prev => ({...prev, newsItems: prev.newsItems.map(n => n.id === id ? {...n, comments:[...(n.comments || []), {id:`comment-${Date.now()}`,author:currentUser?.name || 'Guest',text:comment.trim(),date:new Date().toISOString()}]} : n)}));
  };
  const submitReporterEnquiry = (payload: {name:string;email:string;phone:string;city:string;reason:string}) => {
    if (!currentUser) return;
    const enquiry: ReporterEnquiry = {id:`reporter-${Date.now()}`,userId:currentUser.id,...payload,status:'Pending'};
    setState(prev => ({...prev, reporterEnquiries:[enquiry,...(prev.reporterEnquiries || [])]}));
    showToast(lang === 'ta' ? 'ரிப்போர்டர் விண்ணப்பம் அனுப்பப்பட்டது.' : 'Reporter enquiry submitted.');
  };
  const updateReporterEnquiry = (id:string, updates:Partial<ReporterEnquiry>) => setState(prev => ({
    ...prev,
    reporterEnquiries:(prev.reporterEnquiries || []).map(e => e.id === id ? {...e,...updates} : e),
    subscribers: updates.status === 'Approved' ? prev.subscribers.map(u => u.id === (prev.reporterEnquiries || []).find(e => e.id === id)?.userId ? {...u,role:'reporter'} : u) : prev.subscribers,
  }));
  const updateNews = (id:string, updates:Partial<NewsItem>) => setState(prev => ({...prev,newsItems:prev.newsItems.map(n => n.id === id ? {...n,...updates} : n)}));
  const withdrawWallet = (amount:number) => {
    if (!currentUser || amount <= 0 || amount > (currentUser.walletBalance || 0)) { showToast(lang === 'ta' ? 'போதுமான Wallet Balance இல்லை.' : 'Insufficient wallet balance.'); return; }
    setState(prev => ({...prev,subscribers:prev.subscribers.map(u => u.id === currentUser.id ? {...u,walletBalance:(u.walletBalance || 0)-amount} : u),payments:[{id:`withdraw-${Date.now()}`,type:'Withdrawal',partyName:currentUser.name,description:'Wallet withdrawal request',amount,date:new Date().toISOString().slice(0,10),method:'Bank Transfer Request',status:'Pending'},...prev.payments]}));
    showToast(lang === 'ta' ? 'Withdrawal கோரிக்கை அனுப்பப்பட்டது.' : 'Withdrawal request submitted.');
  };

  const rejectNews = (id: string, reason: string) => {
    setState((prev) => {
      const target = prev.newsItems.find(n=>n.id===id);
      const owner = target?.authorPhone ? prev.subscribers.find(u=>u.phone===target.authorPhone) : undefined;
      return {
        ...prev,
        newsItems: prev.newsItems.map((n) => n.id === id ? {...n,status:'rejected',rejectionReason:reason || 'Could not verify local source details.'} : n),
        notifications: owner ? [{id:`notification-${Date.now()}`,userId:owner.id,title:'News rejected',message:`Your news was rejected. Reason: ${reason || 'Could not verify local source details.'}`,date:new Date().toISOString(),read:false},...(prev.notifications || [])] : prev.notifications || [],
      };
    });
    showToast(lang === 'ta' ? 'செய்தி நிராகரிக்கப்பட்டது.' : 'Submission marked as rejected.');
  };

  const addAdvertisement = (payload: AddAdPayload) => {
    const newAd: Advertisement = {
      id: `ad-${Date.now()}`,
      sponsorName: payload.sponsorName,
      category: payload.category,
      titleTa: payload.titleTa,
      titleEn: payload.titleEn || payload.titleTa,
      offerTa: payload.offerTa,
      offerEn: payload.offerEn || payload.offerTa,
      contactPhone: payload.contactPhone,
      location: payload.location,
      imageUrl: payload.imageUrl,
      durationDays: payload.durationDays,
      startDate: payload.startDate,
      endDate: payload.endDate,
      paymentAmount: payload.paymentAmount,
      paymentStatus: payload.paymentStatus,
      activeInCarousel: payload.activeInCarousel,
      impressions: 0,
      clicks: 0,
      mediaType: payload.mediaType || 'image',
      displaySeconds: Math.max(1, payload.displaySeconds || 5),
    };

    const newPayment: PaymentRecord = {
      id: `pay-ad-${Date.now()}`,
      type: 'Advertisement',
      partyName: payload.sponsorName,
      description: `${payload.durationDays}-Day ${payload.category} Carousel Ad`,
      amount: payload.paymentAmount,
      date: payload.startDate,
      method: 'UPI / Bank Transfer',
      status: payload.paymentStatus === 'Paid' ? 'Completed' : 'Pending',
    };

    setState((prev) => ({
      ...prev,
      ads: [newAd, ...prev.ads],
      payments: [newPayment, ...prev.payments],
    }));

    showToast(
      lang === 'ta'
        ? 'புதிய விளம்பரம் கேரசலில் சேர்க்கப்பட்டது.'
        : 'Sponsor advertisement added and logged in revenue ledger.'
    );
  };

  const updateAdvertisement = (id:string, updates:Partial<Advertisement>) => setState(prev => ({...prev,ads:prev.ads.map(a=>a.id===id?{...a,...updates}:a)}));

  const toggleAdCarousel = (id: string) => {
    setState((prev) => ({
      ...prev,
      ads: prev.ads.map((a) => (a.id === id ? { ...a, activeInCarousel: !a.activeInCarousel } : a)),
    }));
  };

  const recordAdClick = (id: string) => {
    setState((prev) => ({
      ...prev,
      ads: prev.ads.map((a) => (a.id === id ? { ...a, clicks: a.clicks + 1, impressions: a.impressions + 1 } : a)),
    }));
  };

  const registerUser = (payload: RegisterUserPayload): SubscriberUser => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === payload.planTier) ?? SUBSCRIPTION_PLANS[0];
    const today = '2026-11-30';
    const newUser: SubscriberUser = {
      id: `user-${Date.now()}`,
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      district: payload.district,
      planTier: payload.planTier,
      registeredDate: today,
      lastPaymentDate: plan.priceMonthly > 0 ? today : '—',
      totalPaid: plan.priceMonthly,
      status: plan.priceMonthly > 0 ? 'Active' : 'Trial',
    };

    const newPayments: PaymentRecord[] =
      plan.priceMonthly > 0
        ? [
            {
              id: `pay-sub-${Date.now()}`,
              type: 'Subscription',
              partyName: payload.name,
              description: `${plan.nameEn} (New Sign-Up)`,
              amount: plan.priceMonthly,
              date: today,
              method: payload.paymentMethod || 'UPI',
              status: 'Completed',
            },
          ]
        : [];

    setState((prev) => ({
      ...prev,
      subscribers: [newUser, ...prev.subscribers],
      payments: [...newPayments, ...prev.payments],
      currentUserId: newUser.id,
      readStoryIds: [],
    }));

    showToast(
      lang === 'ta'
        ? `வரவேற்கிறோம் ${payload.name}! உங்கள் கணக்கு பதிவு செய்யப்பட்டது.`
        : `Welcome ${payload.name}! Account registered.`
    );
    return newUser;
  };

  const updateUserProfile = (
    userId: string,
    updates: Pick<SubscriberUser, 'name' | 'phone' | 'email' | 'district'>
  ) => {
    const cleanUpdates = {
      name: updates.name.trim(),
      phone: updates.phone.trim(),
      email: updates.email.trim(),
      district: updates.district,
    };

    if (!cleanUpdates.name || !cleanUpdates.phone || !cleanUpdates.email) {
      showToast(
        lang === 'ta'
          ? 'பெயர், மொபைல் எண், மின்னஞ்சல் ஆகியவற்றை நிரப்பவும்.'
          : 'Please enter your name, mobile number and email.'
      );
      return;
    }

    setState((prev) => ({
      ...prev,
      subscribers: prev.subscribers.map((user) =>
        user.id === userId ? { ...user, ...cleanUpdates } : user
      ),
    }));

    showToast(lang === 'ta' ? 'சுயவிவரம் புதுப்பிக்கப்பட்டது.' : 'Profile updated successfully.');
  };

  const signInAsUser = (userId: string) => {
    setState((prev) => ({
      ...prev,
      currentUserId: userId,
    }));
    const user = state.subscribers.find((u) => u.id === userId);
    if (user) {
      showToast(
        lang === 'ta'
          ? `${user.name} கணக்கில் உள்நுழைந்தீர்கள்.`
          : `Signed in as ${user.name}.`
      );
    }
  };

  const signOut = () => {
    setState((prev) => ({
      ...prev,
      currentUserId: null,
    }));
    showToast(lang === 'ta' ? 'வெளியேறிவிட்டீர்கள்.' : 'Signed out.');
  };

  const upgradeUserPlan = (userId: string, planTier: PlanTier, method: string, paidAmount?: number) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planTier) ?? SUBSCRIPTION_PLANS[0];
    const targetUser = state.subscribers.find((u) => u.id === userId);
    if (!targetUser) return;
    const today = '2026-11-30';

    const actualAmount = paidAmount ?? plan.priceMonthly;
    const payment: PaymentRecord | null =
      actualAmount > 0
        ? {
            id: `pay-upg-${Date.now()}`,
            type: 'Subscription',
            partyName: targetUser.name,
            description: `${plan.nameEn} (Plan Activation)`,
            amount: actualAmount,
            date: today,
            method,
            status: 'Completed',
          }
        : null;

    setState((prev) => ({
      ...prev,
      subscribers: prev.subscribers.map((u) =>
        u.id === userId
          ? {
              ...u,
              planTier,
              lastPaymentDate: actualAmount > 0 ? today : u.lastPaymentDate,
              totalPaid: u.totalPaid + actualAmount,
              status: actualAmount > 0 ? 'Active' : 'Trial',
            }
          : u
      ),
      payments: payment ? [payment, ...prev.payments] : prev.payments,
    }));

    showToast(
      lang === 'ta'
        ? `${plan.nameTa} செயல்படுத்தப்பட்டது! இப்போது அனைத்து செய்திகளையும் அணுகலாம்.`
        : `${plan.nameEn} activated! Enjoy full access.`
    );
  };

  const resetDemoData = () => {
    const fresh = getDefaultState();
    setState(fresh);
    window.localStorage.removeItem(STORAGE_KEY);
    showToast(lang === 'ta' ? 'டெமோ தரவு மீட்டமைக்கப்பட்டது.' : 'Demo data reset to initial state.');
  };

  return (
    <NewsAppContext.Provider
      value={{
        view,
        setView,
        websiteSubView,
        setWebsiteSubView,
        mobileTab,
        setMobileTab,
        openPlansView,
        openSubmitView,
        lang,
        setLang,
        newsItems: state.newsItems,
        publishedNews,
        pendingCitizenNews,
        ads: state.ads,
        activeCarouselAds,
        subscribers: state.subscribers,
        payments: state.payments,
        currentUser,
        readStoryIds: state.readStoryIds,
        reporterEnquiries: state.reporterEnquiries || [],
        notifications: (state.notifications || []).filter(n => n.userId === currentUser?.id),
        freeReadsUsed,
        freeReadLimit,
        authModalOpen,
        setAuthModalOpen,
        selectedNewsId,
        setSelectedNewsId,
        canAccessNewsItem,
        markStoryRead,
        submitCitizenNews,
        publishAdminNews,
        approveNews,
        addNewsLike,
        addNewsComment,
        submitReporterEnquiry,
        updateReporterEnquiry,
        updateNews,
        withdrawWallet,
        rejectNews,
        addAdvertisement,
        toggleAdCarousel,
        updateAdvertisement,
        recordAdClick,
        registerUser,
        updateUserProfile,
        signInAsUser,
        signOut,
        upgradeUserPlan,
        resetDemoData,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </NewsAppContext.Provider>
  );
};

export function useNewsApp() {
  const ctx = useContext(NewsAppContext);
  if (!ctx) throw new Error('useNewsApp must be used inside NewsAppProvider');
  return ctx;
}
