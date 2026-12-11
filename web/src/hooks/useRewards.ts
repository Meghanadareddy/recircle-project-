import { useQuery, useMutation, useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { rewardApi } from '../api';

export const useInfiniteRewardTransactions = (params?: any) => {
  return useInfiniteQuery({
    queryKey: ['infiniteRewardTransactions', params],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await rewardApi.getTransactionsPaginated({ ...params, page: pageParam });
      const items = res.data || [];
      return {
        items,
        page: pageParam,
        nextPage: items.length >= 10 ? pageParam + 1 : undefined,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });
};

export const useRewardsDashboard = () => {
  return useQuery({
    queryKey: ['rewardsDashboard'],
    queryFn: async () => {
      const res = await rewardApi.getDashboard();
      return res.data;
    },
  });
};

export const useWallet = () => {
  return useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const res = await rewardApi.getWallet();
      const data = (res.data || {}) as any;
      const balance = parseFloat(String(data.wallet_balance ?? data.balance ?? 0));
      const points = parseInt(String(data.reward_points ?? data.points ?? 0));
      return {
        ...data,
        balance,
        points,
        wallet_balance: balance,
        reward_points: points,
      };
    },
  });
};

export const useRewardAnalytics = () => {
  return useQuery({
    queryKey: ['rewardAnalytics'],
    queryFn: async () => {
      try {
        const res = await rewardApi.getAnalytics();
        return res.data || {};
      } catch {
        return {};
      }
    },
    retry: false,
  });
};

export const useRewardTransactions = () => {
  return useQuery({
    queryKey: ['rewardTransactions'],
    queryFn: async () => {
      const res = await rewardApi.getTransactions();
      return res.data || [];
    },
  });
};

export const useRedeemPoints = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { points: number; method?: string }) => {
      const res = await rewardApi.redeemPoints(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['rewardTransactions'] });
      queryClient.invalidateQueries({ queryKey: ['rewardAnalytics'] });
    },
  });
};

export const useApproveRewardMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { pickup_request_id: number | string; approved?: boolean; remarks?: string; verified_weight?: number }) => {
      const res = await rewardApi.approveReward(payload);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['pickup', variables.pickup_request_id] });
      queryClient.invalidateQueries({ queryKey: ['processing', variables.pickup_request_id] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['rewardsDashboard'] });
    },
  });
};
