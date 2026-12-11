import React from 'react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';

export const ComparisonSection: React.FC = () => {
  const comparisonRows = [
    { feature: 'Pickup Logistics', traditional: 'Manual phone calls & unverified timing', recircle: 'Real-time GPS tracking & instant dispatch' },
    { feature: 'Price Transparency', traditional: 'Opaque pricing by informal collectors', recircle: 'Algorithmic market pricing per kg' },
    { feature: 'Factory Verification', traditional: 'Unknown disposal destinations', recircle: '100% Licensed & audited factories' },
    { feature: 'Payout Speed', traditional: 'Delayed cash or zero rewards', recircle: 'Instant Digital Wallet credit' },
    { feature: 'Environmental Audit', traditional: 'No compliance records', recircle: 'Automated Carbon Reduction Certificates' },
  ];

  return (
    <BackgroundProvider variant="boxes">
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-zinc-900 dark:text-white">Traditional vs ReCircle Enterprise</h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">Comparing legacy waste management with ReCircle's circular economy platform</p>
        </div>

        <div className="glass-card rounded-sm overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/90 shadow-xl">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/80 text-zinc-700 dark:text-zinc-300 font-bold uppercase tracking-wider">
                <th className="py-4 px-6">Capability</th>
                <th className="py-4 px-6 text-zinc-600 dark:text-zinc-400">Traditional Methods</th>
                <th className="py-4 px-6 text-emerald-700 dark:text-emerald-400 font-extrabold">ReCircle Platform</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row, idx) => (
                <tr key={idx} className="border-b border-zinc-200/80 dark:border-zinc-800/60 hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors">
                  <td className="py-4 px-6 font-bold text-zinc-900 dark:text-white">{row.feature}</td>
                  <td className="py-4 px-6 text-zinc-700 dark:text-zinc-300 font-medium">{row.traditional}</td>
                  <td className="py-4 px-6 font-bold text-emerald-700 dark:text-emerald-400 flex items-center space-x-2">
                    <span>✓ {row.recircle}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </BackgroundProvider>
  );
};
