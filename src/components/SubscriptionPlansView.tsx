import React, { useState } from 'react';
import { Check, Lock, X } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../data/seedData';
import { useNewsApp } from '../context/NewsAppContext';
import { SubscriptionPlan } from '../types/news';

export const SubscriptionPlansView: React.FC = () => {
  const {
    lang,
    currentUser,
    upgradeUserPlan,
    setAuthModalOpen,
    freeReadsUsed,
    freeReadLimit,
  } = useNewsApp();

  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('GPay / PhonePe UPI');
  const [billingCycle, setBillingCycle] = useState<'monthly'|'yearly'>('monthly');

  const paidPlans = SUBSCRIPTION_PLANS.filter((p) => p.id !== 'free');
  const freePlan = SUBSCRIPTION_PLANS.find((p) => p.id === 'free')!;

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (plan.id === 'free') {
      upgradeUserPlan(currentUser.id, 'free', 'Free Tier');
      return;
    }
    setCheckoutPlan(plan);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPlan || !currentUser) return;
    upgradeUserPlan(currentUser.id, checkoutPlan.id, `${paymentMethod} (${billingCycle})`, billingCycle === 'yearly' ? checkoutPlan.priceMonthly * 12 : checkoutPlan.priceMonthly);
    setCheckoutPlan(null);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 lg:pb-14">
      <div className="pb-6 border-b border-stone-200 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#9A3412]">
            {lang === 'ta'
              ? 'வாசகர் சந்தா திட்டங்கள் · கட்டண அணுகல்'
              : 'Reader Membership · 3 Paid Tiers + Free Preview'}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            {lang === 'ta'
              ? 'தமிழ்நாடு உள்ளூர் செய்திகளுக்கான உங்கள் திட்டத்தைத் தேர்ந்தெடுக்கவும்'
              : 'Choose Your Tamil Nadu News Subscription'}
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            {lang === 'ta'
              ? 'இலவசப் பயனர்களுக்கு தினமும் 3 செய்திகள் மட்டுமே கிடைக்கும். வரம்பற்ற செய்திகள், ஆடியோ மற்றும் வீடியோ அறிக்கைகளுக்குக் கீழே உள்ள 3 திட்டங்களில் ஒன்றைத் தேர்ந்தெடுக்கவும்.'
              : 'Free preview accounts are capped at 3 stories per day without audio or video. Select any of the 3 paid plans below to unlock complete regional coverage.'}
          </p>
        </div>

        <div className="p-3.5 bg-[#F4F0E8] border border-stone-200 rounded-xl text-xs space-y-1 shrink-0">
          <div className="text-stone-500">
            {lang === 'ta' ? 'தற்போதைய கணக்கு நிலை' : 'Active Account Status'}
          </div>
          <div className="font-semibold text-stone-900">
            {currentUser
              ? `${currentUser.name} · ${currentUser.planTier.toUpperCase()}`
              : lang === 'ta'
              ? 'உள்நுழையவில்லை'
              : 'Guest Preview'}
          </div>
          {(!currentUser || currentUser.planTier === 'free') && (
            <div className="text-[#9A3412] font-mono tabular-nums">
              {lang === 'ta'
                ? `இன்றைய இலவச வாசிப்பு: ${freeReadsUsed}/${freeReadLimit}`
                : `Free Reads Used: ${freeReadsUsed}/${freeReadLimit}`}
            </div>
          )}
        </div>
      </div>

      {/* Free Preview Strip */}
      <section className="my-6 p-5 bg-[#F4F0E8] border border-stone-200 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="font-semibold text-stone-800">
              {lang === 'ta' ? freePlan.nameTa : freePlan.nameEn}
            </span>
            <span aria-hidden="true">·</span>
            <span>₹0 / month</span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'ta' ? 'தினசரி 3 செய்திகள் மட்டும்' : '3 Stories/Day Limit'}</span>
          </div>
          <p className="text-sm text-stone-700">
            {lang === 'ta' ? freePlan.audienceTa : freePlan.audienceEn} —{' '}
            {lang === 'ta'
              ? 'ஆடியோ மற்றும் வீடியோ செய்திகள் பூட்டப்பட்டிருக்கும்.'
              : 'Audio & Video bulletins remain locked.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSelectPlan(freePlan)}
          disabled={currentUser?.planTier === 'free'}
          className="min-h-[40px] px-4 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          {currentUser?.planTier === 'free'
            ? lang === 'ta'
              ? 'தற்போதைய திட்டம்'
              : 'Current Plan'
            : lang === 'ta'
            ? 'இலவச நிலைக்கு மாற்று'
            : 'Switch to Free'}
        </button>
      </section>

      <div className="flex items-center justify-between gap-3 my-6">
        <div><h2 className="font-serif text-xl font-semibold text-stone-900">{lang === 'ta' ? 'சந்தா கால அளவு' : 'Choose subscription period'}</h2><p className="text-xs text-stone-500">{lang === 'ta' ? 'மாதாந்திர அல்லது வருடாந்திர சந்தா' : 'Select monthly or yearly billing'}</p></div>
        <div className="inline-flex rounded-lg border border-stone-200 bg-white p-1">
          <button type="button" onClick={()=>setBillingCycle('monthly')} className={`px-4 py-2 rounded-md text-xs font-semibold ${billingCycle==='monthly'?'bg-stone-900 text-white':'text-stone-600'}`}>Monthly</button>
          <button type="button" onClick={()=>setBillingCycle('yearly')} className={`px-4 py-2 rounded-md text-xs font-semibold ${billingCycle==='yearly'?'bg-stone-900 text-white':'text-stone-600'}`}>Yearly · Yearly</button>
        </div>
      </div>

      {/* 3 Paid Subscription Plans */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-8 items-stretch">
        {paidPlans.map((plan) => {
          const isCurrent = currentUser?.planTier === plan.id;
          const isRecommended = plan.id === 'plus';
          const features = lang === 'ta' ? plan.featuresTa : plan.featuresEn;

          return (
            <div
              key={plan.id}
              className={`rounded-xl p-6 flex flex-col justify-between border transition-colors ${
                isRecommended
                  ? 'bg-white border-[#9A3412] shadow-sm'
                  : 'bg-white border-stone-200'
              }`}
            >
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <p className="text-xs text-stone-500">
                    {lang === 'ta' ? plan.audienceTa : plan.audienceEn}
                  </p>
                  <h2 className="font-serif text-xl font-bold text-stone-900">
                    {lang === 'ta' ? plan.nameTa : plan.nameEn}
                  </h2>
                </div>

                <div className="pb-5 border-b border-stone-200 flex items-baseline gap-1.5">
                  <span className="font-serif text-4xl font-bold text-stone-900 font-mono tabular-nums">
                    ₹{billingCycle === 'yearly' ? plan.priceMonthly * 12 : plan.priceMonthly}
                  </span>
                  <span className="text-xs text-stone-500">
                    / {billingCycle === 'yearly' ? (lang === 'ta' ? 'வருடம்' : 'year') : (lang === 'ta' ? 'மாதம்' : 'month')}
                  </span>
                </div>

                <ul className="space-y-3 text-sm text-stone-700">
                  {features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#9A3412] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan)}
                  disabled={isCurrent}
                  className={`w-full min-h-[44px] py-2.5 px-4 rounded-lg text-sm font-medium transition-colors ${
                    isCurrent
                      ? 'bg-stone-100 text-stone-500 cursor-default'
                      : isRecommended
                      ? 'bg-[#9A3412] text-white hover:bg-[#7C2D12]'
                      : 'bg-stone-900 text-white hover:bg-[#9A3412]'
                  }`}
                >
                  {isCurrent
                    ? lang === 'ta'
                      ? 'செயலில் உள்ள திட்டம்'
                      : 'Active Plan'
                    : lang === 'ta'
                    ? `₹${billingCycle === 'yearly' ? plan.priceMonthly * 12 : plan.priceMonthly} செலுத்தித் தொடங்குக`
                    : `Subscribe for ₹${billingCycle === 'yearly' ? plan.priceMonthly * 12 : plan.priceMonthly}/${billingCycle === 'yearly' ? 'yr' : 'mo'}`}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Concrete Comparison Matrix */}
      <section className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200">
          <h3 className="font-serif text-lg font-semibold text-stone-900">
            {lang === 'ta' ? 'திட்டங்களின் ஒப்பீட்டு அட்டவணை' : 'Plan Limits & Comparison Matrix'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F4F0E8] text-xs text-stone-600 border-b border-stone-200">
              <tr>
                <th className="py-3 px-6 font-semibold">
                  {lang === 'ta' ? 'வசதிகள்' : 'Capability'}
                </th>
                <th className="py-3 px-4 font-semibold">Free (₹0)</th>
                <th className="py-3 px-4 font-semibold">Basic (₹99)</th>
                <th className="py-3 px-4 font-semibold text-[#9A3412]">Plus (₹199)</th>
                <th className="py-3 px-4 font-semibold">Super (₹349)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              <tr>
                <td className="py-3.5 px-6 font-medium text-stone-800">
                  {lang === 'ta' ? 'தினசரி செய்தி வரம்பு' : 'Daily News Limit'}
                </td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-stone-600">3 / day</td>
                <td className="py-3.5 px-4 text-stone-900 font-medium">Unlimited</td>
                <td className="py-3.5 px-4 text-stone-900 font-medium">Unlimited</td>
                <td className="py-3.5 px-4 text-stone-900 font-medium">Unlimited</td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-medium text-stone-800">
                  {lang === 'ta' ? 'ஆடியோ செய்தித் தொகுப்பு' : 'Audio News Bulletins'}
                </td>
                <td className="py-3.5 px-4 text-stone-400">
                  <Lock className="w-4 h-4 inline" /> Locked
                </td>
                <td className="py-3.5 px-4 text-stone-400">
                  <Lock className="w-4 h-4 inline" /> Locked
                </td>
                <td className="py-3.5 px-4 text-emerald-700 font-medium">Included</td>
                <td className="py-3.5 px-4 text-emerald-700 font-medium">Included</td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-medium text-stone-800">
                  {lang === 'ta' ? 'வீடியோ கள அறிக்கைகள்' : 'Video Field Reports'}
                </td>
                <td className="py-3.5 px-4 text-stone-400">
                  <Lock className="w-4 h-4 inline" /> Locked
                </td>
                <td className="py-3.5 px-4 text-stone-400">
                  <Lock className="w-4 h-4 inline" /> Locked
                </td>
                <td className="py-3.5 px-4 text-emerald-700 font-medium">Included</td>
                <td className="py-3.5 px-4 text-emerald-700 font-medium">Included</td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-medium text-stone-800">
                  {lang === 'ta' ? 'சாதனங்களின் எண்ணிக்கை' : 'Simultaneous Devices'}
                </td>
                <td className="py-3.5 px-4 font-mono tabular-nums">1</td>
                <td className="py-3.5 px-4 font-mono tabular-nums">1</td>
                <td className="py-3.5 px-4 font-mono tabular-nums">2</td>
                <td className="py-3.5 px-4 font-mono tabular-nums">4</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Payment Confirmation Modal */}
      {checkoutPlan && currentUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleConfirmPayment}
            className="bg-[#FBF9F5] border border-stone-200 rounded-xl max-w-md w-full p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="font-serif text-xl font-semibold text-stone-900">
                {lang === 'ta' ? 'சந்தா கட்டணம் செலுத்துக' : 'Complete Plan Payment'}
              </h3>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                aria-label="Close"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-stone-500 hover:bg-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-[#F4F0E8] border border-stone-200 rounded-lg space-y-1">
              <p className="text-xs text-stone-500">{currentUser.name}</p>
              <p className="font-serif text-lg font-semibold text-stone-900">
                {lang === 'ta' ? checkoutPlan.nameTa : checkoutPlan.nameEn}
              </p>
              <p className="text-xl font-mono tabular-nums font-bold text-[#9A3412]">
                ₹{billingCycle === 'yearly' ? checkoutPlan.priceMonthly * 12 : checkoutPlan.priceMonthly} / {billingCycle === 'yearly' ? 'year' : 'month'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                {lang === 'ta' ? 'கட்டண முறை' : 'Payment Method'}
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
              >
                <option value="GPay / PhonePe UPI">GPay / PhonePe UPI</option>
                <option value="Debit / Credit Card">Debit / Credit Card</option>
                <option value="NetBanking">NetBanking</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] py-2.5 px-4 bg-[#9A3412] text-white text-sm font-medium rounded-lg hover:bg-[#7C2D12] transition-colors"
            >
              {lang === 'ta'
                ? `₹${billingCycle === 'yearly' ? checkoutPlan.priceMonthly * 12 : checkoutPlan.priceMonthly} செலுத்தி செயல்படுத்துக`
                : `Pay ₹${billingCycle === 'yearly' ? checkoutPlan.priceMonthly * 12 : checkoutPlan.priceMonthly} & Activate`}
            </button>
          </form>
        </div>
      )}
    </main>
  );
};
