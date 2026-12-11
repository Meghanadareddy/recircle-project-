import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { factoryApi } from '../api';

export const useFactories = (params?: any) => {
  return useQuery({
    queryKey: ['factories', params],
    queryFn: async () => {
      const res = await factoryApi.getFactories(params);
      return res.data || [];
    },
  });
};

export const useSearchFactories = (params?: any) => {
  return useQuery({
    queryKey: ['searchFactories', params],
    queryFn: async () => {
      const res = await factoryApi.getFactories(params);
      return {
        items: res.data || [],
        total: (res as any).total || (res.data || []).length,
      };
    },
  });
};

export const useFactory = (id: number | string) => {
  const numericId = Number(id);
  return useQuery({
    queryKey: ['factory', numericId],
    queryFn: async () => {
      const res = await factoryApi.getFactoryById(numericId);
      return res.data;
    },
    enabled: !!numericId && !isNaN(numericId),
  });
};

export const useUpdateFactoryStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_operational }: { id: number; is_operational: boolean }) => {
      const res = await factoryApi.updateStatus(id, is_operational);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['factories'] });
      queryClient.invalidateQueries({ queryKey: ['factory'] });
    },
  });
};

export const useSubmitFactoryReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      factoryId,
      pickup_request_id,
      rating,
      comment,
    }: {
      factoryId: number;
      pickup_request_id?: number;
      rating: number;
      comment?: string;
    }) => {
      const res = await factoryApi.submitReview(factoryId, { pickup_request_id, rating, comment });
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['factories'] });
      queryClient.invalidateQueries({ queryKey: ['factory', variables.factoryId] });
      queryClient.invalidateQueries({ queryKey: ['factoryReviews', variables.factoryId] });
    },
  });
};

export const useFactoryReviews = (id: number | string, params?: any) => {
  const numericId = Number(id);
  return useQuery({
    queryKey: ['factoryReviews', numericId, params],
    queryFn: async () => {
      const res = await factoryApi.getFactoryReviews(numericId, params);
      return {
        items: res.data || [],
        total: (res as any).total || (res.data || []).length,
      };
    },
    enabled: !!numericId && !isNaN(numericId),
  });
};

export const useFactoryCertifications = (id: number | string) => {
  const numericId = Number(id);
  return useQuery({
    queryKey: ['factoryCertifications', numericId],
    queryFn: async () => {
      const res = await factoryApi.getCertifications(numericId);
      return res.data || [];
    },
    enabled: !!numericId && !isNaN(numericId),
  });
};

export const useFactoryAnalytics = (id?: number | string) => {
  return useQuery({
    queryKey: ['factoryAnalytics', id || 'me'],
    queryFn: async () => {
      const res = await factoryApi.getFactoryAnalytics(id);
      return res.data;
    },
  });
};

export const useMyFactory = () => {
  return useQuery({
    queryKey: ['myFactory'],
    queryFn: async () => {
      const res = await factoryApi.getMyFactory();
      return res.data;
    },
  });
};

export const useMyDrivers = () => {
  return useQuery({
    queryKey: ['myDrivers'],
    queryFn: async () => {
      const res = await factoryApi.getMyDrivers();
      return res.data || [];
    },
  });
};

export const useAddDriver = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; phone: string; vehicle_number: string; vehicle_type?: string }) => {
      const res = await factoryApi.addDriver(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myDrivers'] });
    },
  });
};

