import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircleIcon, RefreshIcon } from 'hugeicons-react';
import { Button } from '../ui/button';

interface OfflineBannerProps {
  onReconnect?: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ onReconnect }) => {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -10, opacity: 0 }}
        className="p-3 bg-amber-500/8 border border-amber-500/20 rounded-xl flex items-center justify-between text-amber-600 dark:text-amber-400 font-mono text-xs backdrop-blur-sm"
      >
        <div className="flex items-center space-x-2">
          <AlertCircleIcon size={14} />
          <span className="font-bold">Tracking stream disconnected</span>
          <span className="hidden sm:inline text-amber-500/70">— Attempting background reconnection...</span>
        </div>
        {onReconnect && (
          <Button
            onClick={onReconnect}
            variant="outline"
            size="sm"
            className="h-7 text-[10px] border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold hover:bg-amber-500/10 cursor-pointer"
          >
            <RefreshIcon size={11} className="mr-1" /> Retry
          </Button>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
