import React, { useState } from 'react';
import { Upload, ShieldAlert, CheckCircle2, Clock, XCircle, ArrowRight } from 'lucide-react';
import { DISTRICTS } from '../data/seedData';
import { useNewsApp } from '../context/NewsAppContext';
import { District, NewsFormat } from '../types/news';

export const CitizenSubmitView: React.FC = () => {
  const {
    lang,
    currentUser,
    setAuthModalOpen,
    submitCitizenNews,
    newsItems,
    setView,
    showToast,
  } = useNewsApp();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [district, setDistrict] = useState<Exclude<District, 'All'>>('Chennai');
  const [format, setFormat] = useState<NewsFormat>('photo');
  const [mediaDataUrl, setMediaDataUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  const citizenSubmissions = newsItems.filter((n) => n.source === 'citizen');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (!title.trim() || !body.trim()) return;

    const created = submitCitizenNews({
      titleTa: title.trim(),
      titleEn: title.trim(),
      summaryTa: summary.trim() || body.trim().slice(0, 120),
      summaryEn: summary.trim() || body.trim().slice(0, 120),
      bodyTa: body.trim(),
      bodyEn: body.trim(),
      district,
      format,
      imageUrl:
        format === 'photo' && !mediaDataUrl
          ? '/src/assets/images/news_madurai_market_1796042159649.jpg'
          : undefined,
      mediaDataUrl: mediaDataUrl || undefined,
    });

    setJustSubmittedId(created.id);
    setTitle('');
    setSummary('');
    setBody('');
    setMediaDataUrl('');
    setFileName('');
    showToast(
      lang === 'ta'
        ? 'உங்கள் செய்தி சூப்பர் அட்மின் பரிசீலனைக்கு அனுப்பப்பட்டது! (நேரடி ஃபீடில் இன்னும் வெளியாகவில்லை)'
        : 'Submitted to Super Admin Moderation Queue. It will stay hidden from public feed until approved.'
    );
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 lg:pb-12">
      <div className="pb-6 border-b border-stone-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs text-[#9A3412] font-semibold">
            {lang === 'ta'
              ? 'பயனர் செய்தி அனுப்பும் மையம் · அட்மின் சரிபார்ப்பு கட்டாயம்'
              : 'Citizen Reporter Desk · Mandatory Admin Verification'}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            {lang === 'ta'
              ? 'நீங்கள் நேரில் பார்த்த உள்ளூர் செய்தியைப் பகிருங்கள்'
              : 'Submit Local News Spotted on the Ground'}
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            {lang === 'ta'
              ? 'நீங்கள் பயணம் செய்யும்போதோ உங்கள் ஊரிலோ நடக்கும் முக்கிய நிகழ்வை உரை, புகைப்படம், ஆடியோ அல்லது வீடியோவாக அனுப்பலாம்.'
              : 'Share events happening around your neighborhood or commute via text, photo, audio, or video.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setView('admin')}
          className="min-h-[40px] px-4 py-2 text-xs font-medium bg-[#F4F0E8] border border-stone-300 text-stone-900 rounded-lg hover:border-[#9A3412] hover:text-[#9A3412] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <span>
            {lang === 'ta' ? 'சூப்பர் அட்மின் சரிபார்ப்புப் பட்டியலைப் பார்க்க' : 'Open Admin Moderation Queue'}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Moderation Rule Banner */}
      <div className="my-6 p-4 bg-[#F4F0E8] border border-stone-200 rounded-xl flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#9A3412] shrink-0 mt-0.5" />
        <div className="text-sm text-stone-800 leading-relaxed">
          <span className="font-semibold">
            {lang === 'ta' ? 'முக்கிய விதிமுறை:' : 'Moderation Gate:'}
          </span>{' '}
          {lang === 'ta'
            ? 'வாசகர்கள் அனுப்பும் எந்தச் செய்தியும் நேரடியாக பொதுச் செய்தி ஃபீடிற்கு வராது. முதலில் சூப்பர் அட்மினுக்குச் சென்று சரிபார்க்கப்பட்ட பிறகே வாசகர்களின் ஆப் மற்றும் வெப்சைட்டில் வெளியாகும்.'
            : 'Customer-submitted stories never appear directly in the live public feed. They route exclusively to the Super Admin review queue first and go live only after Admin approval.'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="font-serif text-xl font-semibold text-stone-900">
              {lang === 'ta' ? 'புதிய செய்தி படிவம்' : 'New Citizen Dispatch'}
            </h2>
            <span className="text-xs text-stone-500">
              {currentUser ? currentUser.name : lang === 'ta' ? 'உள்நுழையவும்' : 'Sign in required'}
            </span>
          </div>

          {justSubmittedId && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {lang === 'ta'
                    ? 'செய்தி அட்மின் வரிசையில் சேர்க்கப்பட்டது!'
                    : 'Sent to Super Admin Queue!'}
                </p>
                <p className="text-xs text-amber-900 mt-0.5">
                  {lang === 'ta'
                    ? 'அட்மின் அப்ரூவ் செய்தவுடன் இது பொது ஃபீடில் தெரியும்.'
                    : 'Switch to Super Admin to review and publish this story live.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView('admin')}
                className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium bg-stone-900 text-white rounded-lg hover:bg-[#9A3412] whitespace-nowrap shrink-0"
              >
                {lang === 'ta' ? 'அட்மின் பக்கம் செல்க →' : 'Review in Super Admin →'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                {lang === 'ta' ? 'மாவட்டம்' : 'District'}
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value as Exclude<District, 'All'>)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#9A3412]"
              >
                {DISTRICTS.filter((d) => d.id !== 'All').map((d) => (
                  <option key={d.id} value={d.id}>
                    {lang === 'ta' ? `${d.labelTa} (${d.labelEn})` : d.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                {lang === 'ta' ? 'செய்தி வடிவம்' : 'News Format'}
              </label>
              <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#F4F0E8] border border-stone-200 rounded-lg">
                {(['text', 'photo', 'audio', 'video'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={`py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                      format === fmt
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-700 hover:text-stone-900'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5">
              {lang === 'ta' ? 'செய்தித் தலைப்பு *' : 'Headline *'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                lang === 'ta'
                  ? 'எ.கா. அண்ணா நகர் பூங்காவில் புதிய நடைபாதை விளக்குகள் அமைப்பு'
                  : 'e.g. New solar streetlamps installed along Anna Nagar main avenue'
              }
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#9A3412]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5">
              {lang === 'ta' ? 'சுருக்கக் குறிப்பு' : 'Short Summary'}
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder={
                lang === 'ta'
                  ? '1-2 வரிகளில் செய்தியின் சாராம்சம்'
                  : '1-2 sentence summary of what happened'
              }
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#9A3412]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5">
              {lang === 'ta' ? 'முழு விவரம் *' : 'Full News Report *'}
            </label>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                lang === 'ta'
                  ? 'இடம், நேரம் மற்றும் நடந்த நிகழ்வை முழுமையாகப் பதிவு செய்யவும்...'
                  : 'Describe location, time, and verified details you witnessed...'
              }
              className="w-full px-3 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#9A3412]"
            />
          </div>

          {format !== 'text' && (
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                {lang === 'ta'
                  ? `${format.toUpperCase()} கோப்பு இணைக்க (விருப்பம்)`
                  : `Attach ${format.toUpperCase()} File (Optional)`}
              </label>
              <label className="flex items-center justify-center gap-2 p-4 border border-dashed border-stone-300 rounded-lg bg-[#FBF9F5] cursor-pointer hover:border-[#9A3412] transition-colors">
                <Upload className="w-4 h-4 text-stone-600" />
                <span className="text-xs font-medium text-stone-700">
                  {fileName
                    ? fileName
                    : lang === 'ta'
                    ? 'புகைப்படம் / ஆடியோ / வீடியோ பதிவேற்ற கிளிக் செய்யவும்'
                    : `Choose local ${format} file to upload`}
                </span>
                <input
                  type="file"
                  accept={
                    format === 'photo'
                      ? 'image/*'
                      : format === 'audio'
                      ? 'audio/*'
                      : 'video/*'
                  }
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] py-2.5 px-5 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-[#9A3412] transition-colors"
          >
            {currentUser
              ? lang === 'ta'
                ? 'சூப்பர் அட்மின் பரிசீலனைக்கு அனுப்புக'
                : 'Submit for Super Admin Review'
              : lang === 'ta'
              ? 'உள்நுழைந்து செய்தி அனுப்புக'
              : 'Sign In to Submit'}
          </button>
        </form>

        {/* Right: Live Status Tracker of Citizen Submissions */}
        <aside className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-stone-100 pb-3">
            <h2 className="font-serif text-xl font-semibold text-stone-900">
              {lang === 'ta' ? 'சமர்ப்பிக்கப்பட்ட செய்திகளின் நிலை' : 'Citizen Submission Tracker'}
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              {lang === 'ta'
                ? 'அட்மின் அங்கீகரித்த செய்திகள் மட்டுமே நேரடி ஃபீடில் தெரியும்.'
                : 'Live status updates as Super Admin verifies reports.'}
            </p>
          </div>

          <div className="divide-y divide-stone-200">
            {citizenSubmissions.map((item) => (
              <div key={item.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-stone-700">
                    {item.district} · {item.format.toUpperCase()}
                  </span>
                  {item.status === 'pending' && (
                    <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{lang === 'ta' ? 'அட்மின் பரிசீலனையில்' : 'Pending Admin Review'}</span>
                    </span>
                  )}
                  {item.status === 'published' && (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{lang === 'ta' ? 'வெளியிடப்பட்டது' : 'Approved & Live'}</span>
                    </span>
                  )}
                  {item.status === 'rejected' && (
                    <span className="inline-flex items-center gap-1 font-medium text-red-700">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{lang === 'ta' ? 'நிராகரிக்கப்பட்டது' : 'Rejected'}</span>
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-base font-semibold text-stone-900">
                  {lang === 'ta' ? item.titleTa : item.titleEn}
                </h3>
                <p className="text-xs text-stone-500">
                  {item.authorName} · {item.dateLabel}
                </p>
                {item.status === 'rejected' && item.rejectionReason && (
                  <p className="text-xs text-red-700">{item.rejectionReason}</p>
                )}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
};
