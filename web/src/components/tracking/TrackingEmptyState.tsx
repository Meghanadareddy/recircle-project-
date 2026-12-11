import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { DeliveryTruck01Icon, Compass01Icon, ArrowRight01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';

export const TrackingEmptyState: React.FC = () => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center min-h-[65vh] p-8 text-center space-y-6 max-w-lg mx-auto font-sans"
    >
      {/* Gradient Icon */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-500 flex items-center justify-center ring-8 ring-emerald-500/5 shadow-sm"
      >
        <DeliveryTruck01Icon size={36} />
      </motion.div>

      <div className="space-y-2">
        <h3 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">
          No Active Live Tracking
        </h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-md mx-auto">
          There are no active pickup drivers currently in transit. Live GPS tracking activates when a recycling facility dispatches a driver for your pickup.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs sm:max-w-none justify-center pt-2">
        <Button
          onClick={() => navigate('/app/factories')}
          size="sm"
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold font-mono shadow-lg shadow-emerald-500/20 cursor-pointer h-10 px-5"
        >
          <Compass01Icon size={16} className="mr-1.5" /> Explore Facilities
        </Button>
        <Button
          onClick={() => navigate('/app/recycling/listings')}
          variant="outline"
          size="sm"
          className="w-full sm:w-auto border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold font-mono cursor-pointer h-10 px-5"
        >
          My Listings <ArrowRight01Icon size={14} className="ml-1.5" />
        </Button>
      </div>
    </motion.div>
  );
};
