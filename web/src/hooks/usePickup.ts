import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { pickupApi } from '../api';

export const invalidateAllPickupQueries = (queryClient: any, pickupId?: number | string) => {
  queryClient.invalidateQueries({ queryKey: ['pickups'] });
  queryClient.invalidateQueries({ queryKey: ['pickup-list'] });
  queryClient.invalidateQueries({ queryKey: ['pickupsInfinite'] });
  queryClient.invalidateQueries({ queryKey: ['pickup-detail'] });
  queryClient.invalidateQueries({ queryKey: ['tracking'] });
  queryClient.invalidateQueries({ queryKey: ['pickupTracking'] });
  queryClient.invalidateQueries({ queryKey: ['processing'] });
  queryClient.invalidateQueries({ queryKey: ['rewards-dashboard'] });
  queryClient.invalidateQueries({ queryKey: ['rewards'] });
  queryClient.invalidateQueries({ queryKey: ['wallet'] });
  queryClient.invalidateQueries({ queryKey: ['transactions'] });
  queryClient.invalidateQueries({ queryKey: ['notifications'] });

  queryClient.refetchQueries({ queryKey: ['pickups'] });
  queryClient.refetchQueries({ queryKey: ['pickupsInfinite'] });

  if (pickupId) {
    queryClient.invalidateQueries({ queryKey: ['pickup', Number(pickupId)] });
    queryClient.invalidateQueries({ queryKey: ['pickup', String(pickupId)] });
    queryClient.invalidateQueries({ queryKey: ['pickupTracking', Number(pickupId)] });
    queryClient.invalidateQueries({ queryKey: ['pickupTracking', String(pickupId)] });
    queryClient.invalidateQueries({ queryKey: ['processing', String(pickupId)] });
    queryClient.invalidateQueries({ queryKey: ['processing', Number(pickupId)] });
    queryClient.refetchQueries({ queryKey: ['pickup', Number(pickupId)] });
  }
};

const unwrapData = (res: any) => {
  if (!res) return null;
  if (Array.isArray(res)) return res;
  if (res.data !== undefined) {
    if (res.data && res.data.data !== undefined) {
      return res.data.data;
    }
    return res.data;
  }
  return res;
};

export const usePickups = (params?: any) => {
  return useQuery({
    queryKey: ['pickups', params],
    queryFn: async () => {
      const res = await pickupApi.getPickups(params);
      const data = unwrapData(res);
      return Array.isArray(data) ? data : (data?.items || []);
    },
    refetchInterval: 3000,
    staleTime: 0,
  });
};

export const useInfinitePickups = (params?: any) => {
  return useInfiniteQuery({
    queryKey: ['pickupsInfinite', params],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await pickupApi.getPickupsPaginated({ ...params, page: pageParam, limit: 10 });
      const rawData = unwrapData(res);
      const items = Array.isArray(rawData) ? rawData : (rawData?.items || []);
      return {
        items,
        nextPage: items.length >= 10 ? pageParam + 1 : undefined,
        total: (res as any).total || items.length,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 1,
    refetchInterval: 3000,
    staleTime: 0,
  });
};

export const usePickup = (id: number | string) => {
  const numericId = Number(id) || 0;
  return useQuery({
    queryKey: ['pickup', numericId],
    queryFn: async () => {
      const res = await pickupApi.getPickupById(numericId);
      return unwrapData(res);
    },
    enabled: numericId > 0,
    refetchInterval: 3000,
    staleTime: 0,
  });
};

export const useCreatePickup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const res = await pickupApi.createPickupRequest(payload);
      return res.data;
    },
    onSuccess: () => {
      invalidateAllPickupQueries(queryClient);
    },
  });
};

export const useUpdatePickupStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number | string; status: string }) => {
      const res = await pickupApi.updateStatus(Number(id), status);
      return res.data;
    },
    onSuccess: (_, variables) => {
      invalidateAllPickupQueries(queryClient, variables.id);
    },
  });
};

export const useAddProcessingStage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, stage }: { id: number | string; stage: string }) => {
      const res = await pickupApi.addProcessingStage(Number(id), stage);
      return res.data;
    },
    onSuccess: (_, variables) => {
      invalidateAllPickupQueries(queryClient, variables.id);
    },
  });
};

export const useAcceptPickupOffer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number | string; payload?: any }) => {
      const res = await pickupApi.acceptPickupWithDetails(id, payload);
      return res.data;
    },
    onSuccess: (_, variables) => {
      invalidateAllPickupQueries(queryClient, variables.id);
    },
  });
};

export const useRejectPickupOffer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: number | string; reason: string }) => {
      const res = await pickupApi.rejectPickupWithReason(id, reason);
      return res.data;
    },
    onSuccess: (_, variables) => {
      invalidateAllPickupQueries(queryClient, variables.id);
    },
  });
};

export const useMarkCollected = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number | string) => {
      const res = await pickupApi.markCollected(id);
      return res.data;
    },
    onSuccess: (_, id) => {
      invalidateAllPickupQueries(queryClient, id);
    },
  });
};

export const useCompletePickup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, actual_weight_kg }: { id: number | string; actual_weight_kg: number }) => {
      const res = await pickupApi.completePickup(id, actual_weight_kg);
      return res.data;
    },
    onSuccess: (_, variables) => {
      invalidateAllPickupQueries(queryClient, variables.id);
    },
  });
};

export const useProcessingHistory = (id: number | string) => {
  return useQuery({
    queryKey: ['processing', String(id)],
    queryFn: async () => {
      const res = await pickupApi.getProcessingHistory(id);
      return res.data;
    },
    enabled: !!id,
  });
};

export const useAddProcessingStageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { pickup_request_id: number | string; stage: string; notes?: string; processed_weight?: number }) => {
      const res = await pickupApi.addProcessingStageFull(payload);
      return res.data;
    },
    onSuccess: (_, variables) => {
      invalidateAllPickupQueries(queryClient, variables.pickup_request_id);
    },
  });
};
