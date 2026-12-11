import React from 'react';
import { useParams } from 'react-router-dom';
import { usePickup } from '../../hooks/usePickup';
import { PickupHero } from '../../components/pickup-schedule/PickupHero';
import { ExecutiveStatusGrid } from '../../components/pickup-schedule/ExecutiveStatusGrid';
import { PickupProgressTracker } from '../../components/pickup-schedule/PickupProgressTracker';
import { LiveLogisticsMap } from '../../components/pickup-schedule/LiveLogisticsMap';
import { PickupScheduleCard } from '../../components/pickup-schedule/PickupScheduleCard';
import { DriverProfileCard } from '../../components/pickup-schedule/DriverProfileCard';
import { FactorySummaryCard } from '../../components/pickup-schedule/FactorySummaryCard';
import { WasteSummaryCard } from '../../components/pickup-schedule/WasteSummaryCard';
import { PreparationChecklist } from '../../components/pickup-schedule/PreparationChecklist';
import { EtaWidget } from '../../components/pickup-schedule/EtaWidget';
import { SustainabilityPreview } from '../../components/pickup-schedule/SustainabilityPreview';
import { ActionCenter } from '../../components/pickup-schedule/ActionCenter';
import { PickupScheduleSkeleton } from '../../components/pickup-schedule/PickupScheduleSkeleton';
import { WidgetErrorState } from '../../components/pickup-schedule/WidgetErrorState';

export const PickupSchedule: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const numericId = Number(id || 1);
  const { data: pickup, isLoading, isError, refetch } = usePickup(numericId);

  if (isLoading) {
    return <PickupScheduleSkeleton />;
  }

  if (isError || !pickup) {
    return (
      <WidgetErrorState
        title="Unable to load pickup scheduling record"
        message="The requested logistics operation details could not be retrieved from the server."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Hero Profile Banner */}
      <PickupHero pickup={pickup} />

      {/* 2. Live ETA Countdown Widget */}
      <EtaWidget pickup={pickup} />

      {/* 3. Executive KPI Status Cards */}
      <ExecutiveStatusGrid pickup={pickup} />

      {/* 4. Interactive Progress Stage Tracker */}
      <PickupProgressTracker pickup={pickup} />

      {/* 5. Main Split Operations Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Logistics Workspace (7 cols on Desktop) */}
        <div className="lg:col-span-7 space-y-6">
          <LiveLogisticsMap pickup={pickup} />
          <PickupScheduleCard pickup={pickup} />
          <WasteSummaryCard pickup={pickup} />
          <PreparationChecklist />
        </div>

        {/* Right Dispatch & Action Panel (5 cols on Desktop) */}
        <div className="lg:col-span-5 space-y-6">
          <ActionCenter pickup={pickup} />
          <DriverProfileCard
            driver={
              pickup?.driver ||
              (pickup?.driver_name
                ? {
                    name: pickup.driver_name,
                    phone: pickup.driver_phone,
                    vehicle: pickup.vehicle_number,
                  }
                : null)
            }
          />
          <FactorySummaryCard factory={pickup.factory} />
          <SustainabilityPreview />
        </div>
      </div>
    </div>
  );
};

export default PickupSchedule;
