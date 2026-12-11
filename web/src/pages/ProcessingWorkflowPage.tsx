import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { pickupApi } from '../api';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { CheckmarkCircle02Icon, Time02Icon } from 'hugeicons-react';

interface StageRecord {
  stage: string;
  notes?: string;
}

export const ProcessingWorkflowPage: React.FC = () => {
  const { pickupId } = useParams<{ pickupId: string }>();

  const { data: stages = [], isLoading } = useQuery<StageRecord[]>({
    queryKey: ['processing-stages', pickupId],
    queryFn: async () => {
      if (!pickupId) return [];
      try {
        const res = await pickupApi.getPickupById(Number(pickupId));
        return (res.data as unknown as StageRecord[]) || [];
      } catch {
        return [];
      }
    },
    enabled: !!pickupId,
  });

  const allPossibleStages = ['sorting', 'cleaning', 'shredding', 'melting', 'remanufactured'];

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Industrial Processing Workflow</h1>
        <p className="text-xs text-zinc-500">Track raw material transformation stages inside licensed recycling plants</p>
      </div>

      <Card>
        <div className="p-6 space-y-6">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Pickup #{pickupId} Processing Timeline</h3>

          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-zinc-200 dark:before:bg-zinc-800">
              {allPossibleStages.map((stageName) => {
                const recordedStage = (stages || []).find((s: StageRecord) => s.stage === stageName);
                const isDone = !!recordedStage;

                return (
                  <div key={stageName} className="relative flex items-center space-x-4">
                    <div className={`relative z-10 p-1.5 rounded-full ${isDone ? 'bg-emerald-600 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'}`}>
                      {isDone ? <CheckmarkCircle02Icon size={16} /> : <Time02Icon size={16} />}
                    </div>
                    <div className="flex-1 p-4 rounded-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs flex items-center justify-between shadow-xs">
                      <div>
                        <span className="font-bold text-zinc-900 dark:text-zinc-100 capitalize block">{stageName}</span>
                        <span className="text-[11px] text-zinc-500">{isDone ? (recordedStage?.notes || 'Stage Completed') : 'Pending Factory Processing'}</span>
                      </div>
                      {isDone ? <Badge variant="emerald">Done</Badge> : <span className="text-[10px] text-zinc-400 font-semibold uppercase">Pending</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ProcessingWorkflowPage;
