import React from 'react';
import { InfoPageLayout } from '../../components/layout/InfoPageLayout';
import { FactoryDiscoveryPage } from '../FactoryDiscoveryPage';

export const PartnerFactories: React.FC = () => {
  const breadcrumbs = [{ label: 'Partner Factories' }];

  return (
    <InfoPageLayout
      title="Verified Recycling Plant Network & Factory Directory"
      subtitle="Browse and connect directly with ISO-certified recycling facilities, scrap processors, and secondary raw material refiners nationwide."
      category="Partners"
      categoryHref="/partner-factories"
      breadcrumbs={breadcrumbs}
      badge="450+ Verified Plants"
      bgVariant="mesh"
    >
      <FactoryDiscoveryPage />
    </InfoPageLayout>
  );
};
