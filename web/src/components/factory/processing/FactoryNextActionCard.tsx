import React from 'react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { ArrowRight01Icon, Settings02Icon, CheckmarkCircle02Icon } from 'hugeicons-react';
import { useNavigate } from 'react-router-dom';

interface FactoryNextActionCardProps {
  pickup: any;
}

export const FactoryNextActionCard: React.FC<FactoryNextActionCardProps> = ({ pickup }) => {
  const navigate = useNavigate();

  const pickupId = pickup?.id || 1;
  const rawStatus = (pickup?.status || 'collected').toLowerCase();
  const processingStage = (pickup?.processing_stage || pickup?.processing_status || 'received').toLowerCase();

  const getStageDetails = () => {
    if (rawStatus === 'completed') {
      return {
        currentStage: 'Completed & Settled',
        nextStep: 'Archive & Audit Manifest',
        buttonLabel: 'View Settlement Details',
        route: `/factory/pickups/${pickupId}/rewards`,
      };
    }
    if (processingStage === 'sorting' || rawStatus === 'processing') {
      return {
        currentStage: 'Sorting & Inspection',
        nextStep: 'Quality Check & Processing Progress',
        buttonLabel: 'Update Processing Progress →',
        route: `/factory/pickups/${pickupId}/processing`,
      };
    }
    return {
      currentStage: 'Waste Collected',
      nextStep: 'Begin Processing',
      buttonLabel: 'Continue Processing →',
      route: `/factory/pickups/${pickupId}/processing`,
    };
  };

  const stage = getStageDetails();

  return (
    <Card className="p-4 bg-gradient-to-r from-emerald-950/90 via-zinc-900 to-black border border-emerald-500/30 rounded-md font-mono text-xs text-white space-y-3 shadow-md">
      <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2.5">
        <div className="flex items-center space-x-2">
          <Settings02Icon size={16} className="text-emerald-400" />
          <span className="font-bold uppercase tracking-wider text-[11px]">Factory Workflow Action</span>
        </div>
        <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px]">
          HUB WORKSPACE
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <span className="text-[10px] text-zinc-400 uppercase font-bold block">Current Stage</span>
          <p className="font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
            <CheckmarkCircle02Icon size={13} /> {stage.currentStage}
          </p>
        </div>

        <div>
          <span className="text-[10px] text-zinc-400 uppercase font-bold block">Next Operational Step</span>
          <p className="font-bold text-white mt-0.5">{stage.nextStep}</p>
        </div>
      </div>

      <div className="pt-1">
        <Button
          onClick={() => navigate(stage.route)}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs h-9 cursor-pointer shadow-md flex items-center justify-center gap-2"
        >
          <span>{stage.buttonLabel}</span>
          <ArrowRight01Icon size={14} />
        </Button>
      </div>
    </Card>
  );
};
