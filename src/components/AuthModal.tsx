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
    openPlansView,
    lang,
  } = useNewsApp();

  const [mode, setMode] = useState<'account' | 'register' | 'switch'>('account');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState<Exclude<District, 'All'>>('Chennai');
  const [planTier, setPlanTier] = useState<PlanTier>('plus');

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
              <div className="p-4 bg-[#F4F0E8] border border-stone-200 rounded-lg space-y-2">
                <p className="text-xs text-stone-500">
                  {currentUser.district} <span aria-hidden="true">·</span>{' '}
                  {currentUser.status}
                </p>
                <p className="font-serif text-lg font-semibold text-stone-900">
                  {currentUser.name}
                </p>
                <p className="text-sm text-stone-700 font-mono tabular-nums">
                  {currentUser.phone} · {currentUser.email}
                </p>
                <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-sm">
                  <span className="text-stone-600">
                    {lang === 'ta' ? 'தற்போதைய திட்டம்' : 'Current Plan'}
                  </span>
                  <span className="font-semibold text-[#9A3412]">
                    {SUBSCRIPTION_PLANS.find((p) => p.id === currentUser.planTier)?.[
                      lang === 'ta' ? 'nameTa' : 'nameEn'
                    ]}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalOpen(false);
                    openPlansView();
                  }}
                  className="flex-1 min-h-[44px] px-4 py-2 text-sm font-medium bg-[#9A3412] text-white rounded-lg hover:bg-[#7C2D12] transition-colors"
                >
                  {lang === 'ta' ? 'திட்டத்தை மேம்படுத்துக' : 'Manage / Upgrade Plan'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setMode('register');
                  }}
                  className="min-h-[44px] px-4 py-2 text-sm font-medium border border-stone-300 text-stone-700 rounded-lg hover:bg-stone-100 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{lang === 'ta' ? 'வெளியேறு' : 'Sign Out'}</span>
                </button>
              </div>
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
