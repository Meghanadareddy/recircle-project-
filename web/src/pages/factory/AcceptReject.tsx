import React, { useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePickup, useAcceptPickupOffer, useRejectPickupOffer } from '../../hooks/usePickup';
import { PickupReviewHero } from '../../components/factory/review/PickupReviewHero';
import { PickupSummaryCard } from '../../components/factory/review/PickupSummaryCard';
import { CustomerInformationCard } from '../../components/factory/review/CustomerInformationCard';
import { AcceptPickupForm } from '../../components/factory/review/AcceptPickupForm';
import { RejectPickupForm } from '../../components/factory/review/RejectPickupForm';
import { StickyDecisionBar } from '../../components/factory/review/StickyDecisionBar';
import { ReviewSkeleton } from '../../components/factory/review/ReviewSkeleton';
import { ReviewErrorState } from '../../components/factory/review/ReviewErrorState';
import { ReviewEmptyState } from '../../components/factory/review/ReviewEmptyState';
import { toast } from 'react-hot-toast';

export const AcceptReject: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const numericId = Number(id);

  const { data: pickup, isLoading, isError, refetch } = usePickup(numericId);
  const acceptMutation = useAcceptPickupOffer();
  const rejectMutation = useRejectPickupOffer();

  const acceptSectionRef = useRef<HTMLDivElement>(null);
  const rejectSectionRef = useRef<HTMLDivElement>(null);

  const handleAccept = (payload: any) => {
    acceptMutation.mutate(
      { id: numericId, payload },
      {
        onSuccess: () => {
          toast.success(`Pickup Request #${numericId} approved & scheduled!`);
          navigate('/factory/dashboard');
        },
        onError: () => {
          toast.error('Failed to approve pickup request.');
        },
      }
    );
  };

  const handleReject = (reason: string) => {
    rejectMutation.mutate(
      { id: numericId, reason },
      {
        onSuccess: () => {
          toast.success(`Pickup Request #${numericId} rejected.`);
          navigate('/factory/dashboard');
        },
        onError: () => {
          toast.error('Failed to reject pickup request.');
        },
      }
    );
  };

  if (isLoading) {
    return <ReviewSkeleton />;
  }

  if (isError) {
    return (
      <ReviewErrorState
        title="Unable to load pickup decision ticket"
        message="A network or server error occurred while retrieving pickup details."
        onRetry={refetch}
      />
    );
  }

  if (!pickup) {
    return <ReviewEmptyState />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 font-sans">
      {/* 1. Hero Review Banner */}
      <PickupReviewHero pickup={pickup} />

      {/* 2. Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6">
          <PickupSummaryCard pickup={pickup} />
          <CustomerInformationCard user={pickup?.user || (pickup?.listing as any)?.owner} />
        </div>

        {/* Right Column (6 cols on Desktop) */}
        <div className="lg:col-span-6 space-y-6">
          <div ref={acceptSectionRef}>
            <AcceptPickupForm
              onAccept={handleAccept}
              isSubmitting={acceptMutation.isPending}
            />
          </div>

          <div ref={rejectSectionRef}>
            <RejectPickupForm
              onReject={handleReject}
              isSubmitting={rejectMutation.isPending}
            />
          </div>
        </div>
      </div>

      {/* 3. Sticky Decision Command Bar */}
      <StickyDecisionBar
        onAcceptTrigger={() => acceptSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
        onRejectTrigger={() => rejectSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
      />
    </div>
  );
};

export default AcceptReject;
