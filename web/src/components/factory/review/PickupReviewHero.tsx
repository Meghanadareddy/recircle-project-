import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldKeyIcon,
  ArrowRight01Icon,
  Coins01Icon,
  UserIcon,
} from 'hugeicons-react';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';

interface PickupReviewHeroProps {
  pickup: any;
}

export const PickupReviewHero: React.FC<PickupReviewHeroProps> = ({ pickup }) => {
  const listing = pickup?.listing || pickup?.waste_listing;
  const user = pickup?.user || listing?.owner;

  const pickupId = pickup?.id;
  const status = (pickup?.status || 'pending').toUpperCase();
  const category = listing?.category?.name || listing?.category_name || 'General Waste';
  const price = pickup?.offered_price ? Number(pickup.offered_price) : 0;
  const weight = listing?.quantity_kg || pickup?.actual_weight_kg || 0;
  const unit = listing?.quantity_unit || 'KG';
  const clientName = user?.name || 'Client';

  return (
    <Card className="p-6 bg-gradient-to-r from-emerald-950 via-zinc-950 to-zinc-900 border border-emerald-900/40 text-white rounded-md shadow-xl space-y-4 font-sans relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/factory/dashboard" className="hover:text-emerald-400 transition-colors">
          Factory Command Center
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold">Pickup Decision Review #{pickupId}</span>
      </nav>

      {/* Hero Body */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 font-mono">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
            <UserIcon size={32} />
          </div>

          <div className="space-y-1">
            <div className="flex items-center space-x-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-white">Pickup Request #{pickupId}</h1>
              <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                {category}
              </Badge>
              <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-500">
                <ShieldKeyIcon size={10} className="mr-0.5" /> {status}
              </Badge>
            </div>
            <p className="text-xs text-zinc-400">
              Client: <span className="text-zinc-200 font-bold">{clientName}</span> • Weight: {weight} {unit}
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-right min-w-[180px]">
          <span className="text-[10px] text-emerald-400 uppercase font-bold block">Offered Settlement</span>
          <span className="text-2xl font-black text-white flex items-center justify-end">
            <Coins01Icon size={20} className="mr-1 text-emerald-400" /> ₹{price}
          </span>
          <span className="text-[9px] text-zinc-400 block">SLA: 24h Acceptance Guarantee</span>
        </div>
      </div>
    </Card>
  );
};
