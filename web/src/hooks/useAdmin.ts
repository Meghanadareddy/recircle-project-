import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api';

export const useAdminDashboard = () => {
  return useQuery({
    queryKey: ['adminDashboard'],
    queryFn: async () => {
      const res = await adminApi.getDashboard();
      return res.data;
    },
  });
};

export const useAdminUsers = () => {
  return useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const res = await adminApi.getUsers();
      return res.data || [];
    },
  });
};

export const useVerifyFactoryMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_verified }: { id: number; is_verified: boolean }) => {
      const res = await adminApi.verifyFactory(id, is_verified);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminDashboard'] });
      queryClient.invalidateQueries({ queryKey: ['factories'] });
    },
  });
};

export const useSuspendUserMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
      const res = await adminApi.suspendUser(id, reason);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['adminDashboard'] });
    },
  });
};

export const useAdminAuditLogs = (params?: any) => {
  return useQuery({
    queryKey: ['adminAuditLogs', params],
    queryFn: async () => {
      try {
        const res = await adminApi.getAuditLogs(params);
        return res.data || [];
      } catch {
        return [];
      }
    },
  });
};
