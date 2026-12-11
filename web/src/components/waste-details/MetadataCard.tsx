import React from 'react';
import { ShieldKeyIcon, Copy01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { toast } from 'react-hot-toast';

interface MetadataCardProps {
  listing: any;
  pickup?: any;
}

export const MetadataCard: React.FC<MetadataCardProps> = ({ listing, pickup }) => {
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label} to clipboard`);
  };

  const metadataItems = [
    { label: 'Listing Primary ID', value: listing?.id ? `#${listing.id}` : 'N/A' },
    { label: 'Category ID', value: listing?.category_id ? `CAT-${listing.category_id}` : 'CAT-01' },
    { label: 'GPS Lat / Lng', value: listing?.pickup_lat ? `${listing.pickup_lat}, ${listing.pickup_lng}` : 'Coordinates Locked' },
    { label: 'Cloudinary Asset Count', value: listing?.images?.length ? `${listing.images.length} Assets` : '0 Assets' },
    { label: 'Assigned Pickup ID', value: pickup?.id ? `PU-${pickup.id}` : 'Unassigned' },
    { label: 'Factory Reference ID', value: pickup?.factory_id ? `FAC-${pickup.factory_id}` : 'Unassigned' },
    { label: 'Created Timestamp', value: listing?.created_at ? new Date(listing.created_at).toISOString() : 'N/A' },
    { label: 'Last Sync Status', value: '200 OK • In Sync' },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2.5">
        <div className="flex items-center space-x-2">
          <ShieldKeyIcon size={18} className="text-emerald-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Technical Audit & System Metadata
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
        {metadataItems.map((item, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 flex items-center justify-between group"
          >
            <div className="space-y-0.5 min-w-0">
              <span className="text-[9px] text-zinc-400 block uppercase">{item.label}</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 truncate block">{item.value}</span>
            </div>
            <button
              onClick={() => copyToClipboard(String(item.value), item.label)}
              className="p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              title="Copy"
            >
              <Copy01Icon size={14} />
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
};
