import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Phone, MapPin, X } from 'lucide-react';
import { useNewsApp } from '../context/NewsAppContext';
import { Advertisement } from '../types/news';

export const SponsorCarousel: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { activeCarouselAds, lang, recordAdClick } = useNewsApp();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedAd, setSelectedAd] = useState<Advertisement | null>(null);

  useEffect(() => {
    if (activeCarouselAds.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeCarouselAds.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [activeCarouselAds.length, paused]);

  useEffect(() => {
    if (index >= activeCarouselAds.length && activeCarouselAds.length > 0) {
      setIndex(0);
    }
  }, [activeCarouselAds.length, index]);

  if (activeCarouselAds.length === 0) return null;

  const currentAd = activeCarouselAds[index % activeCarouselAds.length];

  const handleOpenAd = (ad: Advertisement) => {
    recordAdClick(ad.id);
    setSelectedAd(ad);
  };

  return (
    <section
      aria-label={lang === 'ta' ? 'உள்ளூர் வணிக விளம்பரங்கள்' : 'Local Sponsor Showcase'}
      className={compact ? 'my-4' : 'my-8'}
    >
      <div className="bg-[#F4F0E8] border border-stone-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-2.5 border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-stone-500 min-w-0">
            <span className="font-semibold text-stone-700 whitespace-nowrap">
              {lang === 'ta' ? 'உள்ளூர் வணிக ஆதரவு' : 'Local Sponsor Carousel'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{currentAd.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums whitespace-nowrap">
              {index + 1} / {activeCarouselAds.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume carousel' : 'Pause carousel'}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md text-stone-600 hover:bg-stone-200/70 transition-colors"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() =>
                setIndex((prev) => (prev - 1 + activeCarouselAds.length) % activeCarouselAds.length)
              }
              aria-label="Previous sponsor"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md text-stone-600 hover:bg-stone-200/70 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % activeCarouselAds.length)}
              aria-label="Next sponsor"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md text-stone-600 hover:bg-stone-200/70 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          className={`grid ${
            compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'
          } items-stretch`}
        >
          <div className={compact ? 'h-36' : 'md:col-span-5 h-52 md:h-auto min-h-[200px] bg-stone-200 relative'}>
            <img
              src={currentAd.imageUrl}
              alt={currentAd.sponsorName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div
            className={`${
              compact ? 'p-4' : 'md:col-span-7 p-5 sm:p-7'
            } flex flex-col justify-between gap-4`}
          >
            <div>
              <p className="text-xs text-stone-500">
                {currentAd.sponsorName} <span aria-hidden="true">·</span> {currentAd.location}
              </p>
              <h3
                className={`mt-1.5 font-serif font-semibold text-stone-900 leading-snug ${
                  compact ? 'text-base' : 'text-xl sm:text-2xl'
                }`}
              >
                {lang === 'ta' ? currentAd.titleTa : currentAd.titleEn}
              </h3>
              <p className="mt-2 text-sm text-stone-700 leading-relaxed">
                {lang === 'ta' ? currentAd.offerTa : currentAd.offerEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-200/80">
              <div className="flex items-center gap-1.5">
                {activeCarouselAds.map((ad, idx) => (
                  <button
                    key={ad.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`View sponsor ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === index ? 'w-6 bg-[#9A3412]' : 'w-2 bg-stone-300 hover:bg-stone-400'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleOpenAd(currentAd)}
                className="min-h-[40px] px-4 py-2 text-xs font-medium bg-stone-900 text-[#FBF9F5] rounded-lg hover:bg-[#9A3412] transition-colors whitespace-nowrap shrink-0"
              >
                {lang === 'ta' ? 'சலுகை விவரம் பார்க்க' : 'View Offer Details'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sponsor Detail Modal */}
      {selectedAd && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-[#FBF9F5] border border-stone-200 rounded-xl max-w-lg w-full overflow-hidden shadow-xl">
            <div className="relative h-48 bg-stone-200">
              <img
                src={selectedAd.imageUrl}
                alt={selectedAd.sponsorName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedAd(null)}
                aria-label="Close"
                className="absolute top-3 right-3 min-h-[40px] min-w-[40px] rounded-full bg-stone-900/80 text-white flex items-center justify-center hover:bg-stone-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs text-stone-500">
                  {selectedAd.category} <span aria-hidden="true">·</span> {selectedAd.sponsorName}
                </p>
                <h4 className="mt-1 font-serif text-xl font-semibold text-stone-900">
                  {lang === 'ta' ? selectedAd.titleTa : selectedAd.titleEn}
                </h4>
                <p className="mt-2 text-sm text-stone-700 leading-relaxed">
                  {lang === 'ta' ? selectedAd.offerTa : selectedAd.offerEn}
                </p>
              </div>

              <div className="pt-3 border-t border-stone-200 space-y-2 text-sm text-stone-700">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#9A3412] shrink-0" />
                  <span>{selectedAd.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#9A3412] shrink-0" />
                  <span className="font-mono tabular-nums">{selectedAd.contactPhone}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedAd(null)}
                  className="min-h-[40px] px-5 py-2 text-sm font-medium bg-stone-900 text-white rounded-lg hover:bg-[#9A3412] transition-colors"
                >
                  {lang === 'ta' ? 'மூடு' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
