import React from 'react';
import { AlertCircleIcon, RefreshIcon } from 'hugeicons-react';

interface ListingsErrorProps {
  onRetry: () => void;
  message?: string;
}

export const ListingsError: React.FC<ListingsErrorProps> = ({ onRetry, message }) => {
  return (
    <div className="p-8 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 rounded-2xl text-center space-y-3 max-w-lg mx-auto my-8">
      <AlertCircleIcon size={36} className="text-red-500 mx-auto" />
      <h3 className="text-base font-bold text-red-900 dark:text-red-200">
        Unable to Load Waste Listings
      </h3>
      <p className="text-xs text-red-600 dark:text-red-300 max-w-md mx-auto">
        {message || 'Failed to fetch waste listings from backend registry. Please check your connection and retry.'}
      </p>
      <button
        onClick={onRetry}
        className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
      >
        <RefreshIcon size={16} /> Retry Request
      </button>
    </div>
  );
};
