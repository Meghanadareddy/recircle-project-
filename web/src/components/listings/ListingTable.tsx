import React from 'react';
import { EyeIcon, Cancel01Icon } from 'hugeicons-react';

interface ListingTableProps {
  listings: any[];
  selectedIds: number[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: () => void;
  onSelectListing: (listing: any) => void;
  onCancelListing?: (id: number) => void;
}

export const ListingTable: React.FC<ListingTableProps> = ({
  listings,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onSelectListing,
  onCancelListing,
}) => {
  const isAllSelected = listings.length > 0 && selectedIds.length === listings.length;

  return (
    <div className="w-full overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-sm bg-white dark:bg-zinc-900 shadow-xs">
      <table className="w-full text-left text-xs border-collapse">
        <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 font-mono uppercase text-[10px] border-b border-zinc-200 dark:border-zinc-800 sticky top-0">
          <tr>
            <th className="p-3 w-10 text-center">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={onToggleSelectAll}
                className="rounded-sm border-zinc-300 dark:border-zinc-700 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
            </th>
            <th className="p-3">Ref ID</th>
            <th className="p-3">Listing Title</th>
            <th className="p-3">Category</th>
            <th className="p-3 text-right">Weight</th>
            <th className="p-3 text-right">Reward PTS</th>
            <th className="p-3">Status</th>
            <th className="p-3">Location</th>
            <th className="p-3 text-center">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {listings.map((listing) => {
            const isChecked = selectedIds.includes(listing.id);
            const categoryName = listing.category?.name || 'Waste';
            const weightKg = Number(listing.quantity_kg) || 0;
            const ratePerKg = listing.category?.reward_rate_per_kg || 100;
            const points = Math.round(weightKg * ratePerKg);
            const referenceId = `#LST-${(listing.id || 0).toString().padStart(5, '0')}`;

            return (
              <tr
                key={listing.id}
                className={`hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors ${
                  isChecked ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : ''
                }`}
              >
                <td className="p-3 text-center">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleSelect(listing.id)}
                    className="rounded-sm border-zinc-300 dark:border-zinc-700 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                  />
                </td>
                <td className="p-3 font-mono font-bold text-zinc-600 dark:text-zinc-400">
                  {referenceId}
                </td>
                <td className="p-3 font-bold text-zinc-900 dark:text-white max-w-xs truncate">
                  {listing.title || 'Untitled Listing'}
                </td>
                <td className="p-3 text-zinc-600 dark:text-zinc-300 font-medium">
                  {categoryName}
                </td>
                <td className="p-3 text-right font-mono font-bold text-zinc-900 dark:text-white">
                  {weightKg} KG
                </td>
                <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  +{points.toLocaleString()}
                </td>
                <td className="p-3">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                    {listing.status}
                  </span>
                </td>
                <td className="p-3 text-zinc-500 dark:text-zinc-400 truncate max-w-xs">
                  {listing.pickup_city || listing.pickup_address || 'Mumbai'}
                </td>
                <td className="p-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => onSelectListing(listing)}
                      className="p-1.5 rounded-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-emerald-500 transition-colors cursor-pointer"
                      title="View Details"
                    >
                      <EyeIcon size={14} />
                    </button>
                    {['created', 'pending'].includes(listing.status) && onCancelListing && (
                      <button
                        onClick={() => onCancelListing(listing.id)}
                        className="p-1.5 rounded-sm hover:bg-red-50 dark:hover:bg-red-950/40 text-red-500 transition-colors cursor-pointer"
                        title="Cancel Listing"
                      >
                        <Cancel01Icon size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
