import React from 'react';
import { Link } from 'react-router-dom';
import {
  SparklesIcon,
  Wallet01Icon,
  ArrowRight01Icon,
  CrownIcon,
  Share01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface RewardsHeroProps {
  wallet: any;
  user?: any;
  analytics?: any;
}

export const RewardsHero: React.FC<RewardsHeroProps> = ({ wallet, user }) => {
  const points = Number(wallet?.points ?? user?.reward_points ?? 0);
  const balance = Number(wallet?.balance ?? user?.wallet_balance ?? 0);
  
  const getTierLabel = (pts: number) => {
    if (pts >= 5000) return 'DIAMOND TIER';
    if (pts >= 2000) return 'PLATINUM TIER';
    if (pts >= 500) return 'GOLD TIER';
    return 'BRONZE TIER';
  };

  const tier = wallet?.tier || getTierLabel(points);

  const handleShareImpact = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My ReCircle Sustainability Impact',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Sustainability impact summary link copied');
    }
  };

  return (
    <Card className="p-6 bg-gradient-to-r from-purple-950 via-zinc-950 to-emerald-950 border border-purple-900/40 text-white rounded-md shadow-xl space-y-4 font-sans relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/dashboard" className="hover:text-purple-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold">Rewards & Sustainability</span>
      </nav>

      {/* Hero Header Body */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1.5 font-mono">
          <div className="flex items-center space-x-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              REWARDS INTELLIGENCE PLATFORM
            </h1>
            <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-bold flex items-center gap-1">
              <CrownIcon size={12} /> {tier}
            </Badge>
          </div>

          <p className="text-xs text-zinc-400 flex items-center flex-wrap gap-3">
            <span className="flex items-center text-purple-400 font-bold">
              <SparklesIcon size={14} className="mr-1" />
              {points} Available Eco-Points
            </span>
            <span>•</span>
            <span className="flex items-center text-emerald-400 font-bold">
              <Wallet01Icon size={14} className="mr-1" />
              Wallet Balance: ₹{balance.toFixed(2)}
            </span>
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex items-center space-x-2.5 flex-wrap font-mono text-xs">
          <Button
            onClick={handleShareImpact}
            variant="outline"
            size="sm"
            className="border-purple-700/60 text-purple-300 hover:bg-purple-900/40 cursor-pointer"
          >
            <Share01Icon size={14} className="mr-1.5" /> Share Impact
          </Button>
          <Button
            onClick={() => toast.success('Redirecting to wallet redemption checkout...')}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black cursor-pointer shadow-md"
          >
            <Wallet01Icon size={14} className="mr-1.5" /> Redeem Points
          </Button>
        </div>
      </div>
    </Card>
  );
};
