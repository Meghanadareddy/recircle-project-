import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  Building01Icon,
  Recycle01Icon,
  Location01Icon,
  Leaf01Icon,
  StarIcon,
  Analytics01Icon,
  CallIcon,
} from 'hugeicons-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';
import { useFactory } from '../../hooks/useFactory';
import { FactoryHero } from '../../components/factory-details/FactoryHero';
import { FactoryKpiGrid } from '../../components/factory-details/FactoryKpiGrid';
import { FactoryOverview } from '../../components/factory-details/FactoryOverview';
import { AcceptedWasteGrid } from '../../components/factory-details/AcceptedWasteGrid';
import { FactoryServiceMap } from '../../components/factory-details/FactoryServiceMap';
import { FactorySustainability } from '../../components/factory-details/FactorySustainability';
import { FactoryOperatingHours } from '../../components/factory-details/FactoryOperatingHours';
import { FactoryReviewList } from '../../components/factory-details/FactoryReviewList';
import { FactoryAnalytics } from '../../components/factory-details/FactoryAnalytics';
import { CertificationSection } from '../../components/factory-details/CertificationSection';
import { ContactSection } from '../../components/factory-details/ContactSection';
import { StickyActionPanel } from '../../components/factory-details/StickyActionPanel';
import { RelatedFactories } from '../../components/factory-details/RelatedFactories';
import { FactoryGallery } from '../../components/factory-details/FactoryGallery';
import { FactoryDetailSkeleton } from '../../components/factory-details/FactoryDetailSkeleton';
import { WidgetErrorState } from '../../components/factory-details/WidgetErrorState';

export const FactoryDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [isFavorite, setIsFavorite] = useState(false);

  const { data: factory, isLoading, isError, refetch } = useFactory(id || '');

  const handleToggleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? 'Removed from saved factories' : 'Saved to favorite factories');
  };

  const handleRequestPickup = () => {
    toast.success(`Initiating waste pickup request for ${factory?.name || 'Factory'}...`);
    navigate('/upload');
  };

  if (isLoading) {
    return <FactoryDetailSkeleton />;
  }

  if (isError || !factory) {
    return (
      <WidgetErrorState
        title="Unable to load factory profile"
        message="The requested recycling facility record could not be retrieved from the server."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Hero Profile Banner */}
      <FactoryHero
        factory={factory}
        isFavorite={isFavorite}
        onToggleFavorite={handleToggleFavorite}
        onRequestPickup={handleRequestPickup}
      />

      {/* 2. Operational KPI Metrics Grid */}
      <FactoryKpiGrid factory={factory} />

      {/* 3. Main Intelligence Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols on Desktop) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Navigation Tabs */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="w-full grid grid-cols-4 sm:grid-cols-7 h-auto p-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md font-mono text-xs overflow-x-auto">
              <TabsTrigger value="overview" className="text-[11px] py-1.5 cursor-pointer">
                <Building01Icon size={12} className="mr-1" /> Overview
              </TabsTrigger>
              <TabsTrigger value="waste" className="text-[11px] py-1.5 cursor-pointer">
                <Recycle01Icon size={12} className="mr-1" /> Materials
              </TabsTrigger>
              <TabsTrigger value="location" className="text-[11px] py-1.5 cursor-pointer">
                <Location01Icon size={12} className="mr-1" /> Location
              </TabsTrigger>
              <TabsTrigger value="sustainability" className="text-[11px] py-1.5 cursor-pointer">
                <Leaf01Icon size={12} className="mr-1" /> ESG
              </TabsTrigger>
              <TabsTrigger value="reviews" className="text-[11px] py-1.5 cursor-pointer">
                <StarIcon size={12} className="mr-1 text-amber-500 fill-amber-500" /> Reviews
              </TabsTrigger>
              <TabsTrigger value="analytics" className="text-[11px] py-1.5 cursor-pointer">
                <Analytics01Icon size={12} className="mr-1" /> Analytics
              </TabsTrigger>
              <TabsTrigger value="contact" className="text-[11px] py-1.5 cursor-pointer">
                <CallIcon size={12} className="mr-1" /> Contact
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab Content */}
            <TabsContent value="overview" className="space-y-6 pt-4">
              <FactoryOverview factory={factory} />
              <AcceptedWasteGrid categories={factory.accepted_categories} />
              <FactoryServiceMap factory={factory} />
              <FactoryOperatingHours factory={factory} />
            </TabsContent>

            {/* Accepted Materials Tab Content */}
            <TabsContent value="waste" className="pt-4">
              <AcceptedWasteGrid categories={factory.accepted_categories} />
            </TabsContent>

            {/* Service Location Map Tab Content */}
            <TabsContent value="location" className="space-y-6 pt-4">
              <FactoryServiceMap factory={factory} />
              <FactoryOperatingHours factory={factory} />
            </TabsContent>

            {/* ESG Sustainability Tab Content */}
            <TabsContent value="sustainability" className="pt-4">
              <FactorySustainability factory={factory} />
            </TabsContent>

            {/* Customer Reviews Tab Content */}
            <TabsContent value="reviews" className="pt-4">
              <FactoryReviewList factoryId={id || factory.id} factory={factory} />
            </TabsContent>

            {/* Analytics Tab Content */}
            <TabsContent value="analytics" className="pt-4">
              <FactoryAnalytics factory={factory} />
            </TabsContent>

            {/* Contact Tab Content */}
            <TabsContent value="contact" className="space-y-6 pt-4">
              <ContactSection factory={factory} />
              <CertificationSection factoryId={id || factory.id} />
            </TabsContent>
          </Tabs>

          {/* Facility Photo Gallery */}
          <FactoryGallery images={(factory as any).photos} />

          {/* Similar Facilities Recommendations */}
          <RelatedFactories currentFactoryId={id || factory.id} />
        </div>

        {/* Right Sticky Sidebar (4 cols on Desktop) */}
        <div className="lg:col-span-4 space-y-6">
          <StickyActionPanel
            factory={factory}
            isFavorite={isFavorite}
            onToggleFavorite={handleToggleFavorite}
            onRequestPickup={handleRequestPickup}
          />
        </div>
      </div>
    </div>
  );
};

export default FactoryDetail;
