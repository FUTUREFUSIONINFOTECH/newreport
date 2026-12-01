export type LanguageMode = 'ta' | 'en';

export type NewsFormat = 'text' | 'photo' | 'audio' | 'video';

export type NewsStatus = 'published' | 'pending' | 'rejected';

export type NewsSource = 'admin' | 'citizen' | 'reporter';

export type District =
  | 'All'
  | 'Chennai'
  | 'Madurai'
  | 'Coimbatore'
  | 'Trichy'
  | 'Salem'
  | 'Tirunelveli';

export type PlanTier = 'free' | 'basic' | 'plus' | 'super';

export type AdCategory = 'Jewellery' | 'Hotel & Food' | 'Bakery' | 'Textiles' | 'Local Retail' | 'Education' | 'Healthcare' | 'Automobile' | 'Real Estate' | 'Other';

export type AppView = 'website' | 'mobile' | 'admin';

export type WebsiteSubView = 'feed' | 'submit' | 'plans';

export interface NewsItem {
  id: string;
  titleTa: string;
  titleEn: string;
  summaryTa: string;
  summaryEn: string;
  bodyTa: string;
  bodyEn: string;
  district: Exclude<District, 'All'>;
  format: NewsFormat;
  status: NewsStatus;
  source: NewsSource;
  authorName: string;
  authorPhone?: string;
  dateLabel: string;
  publishedAt: string;
  readTimeMinutes: number;
  audioDuration?: string;
  videoDuration?: string;
  imageUrl?: string;
  mediaDataUrl?: string;
  views: number;
  featured?: boolean;
  rejectionReason?: string;
  rewardAmount?: number;
  likes?: number;
  comments?: { id: string; author: string; text: string; date: string }[];
  attachmentName?: string;
  attachmentDataUrl?: string;
}

export interface SubscriptionPlan {
  id: PlanTier;
  nameTa: string;
  nameEn: string;
  audienceTa: string;
  audienceEn: string;
  priceMonthly: number;
  dailyNewsLimit: number | 'unlimited';
  audioAccess: boolean;
  videoAccess: boolean;
  citizenUpload: boolean;
  familyDevices: number;
  featuresTa: string[];
  featuresEn: string[];
}

export interface Advertisement {
  id: string;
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
  impressions: number;
  clicks: number;
  mediaType?: 'image' | 'video' | 'text';
  displaySeconds?: number;
}

export interface SubscriberUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  district: Exclude<District, 'All'>;
  planTier: PlanTier;
  registeredDate: string;
  lastPaymentDate: string;
  totalPaid: number;
  status: 'Active' | 'Trial';
  role?: 'customer' | 'reporter';
  walletBalance?: number;
  bankAccount?: string;
}

export interface PaymentRecord {
  id: string;
  type: 'Subscription' | 'Advertisement' | 'News Reward' | 'Withdrawal';
  partyName: string;
  description: string;
  amount: number;
  date: string;
  method: string;
  status: 'Completed' | 'Pending';
}
