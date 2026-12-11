import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  useChatMessages,
  useSendMessage,
  useChatWebSocket,
} from '../../hooks/useChat';
import { usePickups } from '../../hooks/usePickup';
import { ChatHeader } from '../../components/chat/ChatHeader';
import { MessageList } from '../../components/chat/MessageList';
import { ChatComposer } from '../../components/chat/ChatComposer';
import { ConnectionBanner } from '../../components/chat/ConnectionBanner';
import { ConversationInfoSheet } from '../../components/chat/ConversationInfoSheet';
import { ChatSkeleton } from '../../components/chat/ChatSkeleton';
import { ChatErrorState } from '../../components/chat/ChatErrorState';
import { ChatEmptyState } from '../../components/chat/ChatEmptyState';
import { toast } from 'react-hot-toast';

export const Chat: React.FC = () => {
  const { pickupId } = useParams<{ pickupId?: string }>();
  const { data: userPickups = [], isLoading: isPickupsLoading } = usePickups();

  // Find active chat pickup (or matching pickupId if provided)
  const activePickup = pickupId
    ? userPickups.find((p: any) => String(p.id) === String(pickupId))
    : userPickups.find((p: any) =>
        ['scheduled', 'in_transit', 'accepted', 'requested', 'completed'].includes(p.status?.toLowerCase())
      );

  const numericId = activePickup ? activePickup.id : pickupId ? parseInt(pickupId, 10) : 0;

  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const { data: messages = [], isLoading: isMessagesLoading, isError, refetch } = useChatMessages(numericId);
  const { isConnected } = useChatWebSocket(numericId);
  const sendMessageMutation = useSendMessage();

  const handleSendMessage = (messageText: string) => {
    if (!numericId) return;
    sendMessageMutation.mutate(
      { pickupId: numericId, message: messageText },
      {
        onSuccess: () => {
          toast.success('Message sent to pickup channel');
        },
        onError: () => {
          toast.error('Failed to send message');
        },
      }
    );
  };

  if (isPickupsLoading || (numericId > 0 && isMessagesLoading)) {
    return <ChatSkeleton />;
  }

  // If no pickup ID and no active chat pickup found in database, render ONLY the standalone Empty State
  if (!numericId || !activePickup) {
    return <ChatEmptyState />;
  }

  if (isError) {
    return (
      <ChatErrorState
        title="Failed to load pickup conversation"
        message="An error occurred while connecting to the chat service."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-[calc(100vh-5rem)] w-full p-2 sm:p-4 md:p-6 font-sans overflow-hidden min-h-0">
      {/* 1. Connection Banner */}
      <ConnectionBanner isConnected={isConnected} />

      {/* 2. Chat Header */}
      <ChatHeader
        pickupId={numericId}
        pickup={activePickup}
        isConnected={isConnected}
        onToggleInfo={() => setIsInfoOpen(true)}
      />

      {/* 3. Centered ChatGPT-Style Message Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto my-2 px-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <MessageList messages={messages} />
      </div>

      {/* 4. Smart Multiline Composer */}
      <div className="pt-2 shrink-0">
        <ChatComposer
          onSendMessage={handleSendMessage}
          isSending={sendMessageMutation.isPending}
        />
      </div>

      {/* 5. Pickup Info Drawer */}
      <ConversationInfoSheet
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        pickupId={numericId}
        pickup={activePickup}
      />
    </div>
  );
};

export default Chat;
