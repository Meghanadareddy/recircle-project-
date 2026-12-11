import React from 'react';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import {
  Location01Icon,
  PackageIcon,
  Coins01Icon,
  ArrowRight01Icon,
  Navigation01Icon,
  Settings02Icon,
  CheckmarkCircle02Icon,
  CancelCircleIcon,
} from 'hugeicons-react';
import { useNavigate } from 'react-router-dom';
import { getFullImageUrl } from '../marketplace/ListingPreviewSheet';

interface PickupCardProps {
  pickup: any;
}

export const PickupCard: React.FC<PickupCardProps> = ({ pickup }) => {
  const navigate = useNavigate();

  // The backend relationship is named "listing", API serializes both "listing" and "waste_listing"
  const wasteListing = pickup?.listing || pickup?.waste_listing;

  const toStr = (val: any, fallback: string): string => {
    if (val == null) return fallback;
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (typeof val === 'object') return val.name || val.address || val.title || fallback;
    return fallback;
  };

  const pickupId = pickup?.id;
  const rawStatus = (pickup?.status || 'pending').toLowerCase();
  const statusUpper = rawStatus.toUpperCase();
  const categoryName = toStr(wasteListing?.category?.name || wasteListing?.category_name || wasteListing?.category, '');
  const title = toStr(wasteListing?.title, '');
  const weight = wasteListing?.quantity_kg || pickup?.actual_weight_kg || '';
  const unit = wasteListing?.quantity_unit || 'kg';
  const offeredPrice = pickup?.offered_price ? Number(pickup.offered_price) : '';
  const address = toStr(wasteListing?.pickup_address || wasteListing?.address || pickup?.user?.address, '');

  // Extract real images from the listing
  const rawImages = wasteListing?.images || [];
  const processedImages: string[] = Array.isArray(rawImages)
    ? rawImages.map(getFullImageUrl).filter((img): img is string => img !== null)
    : [];
  const cardImage = processedImages.length > 0 ? processedImages[0] : null;

  const userName = toStr(pickup?.user?.name || pickup?.user?.full_name || pickup?.user, '');

  // Dynamic button text, route, and icon mapping based on pickup lifecycle state
  const getActionConfig = () => {
    switch (rawStatus) {
      case 'accepted':
      case 'scheduled':
        return {
          label: 'Live Dispatch & Telemetry Track',
          route: `/app/pickups/${pickupId}/live-tracking`,
          className: 'bg-teal-600 hover:bg-teal-500 text-white',
          icon: <Navigation01Icon size={14} />,
        };
      case 'in_transit':
        return {
          label: 'Driver En Route • Live Telemetry Track',
          route: `/app/pickups/${pickupId}/live-tracking`,
          className: 'bg-amber-600 hover:bg-amber-500 text-white',
          icon: <Navigation01Icon size={14} />,
        };
      case 'collected':
      case 'waste_collected':
      case 'arrived':
      case 'processing':
        return {
          label: 'Continue Processing →',
          route: `/factory/pickups/${pickupId}/processing`,
          className: 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold',
          icon: <Settings02Icon size={14} />,
        };
      case 'completed':
        return {
          label: 'View Financial Settlement & Audit',
          route: `/factory/pickups/${pickupId}/rewards`,
          className: 'bg-zinc-800 hover:bg-zinc-700 text-emerald-400 border border-emerald-500/30',
          icon: <CheckmarkCircle02Icon size={14} />,
        };
      case 'cancelled':
      case 'rejected':
        return {
          label: 'View Decision History',
          route: `/factory/pickups/${pickupId}/review`,
          className: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400 border border-zinc-700',
          icon: <CancelCircleIcon size={14} />,
        };
      case 'pending':
      default:
        return {
          label: 'Review & Decision Workspace',
          route: `/factory/pickups/${pickupId}/review`,
          className: 'bg-emerald-600 hover:bg-emerald-500 text-white',
          icon: <ArrowRight01Icon size={14} />,
        };
    }
  };

  const action = getActionConfig();

  return (
    <Card className="bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800/80 hover:border-emerald-500/50 hover:shadow-md hover:shadow-emerald-500/5 transition-all duration-200 rounded-sm p-4 group font-sans flex flex-col justify-between space-y-3 relative overflow-hidden">
      {/* Top Accent Glow Line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10" />

      <div className="space-y-3">
        {/* Image Banner — only render if real images exist */}
        <div className="relative w-full h-36 rounded-sm overflow-hidden border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900 flex items-center justify-center">
          {cardImage ? (
            <img
              src={cardImage}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-zinc-600 dark:text-zinc-500">
              <PackageIcon size={32} className="mb-1 opacity-40" />
              <span className="text-[10px] font-mono opacity-60">No Photo</span>
            </div>
          )}
          <Badge className="absolute top-2 left-2 bg-emerald-500/90 text-white font-mono font-bold text-[9px] uppercase tracking-wider shadow-sm border-none rounded-sm px-2 py-0.5">
            REQ-{pickupId}
          </Badge>
          <Badge className="absolute top-2 right-2 bg-black/80 backdrop-blur-xs text-emerald-400 font-mono font-bold text-[9px] uppercase rounded-sm px-2 py-0.5 border border-emerald-500/30">
            {statusUpper}
          </Badge>
        </div>

        {/* Title & Address */}
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight font-mono group-hover:text-emerald-500 transition-colors line-clamp-1">
            {title || `Pickup Request #${pickupId}`}
          </h3>
          {address && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-1 font-medium line-clamp-1">
              <Location01Icon size={13} className="text-emerald-500 shrink-0" />
              <span>{address}</span>
            </p>
          )}
          {userName && (
            <p className="text-[10px] text-zinc-400 mt-0.5 font-mono">Owner: {userName}</p>
          )}
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 pt-1 font-mono">
          <div className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200/60 dark:border-zinc-800/70 rounded-sm p-2.5 space-y-1">
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase font-bold tracking-wider block">
              Category & Weight
            </span>
            <div className="flex items-center space-x-1 text-xs font-extrabold text-zinc-900 dark:text-white truncate">
              <PackageIcon size={14} className="text-blue-500 shrink-0 mr-1" />
              <span className="truncate">
                {categoryName ? `${categoryName}` : ''}{weight ? ` (${weight} ${unit})` : ''}
              </span>
            </div>
          </div>

          <div className="bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/20 dark:border-emerald-800/40 rounded-sm p-2.5 space-y-1">
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400/80 uppercase font-bold tracking-wider block">
              Offered Price
            </span>
            <div className="flex items-center space-x-1.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              <Coins01Icon size={14} className="text-emerald-500 shrink-0" />
              <span>{offeredPrice ? `₹${offeredPrice}` : '—'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Status Action Button */}
      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 font-mono text-xs">
        <Button
          onClick={() => navigate(action.route)}
          size="sm"
          className={`w-full font-bold text-xs py-2 rounded-sm cursor-pointer shadow-xs transition-all flex items-center justify-center gap-1.5 ${action.className}`}
        >
          <span>{action.label}</span>
          {action.icon}
        </Button>
      </div>
    </Card>
  );
};
