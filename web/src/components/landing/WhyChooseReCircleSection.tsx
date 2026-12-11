import React from 'react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';
import { ShieldKeyIcon, Leaf01Icon, Wallet02Icon, AnalyticsUpIcon } from 'hugeicons-react';

export const WhyChooseReCircleSection: React.FC = () => {
  const pillars = [
    { title: 'Market-Driven Value', desc: 'Sellers receive algorithmic market value per kg directly credited to their digital wallet.', icon: <Wallet02Icon size={24} /> },
    { title: 'Audited Sustainability', desc: '100% of collected recyclables are delivered exclusively to verified, licensed recycling centers.', icon: <Leaf01Icon size={24} /> },
    { title: 'Enterprise Security', desc: 'Role-based access control, encrypted WebSockets, and OAuth2 JWT authentication.', icon: <ShieldKeyIcon size={24} /> },
    { title: 'Complete Traceability', desc: 'Audit post-collection processing stages with downloadable carbon compliance certificates.', icon: <AnalyticsUpIcon size={24} /> },
  ];

  return (
    <BackgroundProvider variant="grid">
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            Why Enterprise Leaders Choose ReCircle
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Pioneering circular economy technology with absolute compliance & transparency</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((item, idx) => (
            <div key={idx} className="glass-card rounded-sm p-6 space-y-3 border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 shadow-md">
              <div className="p-3 rounded-sm bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 w-fit">
                {item.icon}
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">{item.title}</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </BackgroundProvider>
  );
};
