import React from 'react';
import {
  Leaf01Icon,
  Globe02Icon,
  Factory01Icon,
  UserGroupIcon,
} from 'hugeicons-react';
import { InfoPageLayout } from '../../components/layout/InfoPageLayout';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { StatsChart } from '../../components/ui/StatsChart';

export const SustainabilityImpact: React.FC = () => {
  const breadcrumbs = [{ label: 'Sustainability Impact' }];

  const chartData = [
    { name: 'Jan', value: 120, value2: 80 },
    { name: 'Feb', value: 180, value2: 110 },
    { name: 'Mar', value: 240, value2: 150 },
    { name: 'Apr', value: 310, value2: 210 },
    { name: 'May', value: 420, value2: 290 },
    { name: 'Jun', value: 580, value2: 410 },
  ];

  return (
    <InfoPageLayout
      title="Global Sustainability & Carbon Reduction Metrics"
      subtitle="Track verified Scope 3 carbon offset metrics, landfill diversion ratios, and environmental achievements in real-time."
      category="Platform"
      categoryHref="/platform"
      breadcrumbs={breadcrumbs}
      badge="ESG Carbon Impact"
      bgVariant="glow"
    >
      {/* 4 Impact Stat Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Waste Recycled', val: '1,420,500 kg', sub: '+32% MoM Growth', icon: Leaf01Icon },
          { label: 'CO₂ Emissions Saved', val: '3,845 Tons', sub: 'Verified by ISO 14064', icon: Globe02Icon },
          { label: 'Partner Recycling Plants', val: '450+ Plants', sub: 'Nationwide Network', icon: Factory01Icon },
          { label: 'Active Green Communities', val: '28,400 Users', sub: 'Ecosystem Participants', icon: UserGroupIcon },
        ].map((stat, i) => (
          <Card key={i} className="p-6 space-y-3 border-emerald-300 dark:border-emerald-500/20 bg-white dark:bg-zinc-900/60">
            <stat.icon size={26} className="text-emerald-600 dark:text-emerald-500" />
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium block">{stat.label}</span>
            <div className="text-2xl font-black text-zinc-900 dark:text-white">{stat.val}</div>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold block">{stat.sub}</span>
          </Card>
        ))}
      </div>

      {/* Recharts Analytics Chart Card */}
      <Card className="p-8 space-y-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <Badge variant="success">ESG Carbon Analytics</Badge>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mt-1">Monthly Recycled Volume vs Carbon Offset (Tons)</h3>
          </div>
          <div className="flex items-center space-x-4 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Recycled Waste (Tons)</span>
            <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> CO₂ Offset (Tons)</span>
          </div>
        </div>

        <StatsChart data={chartData} type="area" dataKey="value" dataKey2="value2" height={320} />
      </Card>
    </InfoPageLayout>
  );
};
