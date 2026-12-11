import React from 'react';
import {
  Add01Icon,
  TruckIcon,
  Wallet02Icon,
  Notification03Icon,
  Factory01Icon,
  ShieldKeyIcon,
  Analytics01Icon,
  UserCheck01Icon,
} from 'hugeicons-react';
import { InfoPageLayout } from '../../components/layout/InfoPageLayout';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export const Features: React.FC = () => {
  const breadcrumbs = [{ label: 'Features' }];

  const featureCategories = [
    {
      title: 'Smart Waste Listings',
      icon: Add01Icon,
      badge: 'Core Engine',
      desc: 'Create verified industrial waste listings with multi-image uploads, category classification, quantity estimation, and geolocation tags.',
    },
    {
      title: 'Realtime Pickup Tracking',
      icon: TruckIcon,
      badge: 'Live GPS',
      desc: 'Track driver dispatch, estimated time of arrival, and real-time pickup status updates via automated WebSocket notification streams.',
    },
    {
      title: 'Digital Green Wallet',
      icon: Wallet02Icon,
      badge: 'Instant Settlement',
      desc: 'Earn instant cash payments and green credit points directly into your digital wallet upon verified factory weigh-in.',
    },
    {
      title: 'Automated Notifications',
      icon: Notification03Icon,
      badge: 'Real-time',
      desc: 'Stay informed with instant push, in-app toast, and email alerts for pickup acceptances, driver arrival, and reward payouts.',
    },
    {
      title: 'Factory Portal',
      icon: Factory01Icon,
      badge: 'Enterprise',
      desc: 'Dedicated portal for verified recycling plant operators to manage incoming raw material shipments, driver dispatch, and processing stages.',
    },
    {
      title: 'Carbon & ESG Compliance',
      icon: ShieldKeyIcon,
      badge: 'Regulatory',
      desc: 'Generate automated carbon offset reports, Scope 3 emission reductions, and ISO 14001 compliant recycling certificates.',
    },
    {
      title: 'Analytics & Insights',
      icon: Analytics01Icon,
      badge: 'Dashboard',
      desc: 'Interactive Recharts analytics dashboards for waste volumes, revenue analytics, recycling efficiency ratios, and monthly trends.',
    },
    {
      title: 'Verified Recycler Network',
      icon: UserCheck01Icon,
      badge: 'Security',
      desc: 'Every factory undergoes rigorous environmental license verification, capacity auditing, and background checks before onboarding.',
    },
  ];

  return (
    <InfoPageLayout
      title="Enterprise Features & Platform Capabilities"
      subtitle="Explore the complete suite of smart waste management tools, digital wallet infrastructure, and recycling plant automation features."
      category="Platform"
      categoryHref="/platform"
      breadcrumbs={breadcrumbs}
      badge="Comprehensive Feature Matrix"
      bgVariant="grid"
    >
      {/* 8-Feature Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {featureCategories.map((item, idx) => (
          <Card key={idx} className="p-6 space-y-4 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 hover:shadow-lg transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-500 border border-emerald-300 dark:border-emerald-500/20">
                  <item.icon size={22} />
                </div>
                <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
                  {item.badge}
                </Badge>
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">{item.title}</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Feature Comparison Table Card */}
      <Card className="p-8 space-y-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
        <div className="space-y-2">
          <Badge variant="success">Comparison</Badge>
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Traditional Waste Handling vs ReCircle Platform</h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">See how ReCircle transforms manual, opaque waste disposal into an automated, profitable digital asset.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-zinc-800 dark:text-zinc-300">
            <thead className="text-[11px] uppercase tracking-wider bg-zinc-100 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="p-3">Feature Metric</th>
                <th className="p-3">Traditional Waste Disposal</th>
                <th className="p-3 text-emerald-600 dark:text-emerald-400">ReCircle Platform</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              <tr>
                <td className="p-3 font-semibold text-zinc-900 dark:text-white">Landfill Diversion Rate</td>
                <td className="p-3 text-zinc-600 dark:text-zinc-400">~25% (High Landfill Dumping)</td>
                <td className="p-3 text-emerald-600 dark:text-emerald-400 font-bold">98.5% Verified Recycling</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-zinc-900 dark:text-white">Pricing & Valuation</td>
                <td className="p-3 text-zinc-600 dark:text-zinc-400">Fixed Low Middleman Rates</td>
                <td className="p-3 text-emerald-600 dark:text-emerald-400 font-bold">Dynamic Live Market Bidding</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-zinc-900 dark:text-white">Pickup Transparency</td>
                <td className="p-3 text-zinc-600 dark:text-zinc-400">No Tracking / Unpredictable</td>
                <td className="p-3 text-emerald-600 dark:text-emerald-400 font-bold">Real-time Telemetry Dispatch</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-zinc-900 dark:text-white">Reward Settlement</td>
                <td className="p-3 text-zinc-600 dark:text-zinc-400">30-90 Day Invoicing Delay</td>
                <td className="p-3 text-emerald-600 dark:text-emerald-400 font-bold">Instant Green Wallet Payout</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </InfoPageLayout>
  );
};
