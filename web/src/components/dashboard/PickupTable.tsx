import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TruckIcon, Comment01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import type { PickupRequest } from '../../types';

interface PickupTableProps {
  pickups: PickupRequest[];
}

export const PickupTable: React.FC<PickupTableProps> = ({ pickups }) => {
  const navigate = useNavigate();

  // Helper for Status Badge styling
  const getStatusBadge = (status: string) => {
    switch ((status || '').toLowerCase()) {
      case 'completed':
        return <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono text-[10px]">Completed</Badge>;
      case 'on_route':
      case 'on route':
      case 'in_transit':
      case 'scheduled':
        return <Badge className="bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 font-mono text-[10px]">On Route</Badge>;
      case 'accepted':
        return <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-mono text-[10px]">Accepted</Badge>;
      case 'pending':
        return <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-mono text-[10px]">Pending</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 font-mono text-[10px]">Cancelled</Badge>;
      default:
        return <Badge variant="outline" className="font-mono text-[10px]">{status}</Badge>;
    }
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-3">
        <div className="space-y-0.5">
          <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <TruckIcon size={18} className="text-emerald-500" />
            Active Pickup Requests
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real-time status of scheduled recycling pick-ups.
          </p>
        </div>

        <Button
          size="xs"
          variant="outline"
          onClick={() => navigate('/pickups')}
          className="text-xs border-zinc-300 dark:border-zinc-700"
        >
          View All Pickups →
        </Button>
      </div>

      {/* Table Surface */}
      {pickups.length === 0 ? (
        <div className="py-8 text-center space-y-1">
          <p className="text-xs text-zinc-500 font-medium">No active pickup requests found.</p>
          <p className="text-[11px] text-zinc-400">Submit a waste listing to schedule your first eco-pickup!</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 uppercase font-mono text-[10px] tracking-wider">
                <th className="py-2.5 px-3">ID / Status</th>
                <th className="py-2.5 px-3">Destination Factory</th>
                <th className="py-2.5 px-3">Scheduled Date</th>
                <th className="py-2.5 px-3">Estimated Weight</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-medium text-zinc-900 dark:text-zinc-200">
              {pickups.map((pickup: any) => (
                <tr key={pickup.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-zinc-400 font-bold">#{pickup.id}</span>
                      {getStatusBadge(pickup.status)}
                    </div>
                  </td>

                  <td className="py-3 px-3 font-semibold text-zinc-900 dark:text-white">
                    {pickup.factory_name || pickup.factory?.name || 'Assigned Recycling Hub'}
                  </td>

                  <td className="py-3 px-3 font-mono text-zinc-500 dark:text-zinc-400">
                    {pickup.pickup_date || pickup.scheduled_date
                      ? new Date(pickup.pickup_date || pickup.scheduled_date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Scheduled'}
                  </td>

                  <td className="py-3 px-3 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                    {pickup.actual_weight_kg || pickup.estimated_weight_kg || pickup.weight_kg || pickup.quantity_kg || pickup.listing?.quantity_kg || pickup.waste_listing?.quantity_kg || 50} KG
                  </td>

                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => navigate('/processing')}
                        className="h-7 text-[11px] px-2"
                        title="Track Live"
                      >
                        <TruckIcon size={12} className="mr-1 text-emerald-500" />
                        Track
                      </Button>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => navigate('/chat')}
                        className="h-7 text-[11px] px-2 text-zinc-500"
                        title="Chat Driver"
                      >
                        <Comment01Icon size={12} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};
