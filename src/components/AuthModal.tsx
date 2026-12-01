import React, { useState } from 'react';
import { X, UserCheck, LogOut } from 'lucide-react';
import { DISTRICTS, SUBSCRIPTION_PLANS } from '../data/seedData';
import { useNewsApp } from '../context/NewsAppContext';
import { District, PlanTier } from '../types/news';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    currentUser,
    subscribers,
    registerUser,
    signInAsUser,
    signOut,
    updateUserProfile,
    openPlansView,
    lang,
  } = useNewsApp();

  const [mode, setMode] = useState<'account' | 'register' | 'switch'>('account');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState<Exclude<District, 'All'>>('Chennai');
  const [planTier, setPlanTier] = useState<PlanTier>('plus');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileDistrict, setProfileDistrict] = useState<Exclude<District, 'All'>>('Chennai');

  if (!authModalOpen) return null;

  const activeTab = currentUser ? mode : mode === 'account' ? 'register' : mode;

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    registerUser({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || 'reader@nammaooru.in',
      district,
      planTier,
      paymentMethod: planTier === 'free' ? 'Free Trial' : 'UPI Instant',
    });
    setName('');
    setPhone('+91 ');
    setEmail('');
    setAuthModalOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FBF9F5] border border-stone-200 rounded-xl max-w-lg w-full overflow-hidden shadow-xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <h3 className="font-serif text-xl font-semibold text-stone-900">
            {lang === 'ta' ? 'வாசகர் கணக்கு & பதிவு' : 'Reader Account & Registration'}
          </h3>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-stone-500 hover:bg-stone-200/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4 flex items-center gap-2 border-b border-stone-200 pb-3">
          {currentUser && (
            <button
              type="button"
              onClick={() => setMode('account')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'account'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:bg-stone-200/60'
              }`}
            >
              {lang === 'ta' ? 'என் கணக்கு' : 'My Account'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'register'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:bg-stone-200/60'
            }`}
          >
            {lang === 'ta' ? 'புதிய பதிவு (Sign Up)' : 'New Sign Up'}
          </button>
          <button
            type="button"
            onClick={() => setMode('switch')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'switch'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:bg-stone-200/60'
            }`}
          >
            {lang === 'ta' ? 'கணக்கு மாற்று (Sign In)' : 'Switch / Sign In'}
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {activeTab === 'account' && currentUser && (
            <div className="space-y-4">
              {isEditingProfile ? (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateUserProfile(currentUser.id, {
                      name: profileName,
                      phone: profilePhone,
                      email: profileEmail,
                      district: profileDistrict,
                    });
                    setIsEditingProfile(false);
                  }}
                >
                  <div>
                    <h4 className="font-serif text-lg font-bold text-stone-900">
                      {lang === 'ta' ? 'சுயவிவரத்தைத் திருத்து' : 'Edit Profile'}
                    </h4>
                    <p className="mt-1 text-xs text-stone-500">
                      {lang === 'ta' ? 'உங்கள் கணக்கு விவரங்களை மாற்றவும்.' : 'Update your account information.'}
                    </p>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-700">
                      {lang === 'ta' ? 'முழு பெயர்' : 'Full Name'}
                    </label>
                    <input required value={profileName} onChange={(e) => setProfileName(e.target.value)}
                      className="min-h-[42px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#9A3412] focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-700">
                      {lang === 'ta' ? 'மொபைல் எண்' : 'Mobile Number'}
                    </label>
                    <input required type="tel" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)}
                      className="min-h-[42px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#9A3412] focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-700">
                      {lang === 'ta' ? 'மின்னஞ்சல் முகவரி' : 'Email Address'}
                    </label>
                    <input required type="email" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)}
                      className="min-h-[42px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#9A3412] focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-stone-700">
                      {lang === 'ta' ? 'மாவட்டம்' : 'District'}
                    </label>
                    <select value={profileDistrict} onChange={(e) => setProfileDistrict(e.target.value as Exclude<District, 'All'>)}
                      className="min-h-[42px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#9A3412] focus:outline-none">
                      {DISTRICTS.filter((d) => d.id !== 'All').map((d) => (
                        <option key={d.id} value={d.id}>{lang === 'ta' ? `${d.labelTa} (${d.labelEn})` : d.labelEn}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="min-h-[44px] flex-1 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#9A3412]">
                      {lang === 'ta' ? 'மாற்றங்களைச் சேமி' : 'Save Changes'}
                    </button>
                    <button type="button" onClick={() => setIsEditingProfile(false)}
                      className="min-h-[44px] rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100">
                      {lang === 'ta' ? 'ரத்து செய்' : 'Cancel'}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="rounded-2xl border border-stone-200 bg-[#F4F0E8] p-5">
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-stone-900 text-2xl font-bold text-white">
                        {currentUser.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold tracking-widest text-stone-500">CUSTOMER PROFILE</p>
                        <h4 className="mt-1 break-words font-serif text-xl font-bold text-stone-900">{currentUser.name}</h4>
                        <p className="mt-1 text-xs text-stone-600">{currentUser.status}</p>
                      </div>
                    </div>
                    <div className="mt-5 space-y-4 border-t border-stone-200 pt-4">
                      <div>
                        <p className="text-xs text-stone-500">{lang === 'ta' ? 'மொபைல் எண்' : 'Mobile Number'}</p>
                        <p className="mt-1 break-words text-sm font-semibold text-stone-900">{currentUser.phone}</p>
                      </div>
                      <div>
                        <p className="text-xs text-stone-500">{lang === 'ta' ? 'மின்னஞ்சல் முகவரி' : 'Email Address'}</p>
                        <p className="mt-1 break-all text-sm font-semibold text-stone-900">{currentUser.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-stone-500">{lang === 'ta' ? 'மாவட்டம்' : 'District'}</p>
                        <p className="mt-1 text-sm font-semibold text-stone-900">{currentUser.district}</p>
                      </div>
                      <div className="rounded-xl border border-stone-200 bg-white p-4">
                        <p className="text-xs text-stone-500">{lang === 'ta' ? 'தற்போதைய சந்தா திட்டம்' : 'Current Subscription Plan'}</p>
                        <p className="mt-1 text-lg font-bold text-[#9A3412]">
                          {SUBSCRIPTION_PLANS.find((p) => p.id === currentUser.planTier)?.[lang === 'ta' ? 'nameTa' : 'nameEn'] || currentUser.planTier}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={() => {
                    setProfileName(currentUser.name || '');
                    setProfilePhone(currentUser.phone || '');
                    setProfileEmail(currentUser.email || '');
                    setProfileDistrict(currentUser.district);
                    setIsEditingProfile(true);
                  }} className="min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-800 hover:bg-stone-100">
                    {lang === 'ta' ? 'சுயவிவரத்தைத் திருத்து' : 'Edit Profile'}
                  </button>
                  <button type="button" onClick={() => {
                    setAuthModalOpen(false);
                    openPlansView();
                  }} className="min-h-[46px] w-full rounded-xl bg-[#9A3412] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7C2D12]">
                    {lang === 'ta' ? 'சந்தா திட்டத்தை நிர்வகிக்க / மேம்படுத்த' : 'Manage / Upgrade Subscription'}
                  </button>
                  <button type="button" onClick={() => {
                    signOut();
                    setIsEditingProfile(false);
                    setMode('register');
                  }} className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-stone-300 px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100">
                    <LogOut className="h-4 w-4" />
                    <span>{lang === 'ta' ? 'வெளியேறு' : 'Sign Out'}</span>
                  </button>
                </>
              )}
            </div>
          )}

          {activeTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <p className="text-xs text-stone-600 leading-relaxed">
                {lang === 'ta'
                  ? 'புதிய வாசகராகப் பதிவு செய்யுங்கள். உங்கள் விவரங்கள் உடனடியாக சூப்பர் அட்மின் சந்தாதாரர் பட்டியலில் சேர்க்கப்படும்.'
                  : 'Create a customer account. Your registration and plan payment appear immediately in the Super Admin ledger.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    {lang === 'ta' ? 'முழு பெயர் *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === 'ta' ? 'எ.கா. விக்னேஷ் நடராஜன்' : 'e.g. Vignesh Natarajan'}
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#9A3412]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    {lang === 'ta' ? 'தொலைபேசி எண் *' : 'Mobile Number *'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98400 00000"
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg font-mono focus:outline-none focus:border-[#9A3412]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    {lang === 'ta' ? 'மின்னஞ்சல்' : 'Email'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#9A3412]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    {lang === 'ta' ? 'மாவட்டம்' : 'District'}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value as Exclude<District, 'All'>)}
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#9A3412]"
                  >
                    {DISTRICTS.filter((d) => d.id !== 'All').map((d) => (
                      <option key={d.id} value={d.id}>
                        {lang === 'ta' ? `${d.labelTa} (${d.labelEn})` : d.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  {lang === 'ta' ? 'சந்தா திட்டத்தைத் தேர்ந்தெடுக்கவும்' : 'Select Plan'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setPlanTier(plan.id)}
                      className={`p-3 text-left rounded-lg border transition-colors ${
                        planTier === plan.id
                          ? 'border-[#9A3412] bg-[#9A3412]/5'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="text-xs font-semibold text-stone-900">
                        {lang === 'ta' ? plan.nameTa : plan.nameEn}
                      </div>
                      <div className="text-sm font-mono tabular-nums text-[#9A3412] mt-0.5">
                        ₹{plan.priceMonthly}/mo
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 px-4 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-[#9A3412] transition-colors"
              >
                {lang === 'ta' ? 'பதிவு செய்து தொடங்குக' : 'Complete Registration'}
              </button>
            </form>
          )}

          {activeTab === 'switch' && (
            <div className="space-y-2.5">
              <p className="text-xs text-stone-600 mb-2">
                {lang === 'ta'
                  ? 'சோதனைக்காகப் பதிவு செய்யப்பட்ட வாசகர் கணக்குகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்:'
                  : 'Select any registered demo account to test Free vs Paid access levels:'}
              </p>
              {subscribers.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    signInAsUser(sub.id);
                    setAuthModalOpen(false);
                  }}
                  className={`w-full p-3.5 text-left rounded-lg border flex items-center justify-between gap-3 transition-colors ${
                    currentUser?.id === sub.id
                      ? 'border-[#9A3412] bg-[#9A3412]/5'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-stone-900">{sub.name}</p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {sub.district} · {sub.phone}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono uppercase font-semibold text-[#9A3412]">
                      {sub.planTier}
                    </span>
                    {currentUser?.id === sub.id && (
                      <div className="flex items-center justify-end gap-1 text-[11px] text-stone-600 mt-0.5">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
