import React from 'react';
import { Tick02Icon } from 'hugeicons-react';

interface MessageBubbleProps {
  message: any;
  isUser: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isUser }) => {
  const content = typeof message === 'string' ? message : message.message || message.text || '';
  const timestamp = message.created_at || 'Just now';

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[85%] font-sans text-xs`}>
      <div
        className={`p-3 rounded-2xl space-y-1 font-sans ${
          isUser
            ? 'bg-emerald-600 text-white rounded-br-none shadow-xs'
            : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-bl-none shadow-xs'
        }`}
      >
        <p className="whitespace-pre-wrap leading-relaxed text-xs">{content}</p>
      </div>

      <div className="flex items-center space-x-1 mt-1 text-[9px] font-mono text-zinc-400">
        <span>{timestamp}</span>
        {isUser && <Tick02Icon size={12} className="text-emerald-500 inline" />}
      </div>
    </div>
  );
};
