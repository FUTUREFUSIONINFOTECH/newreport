import React, { useMemo, useState } from 'react';
import { Volume2, Film, Image as ImageIcon, FileText, Search, Lock } from 'lucide-react';
import { DISTRICTS, SUBSCRIPTION_PLANS } from '../data/seedData';
import { useNewsApp } from '../context/NewsAppContext';
import { District, NewsFormat, NewsItem } from '../types/news';
import { SponsorCarousel } from './SponsorCarousel';

export const NewsFeedView: React.FC = () => {
  const {
    publishedNews,
    lang,
    setLang,
    setSelectedNewsId,
    currentUser,
    freeReadsUsed,
    freeReadLimit,
    canAccessNewsItem,
    openSubmitView,
  } = useNewsApp();

  const [selectedDistrict, setSelectedDistrict] = useState<District>('All');
  const [selectedFormat, setSelectedFormat] = useState<'all' | NewsFormat>('all');
  const [query, setQuery] = useState('');

  const filteredNews = useMemo(() => {
    return publishedNews.filter((item) => {
      if (selectedDistrict !== 'All' && item.district !== selectedDistrict) return false;
      if (selectedFormat !== 'all' && item.format !== selectedFormat) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${item.titleTa} ${item.titleEn} ${item.summaryTa} ${item.summaryEn} ${item.district}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publishedNews, selectedDistrict, selectedFormat, query]);

  const leadStory = filteredNews[0] ?? null;
  const secondaryStories = filteredNews.slice(1, 4);
  const wireStories = filteredNews.slice(4);

  const activePlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === (currentUser?.planTier ?? 'free')) ?? SUBSCRIPTION_PLANS[0];

  const renderFormatIcon = (format: NewsFormat) => {
    if (format === 'audio') return <Volume2 className="w-3.5 h-3.5 text-[#9A3412]" />;
    if (format === 'video') return <Film className="w-3.5 h-3.5 text-[#1E3A8A]" />;
    if (format === 'photo') return <ImageIcon className="w-3.5 h-3.5 text-stone-600" />;
    return <FileText className="w-3.5 h-3.5 text-stone-600" />;
  };

  const renderLockNotice = (item: NewsItem) => {
    const access = canAccessNewsItem(item);
    if (access.allowed) return null;
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9A3412]">
        <Lock className="w-3 h-3" />
        <span>{lang === 'ta' ? 'சந்தா தேவை' : 'Subscriber'}</span>
      </span>
    );
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 lg:pb-12">
      {/* Editorial Utility Ribbon */}
      <section className="pb-5 border-b border-stone-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-stone-500">
            {lang === 'ta'
              ? 'தமிழ்நாடு உள்ளூர் பதிப்பு · நவம்பர் 30, 2026'
              : 'Tamil Nadu Regional Edition · November 30, 2026'}
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">
              {activePlan.id === 'free'
                ? lang === 'ta'
                  ? `இலவச வாசிப்பு: ${freeReadsUsed}/${freeReadLimit}`
                  : `Free Preview: ${freeReadsUsed}/${freeReadLimit} used`
                : `${lang === 'ta' ? activePlan.nameTa : activePlan.nameEn} · ₹${activePlan.priceMonthly}/mo`}
            </span>
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
            {lang === 'ta'
              ? 'தமிழ்நாட்டின் இன்றைய உள்ளூர் செய்திகள்'
              : 'Today Across Tamil Nadu'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Language Switcher */}
          <div className="flex items-center p-1 bg-[#F4F0E8] border border-stone-200 rounded-lg">
            <button
              type="button"
              onClick={() => setLang('ta')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                lang === 'ta' ? 'bg-stone-900 text-white' : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                lang === 'en' ? 'bg-stone-900 text-white' : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              English
            </button>
          </div>

          <button
            type="button"
            onClick={() => openSubmitView()}
            className="min-h-[38px] px-4 py-1.5 text-xs font-medium border border-stone-300 bg-white text-stone-900 rounded-lg hover:border-[#9A3412] hover:text-[#9A3412] transition-colors whitespace-nowrap shrink-0"
          >
            {lang === 'ta' ? '+ உங்கள் ஊர் செய்தியை அனுப்புக' : '+ Report Local News'}
          </button>
        </div>
      </section>

      {/* District & Format Filters + Search */}
      <section className="py-4 border-b border-stone-200 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {DISTRICTS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDistrict(d.id)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedDistrict === d.id
                  ? 'bg-[#9A3412] text-white'
                  : 'bg-[#F4F0E8] text-stone-700 hover:bg-stone-200'
              }`}
            >
              {lang === 'ta' ? d.labelTa : d.labelEn}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-1 bg-[#F4F0E8] border border-stone-200 rounded-lg">
            {(['all', 'text', 'photo', 'audio', 'video'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setSelectedFormat(fmt)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                  selectedFormat === fmt
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'ta' ? 'செய்தி தேடுக...' : 'Search stories...'}
              className="w-full min-h-[38px] pl-9 pr-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#9A3412]"
            />
          </div>
        </div>
      </section>

      {filteredNews.length === 0 ? (
        <div className="py-16 text-center space-y-3 border-b border-stone-200">
          <p className="font-serif text-xl text-stone-800">
            {lang === 'ta'
              ? 'இந்த வடிகட்டலுக்கு செய்திகள் இல்லை.'
              : 'No published stories match your current filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedDistrict('All');
              setSelectedFormat('all');
              setQuery('');
            }}
            className="min-h-[40px] px-4 py-2 text-xs font-medium bg-stone-900 text-white rounded-lg"
          >
            {lang === 'ta' ? 'அனைத்தையும் காட்டு' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <>
          {/* Tier 1: Lead Story (2-Column Balanced Split) */}
          {leadStory && (
            <section className="py-8 border-b border-stone-200">
              <article
                onClick={() => setSelectedNewsId(leadStory.id)}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch cursor-pointer group"
              >
                <div className="lg:col-span-7 min-h-[260px] lg:min-h-[360px] rounded-xl overflow-hidden border border-stone-200 bg-stone-200">
                  {leadStory.imageUrl || (leadStory.mediaDataUrl && leadStory.format === 'photo') ? (
                    <img
                      src={
                        leadStory.mediaDataUrl && leadStory.format === 'photo'
                          ? leadStory.mediaDataUrl
                          : leadStory.imageUrl
                      }
                      alt={lang === 'ta' ? leadStory.titleTa : leadStory.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.015] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#F4F0E8] flex items-center justify-center p-8">
                      <span className="font-serif text-2xl text-stone-500">
                        {leadStory.district}
                      </span>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between py-1 space-y-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                      <span className="font-semibold text-[#9A3412]">{leadStory.district}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadStory.dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 capitalize">
                        {renderFormatIcon(leadStory.format)}
                        {leadStory.format}
                      </span>
                      {renderLockNotice(leadStory)}
                    </div>

                    <h2 className="font-serif text-2xl sm:text-4xl font-bold text-stone-900 leading-tight [text-wrap:balance] group-hover:text-[#9A3412] transition-colors">
                      {lang === 'ta' ? leadStory.titleTa : leadStory.titleEn}
                    </h2>

                    <p className="text-base text-stone-600 leading-relaxed">
                      {lang === 'ta' ? leadStory.summaryTa : leadStory.summaryEn}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
                    <span className="text-xs text-stone-500 truncate">{leadStory.authorName}</span>
                    <span className="text-xs font-semibold text-stone-900 group-hover:text-[#9A3412] whitespace-nowrap shrink-0">
                      {lang === 'ta' ? 'முழு செய்தி வாசிக்க →' : 'Read Full Story →'}
                    </span>
                  </div>
                </div>
              </article>
            </section>
          )}

          {/* Non-Intrusive Advertisement Carousel */}
          <SponsorCarousel />

          {/* Tier 2: Secondary Features Grid */}
          {secondaryStories.length > 0 && (
            <section className="py-6 border-b border-stone-200">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif text-xl font-semibold text-stone-900">
                  {lang === 'ta' ? 'மாவட்டச் சிறப்புச் செய்திகள்' : 'District Dispatches & Bulletins'}
                </h2>
                <span className="text-xs text-stone-500 font-mono tabular-nums">
                  {secondaryStories.length} {lang === 'ta' ? 'செய்திகள்' : 'stories'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {secondaryStories.map((story) => {
                  const storyImg =
                    story.mediaDataUrl && story.format === 'photo'
                      ? story.mediaDataUrl
                      : story.imageUrl;
                  return (
                    <article
                      key={story.id}
                      onClick={() => setSelectedNewsId(story.id)}
                      className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer group hover:border-stone-400 transition-colors"
                    >
                      <div>
                        {storyImg ? (
                          <div className="h-44 bg-stone-200 overflow-hidden">
                            <img
                              src={storyImg}
                              alt={lang === 'ta' ? story.titleTa : story.titleEn}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                            />
                          </div>
                        ) : (
                          <div className="h-44 bg-[#F4F0E8] border-b border-stone-200 p-5 flex flex-col justify-between">
                            <div className="flex items-center gap-2 text-xs font-semibold text-stone-700">
                              {renderFormatIcon(story.format)}
                              <span className="capitalize">
                                {story.format === 'audio'
                                  ? lang === 'ta'
                                    ? 'ஆடியோ செய்தி'
                                    : 'Audio Bulletin'
                                  : story.format === 'video'
                                  ? lang === 'ta'
                                    ? 'வீடியோ அறிக்கை'
                                    : 'Video Report'
                                  : lang === 'ta'
                                  ? 'உள்ளூர் செய்தி'
                                  : 'Local Text'}
                              </span>
                            </div>
                            <p className="font-serif text-lg font-semibold text-stone-800 line-clamp-2">
                              {story.district}
                            </p>
                          </div>
                        )}

                        <div className="p-5 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                            <span className="font-semibold text-[#9A3412]">{story.district}</span>
                            <span aria-hidden="true">·</span>
                            <span>{story.dateLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 capitalize">
                              {renderFormatIcon(story.format)}
                              {story.audioDuration || story.videoDuration || story.format}
                            </span>
                            {renderLockNotice(story)}
                          </div>

                          <h3 className="font-serif text-lg font-semibold text-stone-900 leading-snug group-hover:text-[#9A3412] transition-colors">
                            {lang === 'ta' ? story.titleTa : story.titleEn}
                          </h3>

                          <p className="text-sm text-stone-600 line-clamp-2 leading-relaxed">
                            {lang === 'ta' ? story.summaryTa : story.summaryEn}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 py-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                        <span className="truncate">{story.authorName}</span>
                        <span className="font-medium text-stone-800 shrink-0">
                          {story.format === 'audio'
                            ? lang === 'ta'
                              ? 'கேட்க →'
                              : 'Listen →'
                            : story.format === 'video'
                            ? lang === 'ta'
                              ? 'பார்க்க →'
                              : 'Watch →'
                            : lang === 'ta'
                            ? 'வாசிக்க →'
                            : 'Read →'}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Tier 3: Quick District Wire */}
          {wireStories.length > 0 && (
            <section className="py-6">
              <h2 className="font-serif text-xl font-semibold text-stone-900 mb-4">
                {lang === 'ta' ? 'மேலும் மாவட்டச் செய்திகள்' : 'Regional Wire'}
              </h2>
              <div className="divide-y divide-stone-200 border-t border-b border-stone-200">
                {wireStories.map((story) => (
                  <article
                    key={story.id}
                    onClick={() => setSelectedNewsId(story.id)}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer group hover:bg-[#F4F0E8]/60 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                        <span className="font-semibold text-[#9A3412]">{story.district}</span>
                        <span aria-hidden="true">·</span>
                        <span>{story.dateLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 capitalize">
                          {renderFormatIcon(story.format)}
                          {story.format}
                        </span>
                        {story.source === 'citizen' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#1E3A8A] font-medium">
                              {lang === 'ta' ? 'வாசகர் செய்தி' : 'Citizen Verified'}
                            </span>
                          </>
                        )}
                        {renderLockNotice(story)}
                      </div>
                      <h3 className="font-serif text-base sm:text-lg font-semibold text-stone-900 group-hover:text-[#9A3412]">
                        {lang === 'ta' ? story.titleTa : story.titleEn}
                      </h3>
                    </div>

                    <span className="text-xs font-medium text-stone-700 group-hover:text-[#9A3412] shrink-0">
                      {lang === 'ta' ? 'திறக்க →' : 'Open →'}
                    </span>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
};
