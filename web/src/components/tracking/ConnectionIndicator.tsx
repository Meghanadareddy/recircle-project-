import React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '../ui/badge';
import type { ConnectionState } from '../../hooks/useTracking';
import { Wifi01Icon } from 'hugeicons-react';

interface ConnectionIndicatorProps {
  state: ConnectionState;
}

export const ConnectionIndicator: React.FC<ConnectionIndicatorProps> = ({ state }) => {
  if (state === 'connected') {
    return (
      <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400 }}>
        <Badge className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold flex items-center gap-1.5 px-2 py-0.5">
          <motion.span
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="w-1.5 h-1.5 rounded-full bg-emerald-500"
          />
          <Wifi01Icon size={10} /> LIVE
        </Badge>
      </motion.div>
    );
  }

  if (state === 'reconnecting') {
    return (
      <motion.div animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}>
        <Badge className="bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-mono font-bold flex items-center gap-1.5 px-2 py-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <Wifi01Icon size={10} /> RECONNECTING
        </Badge>
      </motion.div>
    );
  }

  return (
    <Badge variant="outline" className="border-red-500/30 text-red-400 text-[10px] font-mono flex items-center gap-1.5 px-2 py-0.5">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
      <Wifi01Icon size={10} /> OFFLINE
    </Badge>
  );
};
