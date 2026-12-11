import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DeliveryTruck01Icon, FactoryIcon } from 'hugeicons-react';
import { Button } from '../ui/button';

export const EmptyPickupState: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="p-8 rounded-md bg-zinc-50/50 dark:bg-zinc-900/40 border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-4">
      <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto ring-8 ring-emerald-500/5">
        <DeliveryTruck01Icon size={24} />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h4 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          No Pickup Requests Yet
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          No recycling factory center has submitted a collection offer for this listing yet. Once a factory shows interest, all offers and logistics schedules will appear here.
        </p>
      </div>
      <Button
        onClick={() => navigate('/factories')}
        variant="outline"
        size="sm"
        className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 text-xs font-bold font-mono cursor-pointer"
      >
        <FactoryIcon size={14} className="mr-1.5" /> Browse Nearby Factories
      </Button>
    </div>
  );
};
