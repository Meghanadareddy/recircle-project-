import React from 'react';
import { WasteMarketplaceCard } from './WasteMarketplaceCard';
import type { MarketplaceViewMode } from './MarketplaceToolbar';

interface MarketplaceGridProps {
  listings: any[];
  viewMode: MarketplaceViewMode;
  onPreview: (listing: any) => void;
}

export const MarketplaceGrid: React.FC<MarketplaceGridProps> = ({
  listings,
  viewMode,
  onPreview,
}) => {
  if (viewMode === 'list') {
    return (
      <div className="space-y-3 font-mono">
        {listings.map((item, idx) => (
          <WasteMarketplaceCard key={idx} listing={item} onPreview={onPreview} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono">
      {listings.map((item, idx) => (
        <WasteMarketplaceCard key={idx} listing={item} onPreview={onPreview} />
      ))}
    </div>
  );
};
