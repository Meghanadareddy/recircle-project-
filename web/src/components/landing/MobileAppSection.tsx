import React from 'react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';
import { SmartPhone01Icon, CheckmarkCircle02Icon } from 'hugeicons-react';

export const MobileAppSection: React.FC = () => {
  return (
    <BackgroundProvider variant="dots">
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        <div className="grid md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-6 space-y-6">
            <div className="p-3 rounded-sm bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 w-fit">
              <SmartPhone01Icon size={28} />
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
              Progressive Web App (PWA) Experience
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Install ReCircle directly on your iOS, Android, or Desktop device with zero app store downloads. Enjoy offline support, instant push notifications, and camera photo waste uploads.
            </p>

            <ul className="space-y-3 text-xs text-zinc-700 dark:text-zinc-300">
              <li className="flex items-center space-x-2">
                <CheckmarkCircle02Icon size={16} className="text-emerald-600 dark:text-emerald-400" />
                <span>Zero app store installation required</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckmarkCircle02Icon size={16} className="text-emerald-600 dark:text-emerald-400" />
                <span>Instant camera photo capture & GPS location tag</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckmarkCircle02Icon size={16} className="text-emerald-600 dark:text-emerald-400" />
                <span>Live push notifications for driver transit milestones</span>
              </li>
            </ul>
          </div>

          <div className="md:col-span-6 flex justify-center">
            {/* Shadcn UI Mobile Phone Device Container */}
            <div className="relative border-4 border-zinc-800 dark:border-zinc-700 bg-white dark:bg-zinc-950 rounded-3xl p-4 shadow-2xl w-[280px] h-[520px] overflow-hidden flex flex-col justify-between">
              <div className="w-16 h-3 bg-zinc-800 dark:bg-zinc-700 rounded-full mx-auto mb-2" />
              <div className="space-y-4 text-center">
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold">
                  ReCircle PWA Mobile
                </span>
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-3 text-left">
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Live Pickup</span>
                  <p className="text-xs font-bold text-zinc-900 dark:text-white">Active Driver Dispatch</p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Driver #42 is 5 mins away</p>
                  <div className="w-full bg-emerald-500/20 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full w-3/4 animate-pulse" />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2 text-left">
                  <p className="text-xs font-bold text-zinc-900 dark:text-white">Reward Wallet Balance</p>
                  <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">₹12,400</p>
                </div>
              </div>
              <div className="w-12 h-1 bg-zinc-400 dark:bg-zinc-600 rounded-full mx-auto mt-2" />
            </div>
          </div>
        </div>
      </section>
    </BackgroundProvider>
  );
};
