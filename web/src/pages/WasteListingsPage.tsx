import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Add01Icon,
  CleanIcon,
  Search01Icon,
  Leaf01Icon,
} from 'hugeicons-react';
import { wasteApi, categoryApi } from '../api';
import { useNotification } from '../hooks/useNotification';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input, Textarea, Select } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { ImageUpload } from '../components/ui/ImageUpload';
import type { WasteListing, WasteCategory } from '../types';

const createListingSchema = z.object({
  category_id: z.coerce.number().min(1, 'Please select a waste category'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  quantity_kg: z.coerce.number().min(1, 'Quantity must be at least 1 kg'),
  pickup_address: z.string().min(5, 'Pickup address is required'),
});

type CreateListingFormValues = {
  category_id: number;
  title: string;
  description?: string;
  quantity_kg: number;
  pickup_address: string;
};

export const WasteListingsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [selectedLocation] = useState({ lat: 12.9716, lng: 77.5946 });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.getCategories(),
  });

  const { data: listingsData, isLoading } = useQuery({
    queryKey: ['my-waste-listings'],
    queryFn: () => wasteApi.getMyListings(),
  });

  const categories: WasteCategory[] = categoriesData?.data || [];
  const listings: WasteListing[] = listingsData?.data || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateListingFormValues>({
    resolver: zodResolver(createListingSchema) as any,
  });

  const createMutation = useMutation({
    mutationFn: wasteApi.createListing,
    onSuccess: () => {
      showSuccess('Waste listing created successfully!');
      queryClient.invalidateQueries({ queryKey: ['my-waste-listings'] });
      setIsModalOpen(false);
      reset();
      setUploadedImages([]);
    },
    onError: (err: any) => {
      showError(err.response?.data?.message || 'Failed to create waste listing.');
    },
  });

  const onSubmit = (values: CreateListingFormValues) => {
    createMutation.mutate({
      ...values,
      images: uploadedImages,
      latitude: selectedLocation.lat,
      longitude: selectedLocation.lng,
    });
  };

  const filteredListings = listings.filter((item) => {
    const matchesCategory = !selectedCategory || item.category_id === selectedCategory;
    const matchesSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">My Waste Listings</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Publish recyclable waste items for factory pickup & earn instant rewards
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} leftIcon={<Add01Icon size={18} />}>
          Create New Listing
        </Button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-zinc-900 p-4 rounded-sm border border-zinc-200 dark:border-zinc-800">
        <div className="relative flex-1 w-full">
          <Search01Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search listings by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input input-sm w-full pl-9 rounded-sm bg-zinc-100 dark:bg-zinc-800 border-none text-xs text-zinc-800 dark:text-zinc-200"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedCategory(undefined)}
            className={`px-3 py-1.5 rounded-sm text-xs font-medium transition-all ${
              !selectedCategory
                ? 'bg-emerald-600 text-white'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-sm text-xs font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Listings Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : filteredListings.length === 0 ? (
        <EmptyState
          title="No Waste Listings Found"
          description="Create your first recyclable waste listing to start receiving pickup requests from partner factories."
          icon={<CleanIcon size={32} />}
          actionText="Create Listing"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between">
              <div className="space-y-3">
                {/* Images Preview */}
                {item.images && item.images.length > 0 ? (
                  <div className="h-44 w-full rounded-sm overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <img
                      src={
                        item.images[0].startsWith('http') || item.images[0].startsWith('data:') || item.images[0].startsWith('blob:')
                          ? item.images[0]
                          : `${(import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/api\/v1\/?$/, '')}${
                              item.images[0].startsWith('/') ? '' : '/'
                            }${item.images[0]}`
                      }
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-44 w-full rounded-sm bg-zinc-100 dark:bg-zinc-800/60 flex items-center justify-center text-zinc-400">
                    <CleanIcon size={40} />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <Badge variant="emerald">{item.category?.name || 'Recyclable'}</Badge>
                  <Badge
                    variant={
                      item.status === 'completed'
                        ? 'emerald'
                        : item.status === 'accepted'
                        ? 'sky'
                        : item.status === 'cancelled'
                        ? 'red'
                        : 'amber'
                    }
                  >
                    {item.status}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">{item.title}</h3>
                  {item.description && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">{item.description}</p>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Quantity</span>
                  <p className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">{item.quantity_kg} kg</p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Reward</span>
                  <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center justify-end space-x-1">
                    <Leaf01Icon size={14} />
                    <span>~{item.estimated_points} pts</span>
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Create Waste Listing */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Recyclable Waste Listing" maxWidth="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Waste Category"
            options={[
              { value: '', label: '-- Select Category --' },
              ...categories.map((c) => ({ value: c.id, label: `${c.name} (~${c.reward_points_per_kg} pts/kg)` })),
            ]}
            error={errors.category_id?.message}
            {...register('category_id')}
          />

          <Input label="Listing Title" placeholder="e.g. 50kg Shredded Paper & Cardboard" error={errors.title?.message} {...register('title')} />

          <div className="grid grid-cols-2 gap-4">
            <Input label="Quantity (kg)" type="number" step="0.1" placeholder="50" error={errors.quantity_kg?.message} {...register('quantity_kg')} />
            <Input label="Pickup Location Address" placeholder="123 Industrial Area, Stage 2" error={errors.pickup_address?.message} {...register('pickup_address')} />
          </div>



          <Textarea label="Description / Notes (Optional)" rows={2} placeholder="Stored in dry warehouse. Available weekdays 9 AM - 5 PM." {...register('description')} />

          <div>
            <label className="label text-xs font-semibold text-zinc-700 dark:text-zinc-300 pb-1">
              <span>Waste Photos</span>
            </label>
            <ImageUpload files={uploadedImages} onChange={setUploadedImages} maxFiles={3} />
          </div>

          <div className="pt-2 flex justify-end space-x-3">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Publish Listing
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
