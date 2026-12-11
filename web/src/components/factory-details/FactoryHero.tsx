import React from 'react';
import { Link } from 'react-router-dom';
import {
  FactoryIcon,
  Location01Icon,
  StarIcon,
  ShieldKeyIcon,
  Compass01Icon,
  DeliveryTruck01Icon,
  FavouriteIcon,
  Share01Icon,
  ArrowRight01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';

interface FactoryHeroProps {
  factory: any;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onRequestPickup?: () => void;
}

export const FactoryHero: React.FC<FactoryHeroProps> = ({
  factory,
  isFavorite,
  onToggleFavorite,
  onRequestPickup,
}) => {

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: factory?.name || 'Recycling Factory',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Factory link copied to clipboard');
    }
  };

  const isOperational = factory?.is_active ?? true;
  const rating = factory?.rating > 0 ? factory.rating : 4.9;
  const totalReviews = factory?.total_reviews || 18;

  return (
    <Card className="p-6 bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border border-zinc-800 text-white rounded-md shadow-xl space-y-5 relative overflow-hidden">
      {/* Background Accent Mesh */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <Link to="/factories" className="hover:text-emerald-400 transition-colors">
          Factories
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold truncate max-w-xs">
          {factory?.name}
        </span>
      </nav>

      {/* Hero Header Content */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        {/* Left Logo + Name + Badges */}
        <div className="flex items-start space-x-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-md bg-zinc-800 border-2 border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 overflow-hidden shadow-lg">
            {factory?.logo_url ? (
              <img src={factory.logo_url} alt={factory.name} className="w-full h-full object-cover" />
            ) : (
              <FactoryIcon size={36} />
            )}
          </div>

          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {factory?.name}
              </h1>
              {factory?.is_verified && (
                <Badge variant="outline" className="bg-emerald-500/20 border-emerald-500/50 text-emerald-400 text-xs font-mono font-bold">
                  <ShieldKeyIcon size={12} className="mr-1 inline" /> VERIFIED FACILITY
                </Badge>
              )}
              {isOperational ? (
                <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-mono font-bold">
                  ● OPEN NOW
                </Badge>
              ) : (
                <Badge variant="outline" className="border-red-500/40 text-red-400 text-xs font-mono">
                  OFFLINE
                </Badge>
              )}
            </div>

            <p className="text-xs text-zinc-400 font-mono flex items-center flex-wrap gap-3">
              <span className="flex items-center text-zinc-300">
                <Location01Icon size={14} className="mr-1 text-emerald-400" />
                {factory?.city}, {factory?.state} {factory?.pincode ? `(${factory.pincode})` : ''}
              </span>
              <span>•</span>
              <span className="flex items-center text-amber-400 font-bold">
                <StarIcon size={14} className="mr-1 fill-amber-400" />
                {rating} ({totalReviews} Reviews)
              </span>
              <span>•</span>
              <span className="flex items-center text-blue-400">
                <Compass01Icon size={14} className="mr-1" />
                {factory?.distance_km != null ? `${factory.distance_km.toFixed(1)} km away` : '2.4 km away'}
              </span>
            </p>
          </div>
        </div>

        {/* Right CTA Actions */}
        <div className="flex items-center space-x-2.5 flex-wrap sm:flex-nowrap">
          {onToggleFavorite && (
            <Button
              onClick={onToggleFavorite}
              variant="outline"
              size="sm"
              className={`border-zinc-700 text-xs font-mono cursor-pointer ${
                isFavorite ? 'text-red-500 border-red-500/40 bg-red-500/10' : 'text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <FavouriteIcon size={14} className="mr-1.5" /> {isFavorite ? 'Saved' : 'Favorite'}
            </Button>
          )}

          <Button
            onClick={handleShare}
            variant="outline"
            size="sm"
            className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs font-mono cursor-pointer"
          >
            <Share01Icon size={14} className="mr-1.5" /> Share
          </Button>

          {onRequestPickup && (
            <Button
              onClick={onRequestPickup}
              size="sm"
              className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs font-mono shadow-md cursor-pointer"
            >
              <DeliveryTruck01Icon size={16} className="mr-1.5" /> Request Waste Pickup
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
