import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../api';
import { useWebSocket } from './useWebSocket';
import { useCallback } from 'react';

export const useChatMessages = (pickupId: number) => {
  return useQuery({
    queryKey: ['chatMessages', pickupId],
    queryFn: async () => {
      if (!pickupId) return [];
      try {
        const res = await chatApi.getMessages(pickupId);
        return res.data || [];
      } catch (err: any) {
        if (err?.response?.status === 404) {
          return [];
        }
        throw err;
      }
    },
    enabled: !!pickupId,
    refetchInterval: 10000,
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 404) return false;
      return failureCount < 2;
    },
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ pickupId, message }: { pickupId: number; message: string }) => {
      const res = await chatApi.sendMessage(pickupId, message);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages', variables.pickupId] });
    },
  });
};

export const useChatWebSocket = (pickupId: number) => {
  const queryClient = useQueryClient();

  const handleMessage = useCallback((payload: any) => {
    if (payload?.type === 'CHAT_MESSAGE' || payload?.message) {
      queryClient.invalidateQueries({ queryKey: ['chatMessages', pickupId] });
    }
  }, [queryClient, pickupId]);

  return useWebSocket(pickupId ? `/ws/chat/${pickupId}` : '', {
    onMessage: handleMessage,
    autoConnect: !!pickupId,
  });
};
