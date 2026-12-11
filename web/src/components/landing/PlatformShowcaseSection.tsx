import React, { useState } from 'react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';

export const PlatformShowcaseSection: React.FC = () => {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  return (
    <BackgroundProvider variant="mesh" id="showcase">
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-12 text-center">
        <div className="space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            Responsive Across Every Device
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Experience ReCircle seamlessly on Desktop, Tablet, and Mobile devices</p>
        </div>

        {/* Shadcn UI Segmented Device Selector */}
        <div className="flex justify-center">
          <div className="inline-flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-1 rounded-sm">
            <button
              className={`px-4 py-1.5 text-xs font-semibold rounded-sm transition-colors ${
                device === 'desktop' ? 'bg-emerald-600 text-white shadow-sm' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
              onClick={() => setDevice('desktop')}
            >
              Desktop Dashboard
            </button>
            <button
              className={`px-4 py-1.5 text-xs font-semibold rounded-sm transition-colors ${
                device === 'tablet' ? 'bg-emerald-600 text-white shadow-sm' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
              onClick={() => setDevice('tablet')}
            >
              Tablet View
            </button>
            <button
              className={`px-4 py-1.5 text-xs font-semibold rounded-sm transition-colors ${
                device === 'mobile' ? 'bg-emerald-600 text-white shadow-sm' : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
              onClick={() => setDevice('mobile')}
            >
              Mobile PWA
            </button>
          </div>
        </div>

        {/* Device Showcase Container */}
        <div className="flex justify-center pt-6">
          {device === 'mobile' ? (
            /* Shadcn Mobile Device Card */
            <div className="relative border-4 border-zinc-800 dark:border-zinc-700 bg-white dark:bg-zinc-950 rounded-3xl p-4 shadow-2xl w-[280px] h-[480px] overflow-hidden flex flex-col justify-between">
              <div className="w-16 h-3 bg-zinc-800 dark:bg-zinc-700 rounded-full mx-auto mb-2" />
              <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-900 dark:text-white space-y-3 my-auto">
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold">
                  Mobile PWA
                </span>
                <h4 className="text-sm font-bold">ReCircle Mobile Dispatch</h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Live GPS driver tracking & instant photo upload</p>
              </div>
              <div className="w-12 h-1 bg-zinc-400 dark:bg-zinc-600 rounded-full mx-auto mt-2" />
            </div>
          ) : (
            /* Shadcn Browser Window Card */
            <div
              className={`border border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 shadow-2xl rounded-sm transition-all duration-500 overflow-hidden ${
                device === 'desktop' ? 'w-full max-w-4xl' : 'w-[640px]'
              }`}
            >
              {/* Window Header Dots */}
              <div className="flex items-center space-x-1.5 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900/80">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="h-64 bg-zinc-50 dark:bg-zinc-900/90 flex items-center justify-center p-8">
                <div className="space-y-3 text-center">
                  <span className="px-3 py-1 rounded-full border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold uppercase tracking-wider">
                    {device} Mode Active
                  </span>
                  <h4 className="text-xl font-bold text-zinc-900 dark:text-white">ReCircle Smart Waste Control Center</h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">High-performance enterprise interface</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </BackgroundProvider>
  );
};
