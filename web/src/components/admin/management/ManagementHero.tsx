import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldKeyIcon,
  ArrowRight01Icon,
  UserIcon,
} from 'hugeicons-react';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';

interface ManagementHeroProps {
  totalUsers: number;
  totalFactories: number;
}

export const ManagementHero: React.FC<ManagementHeroProps> = ({
  totalUsers,
  totalFactories,
}) => {
  return (
    <Card className="p-6 bg-gradient-to-r from-emerald-950 via-zinc-950 to-zinc-900 border border-emerald-900/40 text-white rounded-md shadow-xl space-y-4 font-sans relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/admin" className="hover:text-emerald-400 transition-colors">
          Super Admin Console
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold">User & Factory Governance Desk</span>
      </nav>

      {/* Hero Body */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 font-mono">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
            <UserIcon size={32} />
          </div>

          <div className="space-y-1">
            <div className="flex items-center space-x-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-white">Platform Governance Console</h1>
              <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                <ShieldKeyIcon size={10} className="mr-0.5" /> ROOT MODERATION
              </Badge>
            </div>
            <p className="text-xs text-zinc-400">
              Manage accounts, verify factory compliance credentials, and enforce platform security policies.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-right min-w-[180px]">
          <span className="text-[10px] text-emerald-400 uppercase font-bold block font-mono">Registered Accounts</span>
          <span className="text-2xl font-black text-white">{totalUsers} Users</span>
          <span className="text-[9px] text-zinc-400 block font-mono">Factories: {totalFactories} Active</span>
        </div>
      </div>
    </Card>
  );
};
