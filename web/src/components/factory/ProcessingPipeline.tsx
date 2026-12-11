import React from 'react';
import { Card } from '../ui/card';
import { ArrowRight01Icon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { usePickups } from '../../hooks/usePickup';

export const ProcessingPipeline: React.FC = () => {
  const { data: pickupsData } = usePickups();
  const pickups = (pickupsData as any)?.items || (pickupsData as any) || [];

  const requestedCount = pickups.filter((p: any) => p.status === 'requested' || p.status === 'pending').length;
  const assignedCount = pickups.filter((p: any) => p.status === 'accepted' || p.status === 'driver_assigned' || p.status === 'en_route').length;
  const arrivedCount = pickups.filter((p: any) => p.status === 'arrived' || p.status === 'picked_up').length;
  const processingCount = pickups.filter((p: any) => p.status === 'in_facility' || p.status === 'processing').length;
  const verifiedCount = pickups.filter((p: any) => p.status === 'verified' || p.status === 'quality_check').length;
  const completedCount = pickups.filter((p: any) => p.status === 'completed').length;

  const stages = [
    { stage: '1. Intake Requests', status: 'PENDING', count: `${requestedCount} Pickups` },
    { stage: '2. En-Route Pickup', status: 'IN TRANSIT', count: `${assignedCount} Vehicles` },
    { stage: '3. Arrival & Weight', status: 'FACILITY INTAKE', count: `${arrivedCount} Arrived` },
    { stage: '4. Sort & Process', status: 'PROCESSING', count: `${processingCount} Lots` },
    { stage: '5. Quality Audit', status: 'VERIFYING', count: `${verifiedCount} Streams` },
    { stage: '6. Completed Batch', status: 'SETTLED', count: `${completedCount} Finished` },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <CheckmarkCircle02Icon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
          Industrial Processing Pipeline Operations
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-2">
        {stages.map((st, idx) => (
          <div key={idx} className="p-3 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1 relative">
            <span className="text-[9px] text-emerald-500 font-bold uppercase block">{st.status}</span>
            <h4 className="font-bold text-zinc-900 dark:text-white text-xs">{st.stage}</h4>
            <span className="text-[10px] text-zinc-500 block">{st.count}</span>
            {idx < stages.length - 1 && (
              <ArrowRight01Icon size={12} className="hidden md:block absolute -right-2 top-1/2 -translate-y-1/2 text-zinc-400 z-10" />
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};
