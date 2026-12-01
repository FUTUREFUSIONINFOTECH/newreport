import React from 'react';
import { Lock, Monitor, Smartphone } from 'lucide-react';

interface MonitorFrameProps {
  url: string;
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}

export const MonitorFrame: React.FC<MonitorFrameProps> = ({ url, label, children, wide = false }) => {
  return (
    <div className={`w-full ${wide ? 'max-w-[1600px] px-1 sm:px-4 pt-3' : 'max-w-[1380px] px-2 sm:px-6 pt-4'} mx-auto pb-8`}>
      {/* Screen Outer Bezel */}
      <div className="rounded-2xl bg-stone-900 p-2 sm:p-3.5 shadow-2xl border border-stone-800">
        {/* Top Camera Indicator */}
        <div className="hidden sm:flex items-center justify-center pb-2">
          <div className="flex items-center gap-2 text-[11px] text-stone-400">
            <span className="w-2 h-2 rounded-full bg-stone-700 border border-stone-600" />
            <span className="inline-flex items-center gap-1.5 font-medium tracking-wide">
              <Monitor className="w-3.5 h-3.5 text-stone-400" />
              <span>{label}</span>
            </span>
          </div>
        </div>

        {/* Browser Window Surface */}
        <div className="rounded-xl overflow-hidden bg-[#FBF9F5] border border-stone-700/60 flex flex-col">
          {/* Browser Chrome Bar */}
          <div className="h-10 px-4 bg-[#F4F0E8] border-b border-stone-200 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
            </div>

            <div className="flex-1 max-w-md mx-auto h-7 px-3 bg-white border border-stone-200 rounded-md flex items-center justify-center gap-1.5 text-[11px] font-mono text-stone-600 truncate">
              <Lock className="w-3 h-3 text-emerald-700 shrink-0" />
              <span className="truncate">{url}</span>
            </div>

            <div className="hidden sm:block text-[11px] text-stone-500 font-medium whitespace-nowrap shrink-0">
              1440px Desktop
            </div>
          </div>

          {/* Monitor Screen Content */}
          <div className={`bg-[#FBF9F5] text-stone-900 min-w-0 ${wide ? 'min-h-[820px]' : 'min-h-[680px]'}`}>
            {children}
          </div>
        </div>
      </div>

      {/* Monitor Stand Neck & Base */}
      <div className="hidden sm:flex flex-col items-center" aria-hidden="true">
        <div className="w-24 h-7 bg-gradient-to-b from-stone-400 to-stone-300 border-x border-stone-400/60" />
        <div className="w-56 h-2.5 bg-gradient-to-b from-stone-300 to-stone-400 rounded-t-md rounded-b-lg shadow-md border border-stone-400/50" />
      </div>
    </div>
  );
};

interface MobileFrameProps {
  label?: string;
  children: React.ReactNode;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({ label, children }) => {
  return (
    <div className="flex flex-col items-center">
      {label && (
        <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-stone-600">
          <Smartphone className="w-3.5 h-3.5 text-[#9A3412]" />
          <span>{label}</span>
        </div>
      )}
      <div className="w-full max-w-[390px] h-[760px] bg-stone-900 rounded-[44px] p-3 shadow-2xl border border-stone-800 flex flex-col">
        {/* Inner Smartphone Screen */}
        <div className="flex-1 bg-[#FBF9F5] rounded-[34px] overflow-hidden flex flex-col relative border border-stone-800/40">
          {/* Phone Status Bar + Dynamic Island */}
          <div className="h-8 px-6 bg-[#FBF9F5] flex items-center justify-between text-[11px] font-mono font-semibold text-stone-800 shrink-0">
            <span>09:41</span>
            <span className="w-20 h-4 bg-stone-900 rounded-full" aria-hidden="true" />
            <span>5G</span>
          </div>

          {/* App Viewport */}
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {children}
          </div>

          {/* Home Gesture Indicator */}
          <div className="h-4 bg-white flex items-center justify-center shrink-0" aria-hidden="true">
            <span className="w-24 h-1 bg-stone-300 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};
