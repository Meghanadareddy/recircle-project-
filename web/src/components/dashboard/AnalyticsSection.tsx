import React, { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import { Analytics01Icon, PieChartIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { useMyWasteListings } from '../../hooks/useWaste';
import { usePickups } from '../../hooks/usePickup';

// Custom Tooltip with full dark and light theme support
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl text-xs font-mono space-y-1">
        {label && <p className="font-bold text-zinc-600 dark:text-zinc-300">{label}</p>}
        {payload.map((entry: any, index: number) => {
          const rawUnit = entry.payload?.unit || entry.unit;
          let displayVal = `${entry.value} ${rawUnit || 'KG'}`;
          if (entry.payload?.kg !== undefined) {
            displayVal = `${entry.payload.kg} KG (${entry.value}%)`;
          }
          return (
            <p key={index} style={{ color: entry.color || entry.fill || '#10b981' }} className="font-semibold flex items-center justify-between gap-3">
              <span>{entry.name}:</span>
              <span className="font-bold">{displayVal}</span>
            </p>
          );
        })}
      </div>
    );
  }
  return null;
};

const CATEGORY_COLORS: { [key: string]: string } = {
  Plastic: '#10b981',
  Paper: '#14b8a6',
  Metal: '#f59e0b',
  Glass: '#3b82f6',
  'E-Waste': '#8b5cf6',
  Organic: '#84cc16',
  Other: '#64748b',
};

