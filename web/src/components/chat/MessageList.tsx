import React, { useRef, useEffect } from 'react';
import { Comment01Icon } from 'hugeicons-react';
import { MessageGroup } from './MessageGroup';
import { SystemMessageCard } from './SystemMessageCard';
import { DateSeparator } from './DateSeparator';
import { TypingIndicator } from './TypingIndicator';

interface MessageListProps {
  messages: any[];
  currentUserId?: number | string;
  isTyping?: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages = [],
  currentUserId = 1,
  isTyping = false,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 text-center space-y-3 font-sans">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
          <Comment01Icon size={24} />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight uppercase font-mono">
            Start Conversation
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed">
            Send a direct message to the assigned recycling factory driver regarding logistics, timing, or access instructions.
          </p>
        </div>
      </div>
    );
  }

  // Group consecutive messages by sender
  const grouped: { senderId: any; items: any[] }[] = [];
  messages.forEach((msg) => {
    const senderId = msg.sender_id || msg.user_id || 1;
    const last = grouped[grouped.length - 1];
    if (last && String(last.senderId) === String(senderId)) {
      last.items.push(msg);
    } else {
      grouped.push({ senderId, items: [msg] });
    }
  });

  return (
    <div className="space-y-4 max-w-4xl mx-auto py-4 px-2 font-sans">
      <DateSeparator label="Today" />

      <SystemMessageCard title="Pickup Scheduled & Driver Assigned" timestamp="9:30 AM" />

      {grouped.map((group, idx) => (
        <MessageGroup
          key={idx}
          messages={group.items}
          senderId={group.senderId}
          currentUserId={currentUserId}
        />
      ))}

      {isTyping && <TypingIndicator />}

      <div ref={bottomRef} />
    </div>
  );
};
