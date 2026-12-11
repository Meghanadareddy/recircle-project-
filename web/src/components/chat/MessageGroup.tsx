import React from 'react';
import { MessageBubble } from './MessageBubble';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { UserIcon } from 'hugeicons-react';

interface MessageGroupProps {
  messages: any[];
  senderId: number | string;
  currentUserId?: number | string;
}

export const MessageGroup: React.FC<MessageGroupProps> = ({
  messages,
  senderId,
  currentUserId = 1,
}) => {
  const isUser = String(senderId) === String(currentUserId);

  return (
    <div className={`flex items-end space-x-2 my-2 font-sans ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <Avatar className="w-7 h-7 border border-zinc-200 dark:border-zinc-800 shrink-0">
          <AvatarFallback className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
            <UserIcon size={14} />
          </AvatarFallback>
        </Avatar>
      )}

      <div className="space-y-1">
        {messages.map((msg, idx) => (
          <MessageBubble key={msg.id || idx} message={msg} isUser={isUser} />
        ))}
      </div>

      {isUser && (
        <Avatar className="w-7 h-7 border border-emerald-500/30 shrink-0">
          <AvatarFallback className="bg-emerald-500/10 text-emerald-500">
            <UserIcon size={14} />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};
