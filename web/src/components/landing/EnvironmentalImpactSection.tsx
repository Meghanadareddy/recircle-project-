import React from 'react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';
import { StatsChart } from '../ui/StatsChart';

export const EnvironmentalImpactSection: React.FC = () => {
  const impactData = [
    { name: 'Jan', value: 45 },
    { name: 'Feb', value: 80 },
    { name: 'Mar', value: 140 },
    { name: 'Apr', value: 210 },
    { name: 'May', value: 310 },
    { name: 'Jun', value: 500 },
  ];

  return (
    <BackgroundProvider variant="analytics" id="impact">
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            Environmental Impact & Metrics
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Verifiable carbon reduction and plastic recycling metrics</p>
        </div>

        {/* Recharts Analytics Card & Stat Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="glass-card rounded-sm p-6 border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 lg:col-span-2 space-y-4 shadow-md">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">Cumulative Waste Recycled Growth (Tons)</h3>
            <StatsChart data={impactData} type="area" height={280} />
          </div>

          <div className="space-y-6">
            <div className="glass-card rounded-sm p-6 border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 space-y-1 shadow-md">
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Trees Saved</span>
              <h4 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">14,250+</h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Equivalent forest conservation</p>
            </div>

            <div className="glass-card rounded-sm p-6 border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 space-y-1 shadow-md">
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Carbon Offset</span>
              <h4 className="text-3xl font-extrabold text-zinc-900 dark:text-white">890 Tons CO₂</h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Direct greenhouse gas mitigation</p>
            </div>

            <div className="glass-card rounded-sm p-6 border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 space-y-1 shadow-md">
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Reward Points Issued</span>
              <h4 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">2,500,000+</h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Instant digital wallet credits</p>
            </div>
          </div>
        </div>
      </section>
    </BackgroundProvider>
  );
};
