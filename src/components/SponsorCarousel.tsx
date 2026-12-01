import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Phone,
  MapPin,
  X,
  Megaphone,
  Tag,
} from 'lucide-react';
import { useNewsApp } from '../context/NewsAppContext';
import { Advertisement } from '../types/news';

export const SponsorCarousel: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const { activeCarouselAds, lang, recordAdClick } = useNewsApp();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedAd, setSelectedAd] = useState<Advertisement | null>(null);
  const [failedImageKey, setFailedImageKey] = useState<string | null>(null);

  useEffect(() => {
    if (activeCarouselAds.length <= 1 || paused) return;

    const seconds = activeCarouselAds[index]?.displaySeconds || 5;
    const timer = window.setTimeout(() => {
      setIndex((previous) => (previous + 1) % activeCarouselAds.length);
    }, seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [activeCarouselAds.length, paused, index, activeCarouselAds]);

  useEffect(() => {
    setIndex((previous) =>
      activeCarouselAds.length > 0
        ? previous % activeCarouselAds.length
        : 0
    );
  }, [activeCarouselAds.length]);

  if (activeCarouselAds.length === 0) return null;

  const currentAd = activeCarouselAds[index];
  const currentImageKey = `${currentAd.id}:${currentAd.imageUrl || ''}`;
  const imageFailed = failedImageKey === currentImageKey;

  const handleOpenAd = (ad: Advertisement) => {
    recordAdClick(ad.id);
    setSelectedAd(ad);
    setPaused(true);
  };

  const closeModal = () => {
    setSelectedAd(null);
    setPaused(false);
  };

  return (
    <section
      aria-label={lang === 'ta' ? 'ஸ்பான்சர் விளம்பரங்கள்' : 'Sponsored advertisements'}
      className={compact ? 'my-4' : 'my-8'}
    >
      <div className="overflow-hidden rounded-2xl border-2 border-amber-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-amber-200 bg-[#FFF7E8] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100">
              <Megaphone className="h-4 w-4 text-amber-800" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-amber-950">
                {lang === 'ta' ? 'ஸ்பான்சர் விளம்பரம்' : 'SPONSORED ADVERTISEMENT'}
              </p>
              <p className="text-[10px] text-amber-800">
                {lang === 'ta' ? 'உள்ளூர் வணிக விளம்பரங்கள்' : 'Local Business Promotions'}
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-md bg-amber-200 px-2.5 py-1 text-[10px] font-bold text-amber-950">
            ADVERTISEMENT
          </span>
        </div>

        <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'} items-stretch`}>
          <div className={compact ? 'h-40 bg-stone-100' : 'h-52 min-h-[230px] bg-stone-100 md:col-span-5 md:h-auto'}>
            {currentAd.mediaType === 'video' && currentAd.imageUrl ? (
              <video key={currentImageKey} src={currentAd.imageUrl} autoPlay muted playsInline className="h-full w-full object-cover" />
            ) : currentAd.mediaType === 'text' ? (
              <div className="flex h-full w-full items-center justify-center bg-[#FFF7E8] p-5 text-center text-lg font-semibold text-amber-950">{lang === 'ta' ? currentAd.titleTa : currentAd.titleEn}</div>
            ) : currentAd.imageUrl && !imageFailed ? (
              <img
                key={currentImageKey}
                src={currentAd.imageUrl}
                alt={`${currentAd.sponsorName} advertisement`}
                className="h-full w-full object-cover"
                onError={() => setFailedImageKey(currentImageKey)}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#FFF7E8] px-4 text-center text-amber-900">
                <Megaphone className="h-9 w-9" />
                <span className="text-sm font-semibold">{currentAd.sponsorName}</span>
                <span className="text-xs">Advertisement image unavailable</span>
              </div>
            )}
          </div>

          <div className={`${compact ? 'p-4' : 'p-5 sm:p-7 md:col-span-7'} flex flex-col justify-between gap-4`}>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-amber-800">{currentAd.sponsorName}</span>
                <span aria-hidden="true" className="text-stone-400">·</span>
                <span className="text-xs text-stone-500">{currentAd.category}</span>
              </div>

              <h3 className={`font-serif font-bold leading-snug text-stone-900 ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>
                {lang === 'ta' ? currentAd.titleTa : currentAd.titleEn}
              </h3>

              <p className="text-sm leading-relaxed text-stone-600">
                {lang === 'ta' ? currentAd.offerTa : currentAd.offerEn}
              </p>

              <div className="flex items-center gap-1.5 text-xs text-stone-500">
                <MapPin className="h-3.5 w-3.5 text-amber-700" />
                <span>{currentAd.location}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
              <div className="flex items-center gap-1">
                {activeCarouselAds.map((ad, adIndex) => (
                  <button
                    key={ad.id}
                    type="button"
                    onClick={() => setIndex(adIndex)}
                    aria-label={`View advertisement ${adIndex + 1}`}
                    aria-current={adIndex === index ? 'true' : undefined}
                    className={`h-2 rounded-full transition-all ${
                      adIndex === index ? 'w-6 bg-amber-700' : 'w-2 bg-stone-300 hover:bg-stone-400'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPaused((previous) => !previous)}
                  aria-label={paused ? 'Resume carousel' : 'Pause carousel'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100"
                >
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((previous) => (previous - 1 + activeCarouselAds.length) % activeCarouselAds.length)}
                  aria-label="Previous advertisement"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((previous) => (previous + 1) % activeCarouselAds.length)}
                  aria-label="Next advertisement"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleOpenAd(currentAd)}
                className="min-h-[40px] rounded-lg bg-amber-800 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-amber-900"
              >
                {lang === 'ta' ? 'சலுகையைப் பார்க்க' : 'View Offer'}
              </button>
            </div>

            <p className="text-[10px] text-stone-400">
              {index + 1} / {activeCarouselAds.length}
              {' · '}
              {lang === 'ta' ? 'ஒவ்வொரு 5 விநாடிக்கும் தானாக மாறும்' : 'Auto-rotates every 5 seconds'}
            </p>
          </div>
        </div>
      </div>

      {selectedAd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ta' ? 'விளம்பர விவரங்கள்' : 'Advertisement details'}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="relative h-48 bg-stone-100">
              {selectedAd.imageUrl ? (
                <img
                  src={selectedAd.imageUrl}
                  alt={selectedAd.sponsorName}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#FFF7E8] text-amber-900">
                  <Megaphone className="h-10 w-10" />
                </div>
              )}
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950">
                <Tag className="h-3.5 w-3.5" />
                ADVERTISEMENT
              </span>

              <div>
                <p className="text-xs text-stone-500">{selectedAd.sponsorName}</p>
                <h3 className="mt-1 font-serif text-xl font-bold text-stone-900">
                  {lang === 'ta' ? selectedAd.titleTa : selectedAd.titleEn}
                </h3>
                <p className="mt-2 text-sm text-stone-600">
                  {lang === 'ta' ? selectedAd.offerTa : selectedAd.offerEn}
                </p>
              </div>

              <div className="space-y-3 border-t border-stone-200 pt-4 text-sm text-stone-700">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-amber-800" />
                  <span>{selectedAd.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-amber-800" />
                  <span className="break-all">{selectedAd.contactPhone}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="min-h-[44px] w-full rounded-lg bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-800"
              >
                {lang === 'ta' ? 'மூடு' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
