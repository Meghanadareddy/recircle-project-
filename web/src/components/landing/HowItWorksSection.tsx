import React from 'react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    { num: '01', title: 'Publish Waste Listing', desc: 'User uploads photos, quantity (kg), category, and pin-point GPS location.' },
    { num: '02', title: 'Factory Acceptance', desc: 'Verified recycling factory reviews listing and accepts pickup dispatch.' },
    { num: '03', title: 'Driver GPS Transit', desc: 'Assigned driver navigates to location with live WebSocket tracking stream.' },
    { num: '04', title: 'Factory Weigh-in & Audit', desc: 'Recyclables arrive at plant, verified on digital scales, and processed.' },
    { num: '05', title: 'Instant Reward Payout', desc: 'Reward points and cash balance credited instantly to seller digital wallet.' },
  ];

  return (
    <BackgroundProvider variant="dots" id="how-it-works">
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            5-Step Circular Economy Journey
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Automated end-to-end workflow from waste listing creation to instant wallet credit</p>
        </div>

        {/* Clean Shadcn Timeline Steps Container */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {steps.map((item, idx) => (
            <div
              key={idx}
              className="relative glass-card rounded-sm p-6 space-y-3 border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 shadow-md flex flex-col justify-between hover:border-emerald-500/60 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{item.num}</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 group-hover:scale-150 transition-transform" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">{item.title}</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </BackgroundProvider>
  );
};
