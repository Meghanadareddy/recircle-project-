import React, { useState } from 'react';
import {
  ComputerIcon,
  SmartPhone01Icon,
  Tablet01Icon,
} from 'hugeicons-react';
import { InfoPageLayout } from '../../components/layout/InfoPageLayout';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';

export const PlatformShowcase: React.FC = () => {
  const breadcrumbs = [{ label: 'Platform Showcase' }];
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  return (
    <InfoPageLayout
      title="Platform Showcase & Multi-Device Experience"
      subtitle="Experience ReCircle seamlessly on Desktop, Tablet, and Mobile devices with responsive enterprise dashboards."
      category="Platform"
      categoryHref="/platform"
      breadcrumbs={breadcrumbs}
      badge="Interactive Device Showcase"
      bgVariant="hexagon"
    >
      {/* Segmented Device Selector */}
      <div className="flex justify-center">
        <div className="inline-flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-1.5 rounded-xl">
          {[
            { id: 'desktop', label: 'Desktop (4K)', icon: ComputerIcon },
            { id: 'tablet', label: 'Tablet (iPad)', icon: Tablet01Icon },
            { id: 'mobile', label: 'Mobile (PWA)', icon: SmartPhone01Icon },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setDevice(item.id as any)}
              className={`flex items-center space-x-2 px-5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                device === item.id
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Device Viewport Frame Container */}
      <div className="flex justify-center transition-all duration-500">
        <Card
          className={`overflow-hidden border-2 border-emerald-500/30 bg-white dark:bg-zinc-950 shadow-2xl transition-all duration-500 ${
            device === 'desktop'
              ? 'w-full max-w-5xl h-[480px]'
              : device === 'tablet'
              ? 'w-[640px] h-[520px]'
              : 'w-[340px] h-[560px]'
          }`}
        >
          {/* Window Chrome Header */}
          <div className="bg-zinc-100 dark:bg-zinc-900 px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            </div>
            <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
              https://app.recircle.io/{device === 'mobile' ? 'pwa' : 'dashboard'}
            </span>
            <Badge variant="success" className="text-[10px] py-0 px-2">
              SSL Encrypted
            </Badge>
          </div>

          {/* Interactive Screen Content */}
          <div className="p-6 space-y-6 overflow-y-auto h-[calc(100%-40px)] text-zinc-900 dark:text-white font-sans">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <h4 className="text-lg font-bold">Enterprise Waste Management Dashboard</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">Realtime IoT weigh-in stream & regional plant capacity</p>
              </div>
              <Button size="sm">New Listing</Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Recyclables', val: '45,280 kg', change: '+18.4%' },
                { label: 'Carbon Offset', val: '112.4 Tons CO₂', change: '+24.1%' },
                { label: 'Active Pickups', val: '14 Streams', change: 'Live' },
                { label: 'Green Wallet', val: '₹84,200', change: '+12.5%' },
              ].map((stat, i) => (
                <div key={i} className="p-4 bg-zinc-50 dark:bg-zinc-900/80 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">{stat.label}</span>
                  <div className="text-base font-bold text-zinc-900 dark:text-white">{stat.val}</div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">{stat.change}</span>
                </div>
              ))}
            </div>

            <div className="p-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Live Factory Processing Stream</span>
                <span className="text-emerald-600 dark:text-emerald-400">Apex Plastic Plant #1</span>
              </div>
              <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-3/4 animate-pulse" />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </InfoPageLayout>
  );
};
