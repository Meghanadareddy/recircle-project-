import React from 'react';
import {
  CleanIcon,
  FactoryIcon,
  TruckIcon,
  Chat01Icon,
  Wallet02Icon,
  Notification03Icon,
  ShieldKeyIcon,
  DashboardSquare01Icon,
  Leaf01Icon,
  AnalyticsUpIcon,
  Search01Icon,
  Settings02Icon,
} from 'hugeicons-react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';

export const FeaturesGrid: React.FC = () => {
  const features = [
    { title: 'Smart Waste Listing', desc: 'Publish recyclable materials with GPS coordinates and photo uploads.', icon: <CleanIcon size={24} /> },
    { title: 'Verified Factory Discovery', desc: 'Discover licensed processing plants matching your waste categories.', icon: <FactoryIcon size={24} /> },
    { title: 'Live Driver GPS Tracking', desc: 'Real-time WebSocket stream for pickup vehicle transit tracking.', icon: <TruckIcon size={24} /> },
    { title: 'Real-Time Direct Chat', desc: 'Low-latency messaging between waste sellers and factory operations.', icon: <Chat01Icon size={24} /> },
    { title: 'Digital Reward Wallet', desc: 'Earn reward points instantly credited upon factory weight confirmation.', icon: <Wallet02Icon size={24} /> },
    { title: 'Notification Center', desc: 'Instant push and in-app alerts for pickup milestones and payouts.', icon: <Notification03Icon size={24} /> },
    { title: 'JWT Auth Security', desc: 'Enterprise RBAC security for Users, Factories, and Admin governance.', icon: <ShieldKeyIcon size={24} /> },
    { title: 'Recycling Analytics', desc: 'Interactive Recharts graphs tracking total volume and carbon offset.', icon: <AnalyticsUpIcon size={24} /> },
    { title: 'Processing Workflow', desc: 'Audit post-collection sorting, shredding, and melting stages.', icon: <DashboardSquare01Icon size={24} /> },
    { title: 'Eco Impact Certificates', desc: 'Generate verified carbon credits & sustainability compliance reports.', icon: <Leaf01Icon size={24} /> },
    { title: 'Category Filtering', desc: 'Filter plastics, paper, metals, glass, e-waste, and organic materials.', icon: <Search01Icon size={24} /> },
    { title: 'Admin Governance', desc: 'System diagnostic controls, user management, and broadcast alerts.', icon: <Settings02Icon size={24} /> },
  ];

  return (
    <BackgroundProvider variant="hexagon" id="features">
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-sm bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <span>Enterprise Suite</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            12 Power Features Built for Scale
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            A unified digital operating system connecting sellers, drivers, and industrial recycling factories.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((item, idx) => (
            <div
              key={idx}
              className="glass-card rounded-sm p-6 space-y-3 hover:border-emerald-500/60 hover:-translate-y-1 transition-all duration-300 group bg-white/80 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800"
            >
              <div className="p-3 rounded-sm bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 w-fit group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                {item.icon}
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{item.title}</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </BackgroundProvider>
  );
};
