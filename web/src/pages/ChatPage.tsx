import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  Chat01Icon,
  SentIcon,
  FactoryIcon,
} from 'hugeicons-react';
import { chatApi } from '../api';
import { useAuthStore } from '../store/authStore';
import { useWebSocket } from '../hooks/useWebSocket';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import type { ChatMessage } from '../types';

export const ChatPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const pickupId = Number(searchParams.get('pickup_id')) || 1;
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messagesData, isLoading } = useQuery({
    queryKey: ['chat-messages', pickupId],
    queryFn: () => chatApi.getMessages(pickupId),
    enabled: !!pickupId,
  });

  const messages = messagesData?.data || [];

  // Real-time WebSocket Chat Hook
  const { isConnected, sendMessage: sendWSMessage } = useWebSocket(`/chat/${pickupId}`, {
    onMessage: (data) => {
      if (data.message) {
        queryClient.invalidateQueries({ queryKey: ['chat-messages', pickupId] });
      }
    },
  });

  const sendMutation = useMutation({
    mutationFn: (payload: { message: string }) => chatApi.sendMessage(pickupId, payload),
    onSuccess: () => {
      setMessageText('');
      queryClient.invalidateQueries({ queryKey: ['chat-messages', pickupId] });
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    if (isConnected) {
      sendWSMessage({ message: messageText });
      setMessageText('');
    } else {
      sendMutation.mutate({ message: messageText });
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Real-Time Chat & Communications</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Low-latency messaging between waste sellers and factory operations for Pickup #{pickupId}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-xs font-medium text-zinc-500">
            {isConnected ? 'WebSocket Connected' : 'HTTP REST Fallback'}
          </span>
        </div>
      </div>

      {/* Main Chat Box Container */}
      <Card className="p-0 overflow-hidden flex flex-col h-[520px]">
        {/* Chat Banner Header */}
        <div className="p-4 bg-zinc-100 dark:bg-zinc-800/80 border-b border-zinc-200 dark:border-zinc-800 flex items-center space-x-3">
          <div className="p-2 rounded-sm bg-emerald-600 text-white">
            <FactoryIcon size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Pickup #{pickupId} Channel</h3>
            <p className="text-[11px] text-zinc-500">Direct factory logistics coordination thread</p>
          </div>
        </div>

        {/* Message History Window */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-zinc-50/50 dark:bg-zinc-950/40">
          {isLoading ? (
            <p className="text-xs text-center text-zinc-400 py-12">Loading conversation history...</p>
          ) : messages.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <div className="p-3 rounded-full bg-zinc-200 dark:bg-zinc-800 w-fit mx-auto text-zinc-400">
                <Chat01Icon size={24} />
              </div>
              <p className="text-xs font-medium text-zinc-500">No messages sent yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg: ChatMessage) => {
              const isMine = msg.sender_id === user?.id;

              return (
                <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-xs sm:max-w-md rounded-sm p-3.5 space-y-1 ${
                      isMine
                        ? 'bg-emerald-600 text-white rounded-br-none'
                        : 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700/80 rounded-bl-none shadow-xs'
                    }`}
                  >
                    <p className="text-xs leading-relaxed">{msg.message}</p>
                    <span className={`text-[10px] block text-right ${isMine ? 'text-emerald-100' : 'text-zinc-400'}`}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Footer */}
        <form onSubmit={handleSend} className="p-4 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex items-center space-x-3">
          <input
            type="text"
            placeholder="Type your message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className="input input-sm flex-1 rounded-sm bg-zinc-100 dark:bg-zinc-800 border-none text-xs text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-emerald-500"
          />
          <Button type="submit" size="sm" isLoading={sendMutation.isPending} rightIcon={<SentIcon size={16} />}>
            Send
          </Button>
        </form>
      </Card>
    </div>
  );
};
