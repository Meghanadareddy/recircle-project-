import React from 'react';
import { SparklesIcon } from 'hugeicons-react';

interface QuickReplySuggestionsProps {
  onSelectSuggestion: (text: string) => void;
}

export const QuickReplySuggestions: React.FC<QuickReplySuggestionsProps> = ({
  onSelectSuggestion,
}) => {
  const suggestions = [
    "I'm ready at the pickup location.",
    "Please call 5 mins before arriving.",
    "The security gate is open.",
    "Thank you so much!",
  ];

  return (
    <div className="flex items-center space-x-2 overflow-x-auto py-2 px-1 font-mono text-[11px] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex items-center text-emerald-500 font-bold shrink-0">
        <SparklesIcon size={12} className="mr-1" /> AI QUICK REPLIES:
      </div>
      {suggestions.map((text, idx) => (
        <button
          key={idx}
          onClick={() => onSelectSuggestion(text)}
          className="px-2.5 py-1 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 whitespace-nowrap cursor-pointer transition-colors"
        >
          {text}
        </button>
      ))}
    </div>
  );
};
