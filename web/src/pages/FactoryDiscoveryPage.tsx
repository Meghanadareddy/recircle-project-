import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { factoryApi, wasteApi, categoryApi, pickupApi } from '../api';
import type { Factory, WasteCategory } from '../types';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Select } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/skeleton';
import { Factory01Icon, Location01Icon, StarIcon, CheckmarkCircle02Icon, TruckIcon } from 'hugeicons-react';
import toast from 'react-hot-toast';

export const FactoryDiscoveryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedFactory, setSelectedFactory] = useState<Factory | null>(null);
  const [selectedListingId, setSelectedListingId] = useState<number | null>(null);

  const { data: factories = [], isLoading: isLoadingFactories } = useQuery({
    queryKey: ['factories', selectedCategory],
    queryFn: async () => {
      const res = await factoryApi.getFactories(selectedCategory !== 'all' ? { category_id: Number(selectedCategory) } : undefined);
      return res.data || [];
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['waste-categories'],
    queryFn: async () => {
      const res = await categoryApi.getCategories();
      return res.data || [];
    },
  });

  const { data: myListings = [] } = useQuery({
    queryKey: ['my-waste-listings'],
    queryFn: async () => {
      const res = await wasteApi.getMyListings();
      return res.data || [];
    },
  });

  const myPendingListings = myListings.filter((l) => l.status === 'pending');

  const requestPickupMutation = useMutation({
    mutationFn: () =>
      pickupApi.createPickupRequest({
        waste_listing_id: selectedListingId!,
        factory_id: selectedFactory!.id,
      }),
    onSuccess: () => {
      toast.success('Pickup request submitted successfully!');
      setSelectedFactory(null);
      setSelectedListingId(null);
      queryClient.invalidateQueries({ queryKey: ['my-pickups'] });
    },
    onError: () => {
      toast.error('Failed to submit pickup request.');
    },
  });

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
            <Factory01Icon className="text-emerald-500" size={28} />
            Verified Recycling Plants & Processing Hubs
          </h1>
          <p className="text-xs text-zinc-500">Discover licensed factories, operational capacities & direct pickup dispatch</p>
        </div>

        <div className="w-full md:w-64">
          <Select
            label="Filter by Waste Material"
            options={[
              { value: 'all', label: 'All Recyclable Categories' },
              ...categories.map((c: WasteCategory) => ({ value: c.id, label: c.name })),
            ]}
            value={selectedCategory}
            onChange={(e: any) => setSelectedCategory(e.target.value)}
          />
        </div>
      </div>



      {/* Factories Grid */}
      {isLoadingFactories ? (
        <div className="grid md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {factories.map((factory) => (
            <Card key={factory.id} className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                    {factory.name}
                    {factory.is_verified && (
                      <CheckmarkCircle02Icon size={16} className="text-emerald-500" />
                    )}
                  </h3>
                  <div className="flex items-center space-x-1 text-xs font-bold text-amber-500">
                    <StarIcon size={14} className="fill-amber-500" />
                    <span>{factory.rating ? factory.rating.toFixed(1) : '4.8'}</span>
                  </div>
                </div>

                <p className="text-xs text-zinc-500 flex items-center gap-1">
                  <Location01Icon size={14} />
                  <span>{factory.address}</span>
                </p>

                {/* Accepted Categories Badges */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {(factory.accepted_categories || []).map((cat) => (
                    <Badge key={cat.id} variant="zinc" size="sm">
                      {cat.name}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Capacity</span>
                  <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{factory.capacity_kg_per_day} kg/day</p>
                </div>

                <Button
                  size="sm"
                  onClick={() => setSelectedFactory(factory)}
                  leftIcon={<TruckIcon size={16} />}
                >
                  Request Pickup
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Request Pickup */}
      {selectedFactory && (
        <Modal
          isOpen={!!selectedFactory}
          onClose={() => setSelectedFactory(null)}
          title={`Request Pickup from ${selectedFactory.name}`}
        >
          <div className="space-y-4">
            <p className="text-xs text-zinc-500">
              Select one of your pending waste listings to request a pickup from this factory.
            </p>

            <Select
              label="Select Recyclable Waste Listing"
              options={[
                { value: '', label: '-- Select Pending Listing --' },
                ...myPendingListings.map((l) => ({ value: l.id, label: `${l.title} (${l.quantity_kg} kg)` })),
              ]}
              value={selectedListingId || ''}
              onChange={(e: any) => setSelectedListingId(Number(e.target.value))}
            />

            <div className="pt-2 flex justify-end space-x-3">
              <Button variant="ghost" onClick={() => setSelectedFactory(null)}>
                Cancel
              </Button>
              <Button
                disabled={!selectedListingId}
                isLoading={requestPickupMutation.isPending}
                onClick={() => requestPickupMutation.mutate()}
              >
                Confirm Pickup Request
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default FactoryDiscoveryPage;
