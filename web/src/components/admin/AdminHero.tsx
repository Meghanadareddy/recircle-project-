import React from 'react';
import {
  ShieldKeyIcon,
  Coins01Icon,
  DashboardCircleIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface AdminHeroProps {
  data: any;
}

export const AdminHero: React.FC<AdminHeroProps> = ({ data }) => {
  const users = (data?.users?.total ?? data?.total_users ?? 0).toLocaleString();
  const factories = (data?.factories?.total ?? data?.total_factories ?? 0).toLocaleString();
  const revenueNum = data?.finance?.revenue ?? data?.total_revenue ?? 0;
  const formattedRevenue = typeof revenueNum === 'number' ? revenueNum.toLocaleString('en-IN') : revenueNum;

  return (
    <Card className="p-6 bg-gradient-to-r from-emerald-950 via-zinc-950 to-zinc-900 border border-emerald-900/40 text-white rounded-md shadow-xl space-y-4 font-sans relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Hero Body */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 font-mono">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
            <DashboardCircleIcon size={32} />
          </div>

          <div className="space-y-1">
            <div className="flex items-center space-x-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-white">Super Admin Command Center</h1>
              <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                <ShieldKeyIcon size={10} className="mr-0.5" /> SYSTEM HEALTHY
              </Badge>
            </div>
            <p className="text-xs text-zinc-400">
              Registered Users: {users} • Verified Factories: {factories} • Global Gateway: Online
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-right min-w-[180px]">
          <span className="text-[10px] text-emerald-400 uppercase font-bold block">Gross Platform Volume</span>
          <span className="text-2xl font-black text-white flex items-center justify-end">
            <Coins01Icon size={20} className="mr-1 text-emerald-400" /> ₹{formattedRevenue}
          </span>
          <span className="text-[9px] text-zinc-400 block">Root Authorization Level</span>
        </div>
      </div>
    </Card>
  );
};
