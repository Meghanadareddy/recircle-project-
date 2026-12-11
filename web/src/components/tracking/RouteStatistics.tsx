import React from 'react';
import { motion } from 'framer-motion';
import { Compass01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

export const RouteStatistics: React.FC = () => {
  return (
    <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
      <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm space-y-2 font-mono text-xs">
        <div className="flex items-center space-x-2 text-zinc-900 dark:text-white font-bold">
          <Compass01Icon size={16} className="text-emerald-500" />
          <span>Route Statistics</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <div className="space-y-0.5">
            <span className="text-[9px] text-zinc-400 block uppercase font-bold tracking-wider">Total Distance</span>
            <span className="font-black text-zinc-800 dark:text-zinc-200 text-sm">--</span>
          </div>
          <div className="space-y-0.5">
            <span className="text-[9px] text-zinc-400 block uppercase font-bold tracking-wider">Average Speed</span>
            <span className="font-black text-zinc-800 dark:text-zinc-200 text-sm">-- km/h</span>
          </div>
          <div className="space-y-0.5">
            <span className="text-[9px] text-zinc-400 block uppercase font-bold tracking-wider">Elapsed Time</span>
            <span className="font-black text-zinc-800 dark:text-zinc-200 text-sm">--</span>
          </div>
          <div className="space-y-0.5">
            <span className="text-[9px] text-zinc-400 block uppercase font-bold tracking-wider">Routing Engine</span>
            <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">OSRM</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};
