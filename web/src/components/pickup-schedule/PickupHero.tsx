import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar01Icon,
  Clock01Icon,
  ShieldKeyIcon,
  ArrowRight01Icon,
  CallIcon,
  Share01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface PickupHeroProps {
  pickup: any;
}

export const PickupHero: React.FC<PickupHeroProps> = ({ pickup }) => {
  const navigate = useNavigate();

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Pickup #${pickup?.id} Schedule`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Pickup tracking link copied to clipboard');
    }
  };

  const status = (pickup?.status || 'pending').toLowerCase();

  return (
    <Card className="p-6 bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border border-zinc-800 text-white rounded-md shadow-xl space-y-5 relative overflow-hidden font-sans">
      {/* Background Accent Blur */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <Link to="/requests" className="hover:text-emerald-400 transition-colors">
          Operations
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold">
          Pickup #{pickup?.id} Schedule
        </span>
      </nav>

      {/* Hero Header Body */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black text-white font-mono">
              PICKUP #{pickup?.id} LOGISTICS CONTROL
            </h1>
            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-mono font-bold">
              ● {status.toUpperCase()}
            </Badge>
            <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-400">
              <ShieldKeyIcon size={10} className="mr-1 inline" /> VERIFIED DISPATCH
            </Badge>
          </div>

          <p className="text-xs text-zinc-400 font-mono flex items-center flex-wrap gap-3">
            <span className="flex items-center text-zinc-200">
              <Calendar01Icon size={14} className="mr-1 text-emerald-400" />
              Scheduled: {pickup?.scheduled_date || 'Today, 2:00 PM - 4:00 PM'}
            </span>
            <span>•</span>
            <span className="flex items-center text-amber-400 font-bold">
              <Clock01Icon size={14} className="mr-1" />
              ETA: {pickup?.eta || '15 Mins Away'}
            </span>
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex items-center space-x-2.5 flex-wrap font-mono text-xs">
          <Button
            onClick={() => navigate('/chat')}
            variant="outline"
            size="sm"
            className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 cursor-pointer"
          >
            Live Chat
          </Button>
          <Button
            onClick={handleShare}
            variant="outline"
            size="sm"
            className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 cursor-pointer"
          >
            <Share01Icon size={14} className="mr-1.5" /> Share
          </Button>
          <Button
            onClick={() => toast.success(`Calling dispatch helpline...`)}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black cursor-pointer shadow-md"
          >
            <CallIcon size={14} className="mr-1.5" /> Direct Call
          </Button>
        </div>
      </div>
    </Card>
  );
};
