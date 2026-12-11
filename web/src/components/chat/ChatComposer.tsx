import React, { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { SentIcon, AttachmentIcon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { QuickReplySuggestions } from './QuickReplySuggestions';
import { toast } from 'react-hot-toast';

interface ChatComposerProps {
  onSendMessage: (msg: string) => void;
  isSending?: boolean;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  onSendMessage,
  isSending = false,
}) => {
  const [text, setText] = useState('');

  const handleSend = () => {
    if (!text.trim() || isSending) return;
    onSendMessage(text.trim());
    setText('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleAttachment = () => {
    toast.success('Select photo or manifest document to attach...');
  };

  return (
    <div className="w-full space-y-2 font-mono text-xs">
      <QuickReplySuggestions onSelectSuggestion={(suggestion) => setText(suggestion)} />

      <div className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md flex items-end space-x-2">
        <Button
          onClick={handleAttachment}
          variant="ghost"
          size="sm"
          className="h-9 w-9 p-0 text-zinc-400 hover:text-zinc-900 dark:hover:text-white shrink-0 cursor-pointer"
        >
          <AttachmentIcon size={18} />
        </Button>

        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message to driver or factory... (Press Enter to send)"
          className="min-h-[44px] max-h-32 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent resize-none font-sans text-xs"
        />

        <Button
          onClick={handleSend}
          disabled={!text.trim() || isSending}
          size="sm"
          className="h-9 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold shrink-0 cursor-pointer"
        >
          <SentIcon size={16} className="mr-1" />
          <span>Send</span>
        </Button>
      </div>
    </div>
  );
};
