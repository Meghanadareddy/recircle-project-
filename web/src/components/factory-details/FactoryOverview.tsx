import React from 'react';
import {
  Building01Icon,
  Location01Icon,
  CallIcon,
  Mail01Icon,
  Calendar01Icon,
  ShieldKeyIcon,
  Compass01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

interface FactoryOverviewProps {
  factory: any;
}

export const FactoryOverview: React.FC<FactoryOverviewProps> = ({ factory }) => {
  if (!factory) return null;

  const fullAddress = [factory.address, factory.city, factory.state, factory.pincode]
    .filter(Boolean)
    .join(', ');

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Building01Icon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Executive Profile & Legal Info
          </h3>
        </div>
        <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold flex items-center">
          <ShieldKeyIcon size={14} className="mr-1" /> EPA License #FAC-{factory.id}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
        {/* Legal Name */}
        <div className="space-y-0.5">
          <span className="text-[10px] text-zinc-400 uppercase">Facility Legal Name</span>
          <p className="font-bold text-zinc-900 dark:text-white">{factory.name}</p>
        </div>

        {/* City / State */}
        <div className="space-y-0.5">
          <span className="text-[10px] text-zinc-400 uppercase">Operating Jurisdiction</span>
          <p className="font-bold text-zinc-900 dark:text-white">{factory.city}, {factory.state}</p>
        </div>

        {/* Operating Since */}
        <div className="space-y-0.5">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
            <Calendar01Icon size={12} /> Established
          </span>
          <p className="font-bold text-zinc-900 dark:text-white">2021 (5+ Years Active)</p>
        </div>

        {/* Contact Phone */}
        <div className="space-y-0.5">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
            <CallIcon size={12} /> Contact Helpline
          </span>
          <p className="font-bold text-emerald-600 dark:text-emerald-400">{factory.phone || '+91 98765 43210'}</p>
        </div>

        {/* Contact Email */}
        <div className="space-y-0.5">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
            <Mail01Icon size={12} /> Dispatch Support Email
          </span>
          <p className="font-bold text-zinc-800 dark:text-zinc-200 truncate">{factory.email || `contact@factory-${factory.id}.com`}</p>
        </div>

        {/* Pickup Radius */}
        <div className="space-y-0.5">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
            <Compass01Icon size={12} /> Maximum Pickup Radius
          </span>
          <p className="font-bold text-zinc-900 dark:text-white">50 km Radius Coverage</p>
        </div>

        {/* Physical Address */}
        <div className="sm:col-span-2 lg:col-span-3 pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-0.5">
          <span className="text-[10px] text-zinc-400 uppercase flex items-center gap-1">
            <Location01Icon size={12} /> Physical Processing Facility Address
          </span>
          <p className="font-medium text-zinc-800 dark:text-zinc-200 leading-relaxed">{fullAddress}</p>
        </div>
      </div>
    </Card>
  );
};
