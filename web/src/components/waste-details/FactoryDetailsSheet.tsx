import React from 'react';
import {
  FactoryIcon,
  Location01Icon,
  CallIcon,
  Mail01Icon,
  ShieldKeyIcon,
  StarIcon,
} from 'hugeicons-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface FactoryDetailsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  factory: any;
}

export const FactoryDetailsSheet: React.FC<FactoryDetailsSheetProps> = ({
  isOpen,
  onClose,
  factory,
}) => {
  if (!factory) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-md bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 p-6 space-y-6 overflow-y-auto">
        <SheetHeader className="space-y-1 text-left p-0">
          <div className="flex items-center space-x-2 text-emerald-500">
            <FactoryIcon size={22} />
            <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              VERIFIED RECYCLING HUB
            </Badge>
          </div>
          <SheetTitle className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">
            {factory.name}
          </SheetTitle>
          <SheetDescription className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
            ID: FAC-{factory.id} • Registered Processing Facility
          </SheetDescription>
        </SheetHeader>

        {/* Rating & Trust */}
        <div className="p-3.5 rounded-md bg-emerald-500/5 dark:bg-emerald-950/40 border border-emerald-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <StarIcon size={18} className="text-amber-500 fill-amber-500" />
            <span className="text-sm font-bold text-zinc-900 dark:text-white">4.9 / 5.0 Rating</span>
          </div>
          <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 flex items-center">
            <ShieldKeyIcon size={14} className="mr-1" /> EPA Certified
          </span>
        </div>

        {/* Info Grid */}
        <div className="space-y-4 text-xs">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
              <Location01Icon size={12} /> Address
            </span>
            <p className="font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed">
              {factory.address || 'Industrial Processing Hub Zone, State'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
                <CallIcon size={12} /> Contact
              </span>
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">{factory.phone || '+91 98765 43210'}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
                <Mail01Icon size={12} /> Support Email
              </span>
              <p className="font-semibold text-zinc-800 dark:text-zinc-200 truncate">{factory.email || 'hub@factory.org'}</p>
            </div>
          </div>

          <div className="space-y-1 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <span className="text-[10px] font-mono text-zinc-400 uppercase">Accepted Waste Categories</span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['HDPE Plastic', 'PET Bottles', 'Corrugated Cardboard', 'E-Waste', 'Aluminum Cans'].map((cat, idx) => (
                <Badge key={idx} variant="outline" className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
                  {cat}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <Button onClick={onClose} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono">
          Close Profile Sheet
        </Button>
      </SheetContent>
    </Sheet>
  );
};
