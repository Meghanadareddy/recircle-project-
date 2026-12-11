import React from 'react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';
import { AlertCircleIcon, CheckmarkCircle02Icon, Cancel01Icon } from 'hugeicons-react';

export const ProblemSection: React.FC = () => {
  return (
    <BackgroundProvider variant="grid">
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-sm bg-red-100 dark:bg-red-950/60 border border-red-300 dark:border-red-800/60 text-red-700 dark:text-red-400 text-xs font-semibold uppercase tracking-wider">
            <AlertCircleIcon size={14} />
            <span>The Global Recycling Crisis</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            Traditional Recycling is <span className="text-red-600 dark:text-red-400">Broken, Opaque</span> & Inefficient
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Over 80% of recyclable materials end up in landfills or ocean dumps due to fragmented collection logistics and zero price transparency.
          </p>
        </div>

        {/* Shadcn Visual Split Comparison */}
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6 rounded-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-2xl p-2">
          {/* Legacy Side */}
          <div className="bg-red-50 dark:bg-red-950/40 p-8 rounded-sm space-y-4 border border-red-200 dark:border-red-900/40">
            <div className="flex items-center space-x-3">
              <Cancel01Icon size={32} className="text-red-500" />
              <h3 className="text-lg font-extrabold text-red-900 dark:text-red-300">Traditional Unregulated Disposal</h3>
            </div>
            <p className="text-xs text-red-700 dark:text-red-200 leading-relaxed">
              Middle-man pricing, unverified destinations, zero real-time tracking, and illegal dumping risks.
            </p>
            <ul className="space-y-2.5 text-xs text-red-800 dark:text-red-300 pt-2">
              <li className="flex items-center space-x-2">
                <span className="text-red-500 font-bold">✕</span>
                <span>Manual phone scheduling & unverified timing</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-red-500 font-bold">✕</span>
                <span>Opaque rates set arbitrarily by informal collectors</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-red-500 font-bold">✕</span>
                <span>Zero environmental audit compliance records</span>
              </li>
            </ul>
          </div>

          {/* ReCircle Side */}
          <div className="bg-emerald-50 dark:bg-emerald-950/40 p-8 rounded-sm space-y-4 border border-emerald-200 dark:border-emerald-900/40">
            <div className="flex items-center space-x-3">
              <CheckmarkCircle02Icon size={32} className="text-emerald-500" />
              <h3 className="text-lg font-extrabold text-emerald-900 dark:text-emerald-300">ReCircle Smart Circular Platform</h3>
            </div>
            <p className="text-xs text-emerald-700 dark:text-emerald-200 leading-relaxed">
              Direct factory dispatches, real-time GPS tracking, 100% audited recycling centers, and instant wallet payouts.
            </p>
            <ul className="space-y-2.5 text-xs text-emerald-800 dark:text-emerald-300 pt-2">
              <li className="flex items-center space-x-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Real-time GPS driver tracking & live dispatch</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Algorithmic market pricing per kg</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Automated Carbon Reduction Certificates</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </BackgroundProvider>
  );
};
