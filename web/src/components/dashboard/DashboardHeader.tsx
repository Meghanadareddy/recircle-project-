import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Add01Icon,
  Search01Icon,
  GiftIcon,
  Sun01Icon,
} from 'hugeicons-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import type { User } from '../../types';

interface DashboardHeaderProps {
  user: User | null;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ user }) => {
  const navigate = useNavigate();

  // Get current date string
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="relative overflow-hidden rounded-md bg-gradient-to-r from-zinc-900 via-zinc-900 to-emerald-950 text-white p-6 sm:p-8 border border-zinc-800/80 shadow-xl">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-grid-pattern-dark opacity-15 pointer-events-none" />
      <motion.div
        animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.05, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-20 -top-20 w-[400px] h-[400px] bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left Side: Greeting & Status */}
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-mono rounded-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5 inline-block" />
              {currentDate}
            </Badge>
            <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs font-mono rounded-md">
              <Sun01Icon size={12} className="mr-1 inline-block" />
              26°C Sunny • Eco Level Gold
            </Badge>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-2">
              Good Morning 👋 <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">{typeof user?.name === 'string' ? user.name : (typeof (user as any)?.full_name === 'string' ? (user as any).full_name : 'Recycler')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Here's your sustainability summary and live pickup telemetry for today.
            </p>
          </div>
        </div>

        {/* Right Side: Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            size="sm"
            onClick={() => navigate('/waste')}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md border-0"
            leftIcon={<Add01Icon size={16} />}
          >
            Upload Waste
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/factories')}
            className="border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold"
            leftIcon={<Search01Icon size={16} />}
          >
            Browse Factories
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/rewards-wallet')}
            className="border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold"
            leftIcon={<GiftIcon size={16} />}
          >
            Rewards
          </Button>
        </div>
      </div>
    </div>
  );
};