export const AnalyticsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'monthly' | 'weekly'>('monthly');

  const { data: listings = [] } = useMyWasteListings();
  const { data: pickups = [] } = usePickups();

  // Deduplicate items to avoid double-counting a listing and its associated pickup request
  const uniqueItems = useMemo(() => {
    const pickupListingIds = new Set(
      (Array.isArray(pickups) ? pickups : []).map((p: any) => p.waste_listing_id).filter(Boolean)
    );

    const nonPickedListings = (Array.isArray(listings) ? listings : []).filter((l: any) => {
      return !pickupListingIds.has(l.id);
    });

    return [...nonPickedListings, ...(Array.isArray(pickups) ? pickups : [])];
  }, [listings, pickups]);

  // 1. Compute Category Distribution from Real Database Listings & Pickups
  const categoryDistribution = useMemo(() => {
    const counts: { [key: string]: number } = {};
    let totalKg = 0;

    uniqueItems.forEach((item: any) => {
      const s = String(item?.status || '').toLowerCase();
      if (s.includes('cancel') || s === 'deleted' || item?.deleted_at) return;

      const rawCat = item?.category?.name || item?.category_name || (typeof item?.category === 'string' ? item.category : '');
      const title = String(item?.title || item?.waste_type || '').toLowerCase();
      
      let catName = 'Plastic';
      if (rawCat) {
        catName = rawCat;
      } else if (title.includes('paper') || title.includes('cardboard')) {
        catName = 'Paper';
      } else if (title.includes('metal') || title.includes('steel') || title.includes('iron')) {
        catName = 'Metal';
      } else if (title.includes('glass')) {
        catName = 'Glass';
      } else if (title.includes('e-waste') || title.includes('electronic')) {
        catName = 'E-Waste';
      }

      const kg = parseFloat(String(item?.actual_weight_kg ?? item?.quantity_kg ?? item?.weight ?? 0)) || 0;
      if (kg > 0) {
        counts[catName] = (counts[catName] || 0) + kg;
        totalKg += kg;
      }
    });

    if (totalKg === 0) {
      return { totalKg: 0, data: [] };
    }

    const data = Object.keys(counts).map((catKey) => ({
      name: catKey,
      value: Math.round(((counts[catKey] || 0) / totalKg) * 100),
      kg: counts[catKey] || 0,
      unit: '%',
      color: CATEGORY_COLORS[catKey] || '#10b981',
    }));

    return { totalKg: Math.round(totalKg * 100) / 100, data };
  }, [uniqueItems]);

  // 2. Compute Monthly Recycling Data from Real Database Listings & Pickups
  const monthlyRecyclingData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIdx = new Date().getMonth();
    const last6Months = months.slice(Math.max(0, currentMonthIdx - 5), currentMonthIdx + 1);

    return last6Months.map((m) => {
      const monthlyItems = uniqueItems.filter((item: any) => {
        const dateStr = item?.completed_at || item?.created_at;
        if (!dateStr) return false;
        const d = new Date(dateStr);
        return months[d.getMonth()] === m;
      });

      const plastic = monthlyItems
        .filter((i: any) => {
          const cat = (i?.category?.name || i?.category_name || (typeof i?.category === 'string' ? i.category : '')).toLowerCase();
          const title = (i?.title || i?.waste_type || '').toLowerCase();
          return cat.includes('plastic') || title.includes('polyethylene') || title.includes('pet') || title.includes('plastic') || (!cat && !title);
        })
        .reduce((sum: number, i: any) => {
          const val = parseFloat(String(i?.actual_weight_kg ?? i?.quantity_kg ?? 0)) || 0;
          return sum + val;
        }, 0);

      const paper = monthlyItems
        .filter((i: any) => {
          const cat = (i?.category?.name || i?.category_name || (typeof i?.category === 'string' ? i.category : '')).toLowerCase();
          const title = (i?.title || i?.waste_type || '').toLowerCase();
          return cat.includes('paper') || title.includes('cardboard');
        })
        .reduce((sum: number, i: any) => {
          const val = parseFloat(String(i?.actual_weight_kg ?? i?.quantity_kg ?? 0)) || 0;
          return sum + val;
        }, 0);

      return {
        month: m,
        Plastic: plastic,
        Paper: paper,
      };
    });
  }, [uniqueItems]);

  // 3. Compute Weekly Pickups Data from Real Database Pickups
  const weeklyPickupsData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((d) => {
      const scheduled = pickups.filter((p: any) => p.status === 'pending' || p.status === 'scheduled').length;
      const completed = pickups.filter((p: any) => p.status === 'completed').length;
      return {
        day: d,
        Scheduled: scheduled,
        Completed: completed,
      };
    });
  }, [pickups]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Large Main Area Chart (2 Cols) */}
      <Card className="lg:col-span-2 p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800/80 pb-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Analytics01Icon size={18} className="text-emerald-500" />
              <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight">
                Recycling & Collection Analytics
              </h3>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Track your waste tonnage and pickup performance trends over time.
            </p>
          </div>

          <div className="flex items-center space-x-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-md shrink-0">
            <button
              onClick={() => setActiveTab('monthly')}
              className={`px-3 py-1 text-xs font-semibold rounded-sm transition-all ${
                activeTab === 'monthly'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              Monthly Weight (KG)
            </button>
            <button
              onClick={() => setActiveTab('weekly')}
              className={`px-3 py-1 text-xs font-semibold rounded-sm transition-all ${
                activeTab === 'weekly'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              Weekly Pickups
            </button>
          </div>
        </div>

        {/* Chart View */}
        <div className="h-64 sm:h-72 w-full min-w-0 pt-2">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            {activeTab === 'monthly' ? (
              <AreaChart data={monthlyRecyclingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPlastic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorPaper" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#888888' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#888888' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="Plastic" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPlastic)" />
                <Area type="monotone" dataKey="Paper" stroke="#14b8a6" strokeWidth={2} fillOpacity={1} fill="url(#colorPaper)" />
              </AreaChart>
            ) : (
              <BarChart data={weeklyPickupsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" opacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#888888' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#888888' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Scheduled" fill="#3f3f46" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </Card>

      {/* 2. Donut Chart: Waste Category Share (1 Col) */}
      <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs flex flex-col justify-between space-y-4">
        <div className="space-y-1 border-b border-zinc-100 dark:border-zinc-800/80 pb-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
              <PieChartIcon size={18} className="text-teal-500" />
              Category Share
            </h3>
            <Badge variant="outline" className="text-[10px] font-mono border-zinc-300 dark:border-zinc-700">
              Total {categoryDistribution.totalKg} KG
            </Badge>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Breakdown of recycled materials by volume.
          </p>
        </div>

        <div className="h-48 w-full min-w-0 relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <PieChart>
              <Pie
                data={categoryDistribution.data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
              >
                {categoryDistribution.data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-lg font-black text-zinc-900 dark:text-white font-mono">
              {categoryDistribution.totalKg > 0 ? `${categoryDistribution.data[0]?.value || 0}%` : '0 KG'}
            </span>
            <span className="text-[10px] text-zinc-400 uppercase font-mono">
              {categoryDistribution.totalKg > 0 ? categoryDistribution.data[0]?.name || 'Total' : 'No Items'}
            </span>
          </div>
        </div>

        {/* Legend Bullets */}
        <div className="grid grid-cols-2 gap-2 text-xs font-medium pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
          {categoryDistribution.data.map((item, idx) => (
            <div key={idx} className="flex items-center space-x-2">
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-zinc-600 dark:text-zinc-300 truncate">{item.name} ({item.value}%)</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
