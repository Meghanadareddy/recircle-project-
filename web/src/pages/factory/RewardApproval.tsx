import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePickup, useProcessingHistory } from '../../hooks/usePickup';
import { useApproveRewardMutation } from '../../hooks/useRewards';
import { RewardHero } from '../../components/factory/rewards/RewardHero';
import { RewardBreakdownCard } from '../../components/factory/rewards/RewardBreakdownCard';
import { ApprovalChecklist } from '../../components/factory/rewards/ApprovalChecklist';
import { RewardApprovalForm } from '../../components/factory/rewards/RewardApprovalForm';
import { StickyApprovalPanel } from '../../components/factory/rewards/StickyApprovalPanel';
import { RewardApprovalSkeleton } from '../../components/factory/rewards/RewardApprovalSkeleton';
import { RewardApprovalErrorState } from '../../components/factory/rewards/RewardApprovalErrorState';
import { RewardApprovalEmptyState } from '../../components/factory/rewards/RewardApprovalEmptyState';
import { toast } from 'react-hot-toast';

export const RewardApproval: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const numericId = Number(id);

  const { data: pickup, isLoading: isPickupLoading, isError: isPickupError, refetch: refetchPickup } = usePickup(numericId);
  const { isLoading: isProcLoading, isError: isProcError, refetch: refetchProc } = useProcessingHistory(id || '');

  const approveMutation = useApproveRewardMutation();

  const [verifiedWeight, setVerifiedWeight] = useState<number>(0);
  const [remarks, setRemarks] = useState('Material verified and grade A purity confirmed.');

  React.useEffect(() => {
    if (pickup) {
      const w = (pickup as any).listing?.quantity_kg || (pickup as any).estimated_weight || 0;
      setVerifiedWeight(w);
    }
  }, [pickup]);

  const [checklist, setChecklist] = useState({
    weightVerified: true,
    qualityVerified: true,
    imagesVerified: true,
    processingComplete: true,
    rewardEligible: true,
  });

  const formSectionRef = useRef<HTMLDivElement>(null);

  const isValidChecklist =
    checklist.weightVerified &&
    checklist.qualityVerified &&
    checklist.imagesVerified &&
    checklist.processingComplete &&
    checklist.rewardEligible;

  const handleCheckChange = (key: string, val: boolean) => {
    setChecklist((prev) => ({ ...prev, [key]: val }));
  };

  const handleApprove = () => {
    approveMutation.mutate(
      {
        pickup_request_id: numericId,
        approved: true,
        remarks,
        verified_weight: verifiedWeight,
      },
      {
        onSuccess: () => {
          toast.success(`Reward settlement approved for Pickup #${numericId}!`);
          navigate('/factory/pickups');
        },
        onError: () => {
          toast.error('Failed to approve reward settlement.');
        },
      }
    );
  };

  if (isPickupLoading || isProcLoading) {
    return <RewardApprovalSkeleton />;
  }

  if (isPickupError || isProcError) {
    return (
      <RewardApprovalErrorState
        title="Unable to load reward verification ticket"
        message="A network or server error occurred while retrieving monetary settlement data."
        onRetry={() => {
          refetchPickup();
          refetchProc();
        }}
      />
    );
  }

  if (!pickup) {
    return <RewardApprovalEmptyState />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 font-sans">
      {/* 1. Financial Verification Hero Banner */}
      <RewardHero pickup={pickup} />

      {/* 2. Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6">
          <RewardBreakdownCard pickup={pickup} verifiedWeight={verifiedWeight} />
          <ApprovalChecklist checks={checklist} onChange={handleCheckChange} />
        </div>

        {/* Right Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6" ref={formSectionRef}>
          <RewardApprovalForm
            verifiedWeight={verifiedWeight}
            onWeightChange={setVerifiedWeight}
            remarks={remarks}
            onRemarksChange={setRemarks}
            onApprove={handleApprove}
            isSubmitting={approveMutation.isPending}
            isValidChecklist={isValidChecklist}
          />
        </div>
      </div>

      {/* 3. Sticky Financial Command Panel */}
      <StickyApprovalPanel
        onApproveTrigger={() => formSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
        isValidChecklist={isValidChecklist}
      />
    </div>
  );
};

export default RewardApproval;
