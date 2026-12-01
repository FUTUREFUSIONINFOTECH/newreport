import React, { useEffect, useState } from 'react';
import { X, Volume2, Square, Play, Pause, Lock, Film, FileText, Image as ImageIcon } from 'lucide-react';
import { useNewsApp } from '../context/NewsAppContext';
import { newsAudioController } from '../utils/audioSynth';

export const NewsReaderModal: React.FC = () => {
  const {
    selectedNewsId,
    setSelectedNewsId,
    newsItems,
    lang,
    canAccessNewsItem,
    markStoryRead,
    openPlansView,
    setAuthModalOpen,
    currentUser,
  } = useNewsApp();

  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(12);

  const item = newsItems.find((n) => n.id === selectedNewsId) ?? null;

  useEffect(() => {
    if (!item) return;
    const access = canAccessNewsItem(item);
    if (access.allowed) {
      markStoryRead(item.id);
    }
    return () => {
      newsAudioController.stop();
      setAudioPlaying(false);
      setAudioProgress(0);
      setVideoPlaying(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNewsId]);

  useEffect(() => {
    if (!videoPlaying) return;
    const timer = window.setInterval(() => {
      setVideoProgress((p) => (p >= 100 ? 0 : p + 2));
    }, 300);
    return () => window.clearInterval(timer);
  }, [videoPlaying]);

  if (!item) return null;

  const access = canAccessNewsItem(item);
  const title = lang === 'ta' ? item.titleTa : item.titleEn;
  const summary = lang === 'ta' ? item.summaryTa : item.summaryEn;
  const body = lang === 'ta' ? item.bodyTa : item.bodyEn;
  const displayImg = item.mediaDataUrl && item.format === 'photo' ? item.mediaDataUrl : item.imageUrl;

  const handleToggleAudio = () => {
    if (audioPlaying) {
      newsAudioController.stop();
      setAudioPlaying(false);
    } else {
      setAudioPlaying(true);
      setAudioProgress(5);
      newsAudioController.playBulletin(
        `${title}. ${body}`,
        lang,
        (pct) => setAudioProgress(pct),
        () => setAudioPlaying(false)
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-stone-950/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FBF9F5] border border-stone-200 rounded-xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-stone-500 min-w-0">
            <span className="font-semibold text-[#9A3412]">{item.district}</span>
            <span aria-hidden="true">·</span>
            <span>{item.dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 capitalize">
              {item.format === 'audio' && <Volume2 className="w-3.5 h-3.5" />}
              {item.format === 'video' && <Film className="w-3.5 h-3.5" />}
              {item.format === 'photo' && <ImageIcon className="w-3.5 h-3.5" />}
              {item.format === 'text' && <FileText className="w-3.5 h-3.5" />}
              {item.format}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              newsAudioController.stop();
              setSelectedNewsId(null);
            }}
            aria-label="Close reader"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-stone-500 hover:bg-stone-200/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
          <header className="space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 leading-tight [text-wrap:balance]">
              {title}
            </h2>
            <p className="text-xs text-stone-500">
              {item.authorName} <span aria-hidden="true">·</span>{' '}
              {item.source === 'citizen'
                ? lang === 'ta'
                  ? 'வாசகர் செய்தி (அட்மின் அங்கீகாரம் பெற்றது)'
                  : 'Citizen Report (Verified by Super Admin)'
                : lang === 'ta'
                ? 'அதிகாரப்பூர்வ செய்திப் பிரிவு'
                : 'Official Newsroom Desk'}{' '}
              <span aria-hidden="true">·</span> {item.readTimeMinutes} min read
            </p>
          </header>

          {!access.allowed ? (
            <div className="p-6 sm:p-8 bg-[#F4F0E8] border border-stone-200 rounded-xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#9A3412]/10 text-[#9A3412] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-900">
                {access.reason === 'media_locked'
                  ? lang === 'ta'
                    ? 'ஆடியோ & வீடியோ செய்திகளுக்கு கட்டணச் சந்தா தேவை'
                    : 'Audio & Video Bulletins Require Plus or Super Plan'
                  : access.reason === 'signed_out'
                  ? lang === 'ta'
                    ? 'தொடர்ந்து வாசிக்க உள்நுழையவும் அல்லது பதிவு செய்யவும்'
                    : 'Sign In or Register to Continue Reading'
                  : lang === 'ta'
                  ? 'இலவச தினசரி 3 செய்திகள் வரம்பு முடிந்தது'
                  : 'Free Trial Limit Reached (3 Stories / Day)'}
              </h3>
              <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                {lang === 'ta'
                  ? 'தமிழ்நாடு முழுவதுமுள்ள வரம்பற்ற உள்ளூர் செய்திகள், ஆடியோ மற்றும் வீடியோ அறிக்கைகளைப் பெற உங்கள் சந்தா திட்டத்தைத் தேர்ந்தெடுக்கவும்.'
                  : 'Upgrade to one of our 3 paid plans starting at ₹99/month for unlimited Tamil Nadu local journalism, audio bulletins, and field video reports.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedNewsId(null);
                    openPlansView();
                  }}
                  className="min-h-[44px] px-6 py-2.5 text-sm font-medium bg-[#9A3412] text-white rounded-lg hover:bg-[#7C2D12] transition-colors"
                >
                  {lang === 'ta' ? 'சந்தா திட்டங்களைப் பார்க்க' : 'View 3 Subscription Plans'}
                </button>
                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNewsId(null);
                      setAuthModalOpen(true);
                    }}
                    className="min-h-[44px] px-5 py-2.5 text-sm font-medium border border-stone-300 text-stone-800 rounded-lg hover:bg-stone-100"
                  >
                    {lang === 'ta' ? 'பதிவு செய் / உள்நுழை' : 'Register / Sign In'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Photo / Image display */}
              {displayImg && (
                <figure className="space-y-2">
                  <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-200 max-h-[380px]">
                    <img
                      src={displayImg}
                      alt={title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="text-xs font-serif italic text-stone-500">
                    {item.district} · {item.dateLabel}
                  </figcaption>
                </figure>
              )}

              {/* Audio Player */}
              {item.format === 'audio' && (
                <div className="p-5 bg-[#F4F0E8] border border-stone-200 rounded-xl space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#9A3412]">
                        {lang === 'ta' ? 'தமிழ்நாடு ஆடியோ செய்தி' : 'Tamil Nadu Audio Dispatch'}
                      </p>
                      <p className="text-sm font-medium text-stone-900 mt-0.5">
                        {lang === 'ta' ? 'நேரலை ஒலிபரப்பு' : 'Play Spoken News Bulletin'} ·{' '}
                        <span className="font-mono tabular-nums">{item.audioDuration || '02:00'}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleAudio}
                      className="min-h-[44px] px-4 py-2 bg-stone-900 text-white rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-[#9A3412] transition-colors shrink-0"
                    >
                      {audioPlaying ? (
                        <>
                          <Square className="w-4 h-4" />
                          <span>{lang === 'ta' ? 'நிறுத்து' : 'Stop'}</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span>{lang === 'ta' ? 'கேட்கவும்' : 'Play Audio'}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="w-full h-2 bg-stone-300 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#9A3412] transition-all duration-200"
                      style={{ width: `${audioProgress}%` }}
                    />
                  </div>
                  {item.mediaDataUrl && (
                    <audio controls src={item.mediaDataUrl} className="w-full pt-1" />
                  )}
                </div>
              )}

              {/* Video Player */}
              {item.format === 'video' && (
                <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-900 text-white">
                  {item.mediaDataUrl ? (
                    <video controls src={item.mediaDataUrl} className="w-full max-h-[340px]" />
                  ) : (
                    <div className="p-6 sm:p-8 space-y-5">
                      <div className="flex items-center justify-between text-xs text-stone-300">
                        <span>
                          {item.district} {lang === 'ta' ? 'வீடியோ கள அறிக்கை' : 'Field Video Dispatch'}
                        </span>
                        <span className="font-mono tabular-nums">
                          {item.videoDuration || '03:40'}
                        </span>
                      </div>

                      <div className="py-6 px-4 border border-stone-700 rounded-lg bg-stone-950/60 text-center space-y-3">
                        <p className="font-serif text-lg sm:text-xl text-stone-100 leading-snug">
                          {summary}
                        </p>
                        <p className="text-xs text-stone-400">
                          {videoPlaying
                            ? lang === 'ta'
                              ? 'வீடியோ செய்தி ஒளிபரப்பாகிறது...'
                              : 'Playing regional video bulletin...'
                            : lang === 'ta'
                            ? 'வீடியோவைப் பார்க்க Play பொத்தானை அழுத்தவும்'
                            : 'Press Play to stream field report'}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setVideoPlaying((p) => !p)}
                          className="min-h-[40px] px-4 py-2 bg-[#9A3412] text-white rounded-lg text-xs font-medium flex items-center gap-2 hover:bg-[#7C2D12]"
                        >
                          {videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          <span>{videoPlaying ? 'Pause' : 'Play Video'}</span>
                        </button>
                        <div className="flex-1 h-2 bg-stone-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-500 transition-all duration-200"
                            style={{ width: `${videoProgress}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono tabular-nums text-stone-300">
                          {videoProgress}%
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Article Prose */}
              <div className="max-w-prose space-y-4 text-base text-stone-800 leading-relaxed">
                <p className="font-medium text-stone-900">{summary}</p>
                {body.split('\n\n').map((para, i) => (
                  <p
                    key={i}
                    className={
                      i === 0
                        ? 'first-letter:text-4xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-2.5 first-letter:mt-0.5'
                        : ''
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>
              {item.attachmentDataUrl && (
                <div className="rounded-xl border border-stone-200 bg-white p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-800">📎 {item.attachmentName || 'News attachment'}</p>
                    <p className="text-[11px] text-stone-500">Supporting file attached to this news</p>
                  </div>
                  <a href={item.attachmentDataUrl} download={item.attachmentName || 'news-attachment'} className="shrink-0 text-xs font-semibold text-[#9A3412] underline">Download</a>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
