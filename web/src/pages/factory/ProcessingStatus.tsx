import React, { useRef } from 'react';
import { useParams } from 'react-router-dom';
import { usePickup, useProcessingHistory, useAddProcessingStageMutation } from '../../hooks/usePickup';
import { ProcessingHero } from '../../components/factory/processing/ProcessingHero';
import { ProductionTimeline } from '../../components/factory/processing/ProductionTimeline';
import { QualityInspectionCard } from '../../components/factory/processing/QualityInspectionCard';
import { StageUpdateForm } from '../../components/factory/processing/StageUpdateForm';
import { StickyProcessingPanel } from '../../components/factory/processing/StickyProcessingPanel';
import { ProcessingSkeleton } from '../../components/factory/processing/ProcessingSkeleton';
import { ProcessingErrorState } from '../../components/factory/processing/ProcessingErrorState';
import { ProcessingEmptyState } from '../../components/factory/processing/ProcessingEmptyState';
import { toast } from 'react-hot-toast';

export const ProcessingStatus: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const numericId = Number(id);

  const { data: pickup, isLoading: isPickupLoading, isError: isPickupError, refetch: refetchPickup } = usePickup(numericId);
  const { data: processing, isLoading: isProcLoading, isError: isProcError, refetch: refetchProc } = useProcessingHistory(id || '');
  const addStageMutation = useAddProcessingStageMutation();

  const formSectionRef = useRef<HTMLDivElement>(null);

  const processingList: any[] = Array.isArray(processing)
    ? processing
    : Array.isArray((processing as any)?.data)
    ? (processing as any).data
    : Array.isArray((pickup as any)?.processing_history)
    ? (pickup as any).processing_history
    : [];

  const latestStageObj = processingList.length > 0 ? processingList[processingList.length - 1] : null;
  const currentStage = (latestStageObj?.stage || (pickup as any)?.status || 'received').toLowerCase();

  const handleAdvanceStage = (stage: string) => {
    addStageMutation.mutate(
      { pickup_request_id: numericId, stage },
      {
        onSuccess: () => {
          toast.success(`Production stage advanced to "${stage.toUpperCase()}"!`);
          refetchProc();
          refetchPickup();
        },
        onError: () => {
          toast.error('Failed to log production stage update.');
        },
      }
    );
  };

  if (isPickupLoading || isProcLoading) {
    return <ProcessingSkeleton />;
  }

  if (isPickupError || isProcError) {
    return (
      <ProcessingErrorState
        title="Unable to load production floor telemetry"
        message="A network or server error occurred while fetching recycling stages."
        onRetry={() => {
          refetchPickup();
          refetchProc();
        }}
      />
    );
  }

  if (!pickup) {
    return <ProcessingEmptyState />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 font-sans">
      {/* 1. Industrial Hero Banner */}
      <ProcessingHero pickup={pickup} currentStage={currentStage} />

      {/* 2. Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6">
          <ProductionTimeline stages={processingList} currentStage={currentStage} />
          <QualityInspectionCard pickup={pickup} />
        </div>

        {/* Right Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6" ref={formSectionRef}>
          <StageUpdateForm
            onAdvanceStage={handleAdvanceStage}
            isSubmitting={addStageMutation.isPending}
          />
        </div>
      </div>

      {/* 3. Sticky Production Command Panel */}
      <StickyProcessingPanel
        onAdvanceTrigger={() => formSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
      />
    </div>
  );
};

export default ProcessingStatus;
