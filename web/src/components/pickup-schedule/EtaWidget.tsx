import React from 'react';
import { Clock01Icon, Navigation01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface EtaWidgetProps {
  pickup: any;
}

export const EtaWidget: React.FC<EtaWidgetProps> = ({ pickup }) => {
  return (
    <Card className="p-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/30 rounded-md shadow-xs flex items-center justify-between font-mono text-xs">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold">
          <Clock01Icon size={20} className="animate-spin" />
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 uppercase font-bold block">Live Logistics Countdown</span>
          <h4 className="text-sm font-black text-zinc-900 dark:text-white">
            ETA: {pickup?.eta || '15 Minutes Away'}
          </h4>
        </div>
      </div>

      <div className="text-right">
        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block flex items-center justify-end">
          <Navigation01Icon size={12} className="mr-0.5" /> 2.4 KM Distance
        </span>
        <span className="text-[10px] text-zinc-400">On-Time SLA Guaranteed</span>
      </div>
    </Card>
  );
};
