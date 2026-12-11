import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { wasteApi, categoryApi, pickupApi } from '../api';

export const useWasteListings = (params?: any) => {
  return useQuery({
    queryKey: ['wasteListings', params],
    queryFn: async () => {
      const res = await wasteApi.getListings(params);
      return res.data || [];
    },
  });
};

export const useAvailableWaste = (params?: any) => {
  return useQuery({
    queryKey: ['availableWaste', params],
    queryFn: async () => {
      const res = await wasteApi.getAvailable(params);
      return res.data || [];
    },
  });
};

export const useMyWasteListings = (params?: any) => {
  return useQuery({
    queryKey: ['myWasteListings', params],
    queryFn: async () => {
      const res = await wasteApi.getMyListings(params);
      return res.data || [];
    },
  });
};

export const useInfiniteMyWasteListings = (filters?: any) => {
  return useInfiniteQuery({
    queryKey: ['myWasteListingsInfinite', filters],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await wasteApi.getMyListings({ ...filters, page: pageParam, limit: 20 });
      return {
        items: res.data || [],
        nextPage: res.data && res.data.length === 20 ? (pageParam as number) + 1 : undefined,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 1,
    refetchInterval: 60000,
  });
};

export const useWasteListingDetails = (id: number | string) => {
  return useQuery({
    queryKey: ['wasteListingDetails', id],
    queryFn: async () => {
      const res = await wasteApi.getListingById(Number(id));
      return res.data;
    },
    enabled: !!id,
    refetchInterval: 15000,
  });
};

export const useWasteListingPickups = (listingId: number | string) => {
  return useQuery({
    queryKey: ['wasteListingPickups', listingId],
    queryFn: async () => {
      const res = await pickupApi.getListingPickups(listingId);
      return res.data || [];
    },
    enabled: !!listingId,
    refetchInterval: 15000,
  });
};

export const useAcceptPickupOffer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (pickupId: number | string) => {
      const res = await pickupApi.acceptPickup(pickupId);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wasteListingDetails'] });
      queryClient.invalidateQueries({ queryKey: ['wasteListingPickups'] });
      queryClient.invalidateQueries({ queryKey: ['myWasteListings'] });
    },
  });
};

export const useRejectPickupOffer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ pickupId, reason }: { pickupId: number | string; reason?: string }) => {
      const res = await pickupApi.rejectPickup(pickupId, reason);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wasteListingDetails'] });
      queryClient.invalidateQueries({ queryKey: ['wasteListingPickups'] });
    },
  });
};

export const useCancelWasteListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number | string) => {
      const res = await wasteApi.cancelListing(Number(id));
      return res.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['wasteListingDetails', id] });
      queryClient.invalidateQueries({ queryKey: ['myWasteListings'] });
    },
  });
};

export const useWasteListing = (id: number) => {
  return useQuery({
    queryKey: ['wasteListing', id],
    queryFn: async () => {
      const res = await wasteApi.getListingById(id);
      return res.data;
    },
    enabled: !!id,
  });
};

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await categoryApi.getCategories();
      const raw = res.data || [];
      return raw.map((cat: any) => ({
        ...cat,
        reward_rate_per_kg: Number(cat.reward_rate_per_kg ?? cat.reward_rate ?? 100),
      }));
    },
  });
};

export const useCreateWasteListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const res = await wasteApi.createListing(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wasteListings'] });
      queryClient.invalidateQueries({ queryKey: ['myWasteListings'] });
    },
  });
};

export const useUploadWasteImages = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, files }: { id: number; files: File[] }) => {
      const res = await wasteApi.uploadImages(id, files);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wasteListings'] });
      queryClient.invalidateQueries({ queryKey: ['myWasteListings'] });
    },
  });
};
