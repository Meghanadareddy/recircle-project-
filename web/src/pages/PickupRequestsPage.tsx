import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  TruckIcon,
  UserCircleIcon,
  Chat01Icon,
  Location01Icon,
} from 'hugeicons-react';
import { pickupApi } from '../api';
import { useWebSocket } from '../hooks/useWebSocket';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import type { PickupRequest } from '../types';

export const PickupRequestsPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedPickup, setSelectedPickup] = useState<PickupRequest | null>(null);

  const { data: pickupsData, isLoading } = useQuery({
    queryKey: ['my-pickup-requests'],
    queryFn: () => pickupApi.getPickups(),
  });

  const pickups: PickupRequest[] = pickupsData?.data || [];

  // Live WebSocket Driver Tracking Hook
  const { isConnected } = useWebSocket(
    selectedPickup ? `/tracking/${selectedPickup.id}` : '',
    {
      autoConnect: !!selectedPickup,
      onMessage: (payload) => {
        if (payload.latitude && payload.longitude) {
          setSelectedPickup((prev) =>
            prev ? { ...prev, tracking_lat: payload.latitude, tracking_lng: payload.longitude } : null
          );
        }
      },
    }
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Pickup & Logistics Management</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Track driver assignments, live GPS transit streams, and collection completions
        </p>
      </div>

      {/* Pickups List */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : pickups.length === 0 ? (
        <EmptyState
          title="No Pickup Requests Yet"
          description="Request a pickup from verified factories on your waste listings page."
          icon={<TruckIcon size={32} />}
          actionText="Explore Factories"
          onAction={() => navigate('/factories')}
        />
      ) : (
        <div className="space-y-4">
          {pickups.map((pickup) => (
            <Card key={pickup.id} className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-zinc-400">Pickup #{pickup.id}</span>
                    <Badge
                      variant={
                        pickup.status === 'completed'
                          ? 'emerald'
                          : pickup.status === 'in_transit'
                          ? 'sky'
                          : pickup.status === 'cancelled'
                          ? 'red'
                          : 'amber'
                      }
                    >
                      {pickup.status}
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {pickup.listing?.title || `Waste Listing #${pickup.waste_listing_id}`}
                  </h3>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/chat?pickup_id=${pickup.id}`)}
                    leftIcon={<Chat01Icon size={16} />}
                  >
                    Chat with Factory
                  </Button>

                  {(pickup.status === 'in_transit' || pickup.status === 'driver_assigned') && (
                    <Button
                      size="sm"
                      onClick={() => setSelectedPickup(pickup)}
                      leftIcon={<Location01Icon size={16} />}
                    >
                      Live Tracking
                    </Button>
                  )}
                </div>
              </div>

              {/* Status Stepper Progression */}
              <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold">Scheduled Date</span>
                  <p className="font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5">
                    {pickup.scheduled_date ? new Date(pickup.scheduled_date).toLocaleDateString() : 'Pending'}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold">Assigned Driver</span>
                  <p className="font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5">
                    {pickup.driver_name || 'Assigning...'}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold">Vehicle Number</span>
                  <p className="font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5">
                    {pickup.vehicle_number || 'TBD'}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold">Weight & Price</span>
                  <p className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {pickup.actual_weight_kg ? `${pickup.actual_weight_kg} kg` : 'Pending weigh-in'}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Live Driver Tracking Modal */}
      {selectedPickup && (
        <Modal
          isOpen={!!selectedPickup}
          onClose={() => setSelectedPickup(null)}
          title={`Live Driver Tracking - Pickup #${selectedPickup.id}`}
          maxWidth="lg"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-sm bg-zinc-100 dark:bg-zinc-800">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                  <UserCircleIcon size={24} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    {selectedPickup.driver_name || 'Driver in transit'}
                  </h4>
                  <p className="text-[11px] text-zinc-500">{selectedPickup.vehicle_number || 'Vehicle KA-01-EA-1234'}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {isConnected ? 'Live WebSocket Stream' : 'Connecting GPS...'}
                </span>
              </div>
            </div>

            {/* Live Driver Tracking Info Panel */}
            <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm p-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Driver</span>
                <span className="font-semibold text-zinc-900 dark:text-white">{selectedPickup.driver_name || 'Assigned Driver'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Vehicle</span>
                <span className="font-mono text-zinc-900 dark:text-white">{selectedPickup.vehicle_number || 'EV Truck #42'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Current GPS Coordinates</span>
                <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                  {selectedPickup.tracking_lat || 12.9716}, {selectedPickup.tracking_lng || 77.5946}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedPickup(null)}>
                Close Live Tracking
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
