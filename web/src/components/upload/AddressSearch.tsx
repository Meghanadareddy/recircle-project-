import React, { useState, useEffect, useRef } from 'react';
import { Search01Icon, Location04Icon, Loading03Icon } from 'hugeicons-react';
import { searchOsmLocations, type OsmSearchResult } from '../../lib/osm';

export type SearchResult = OsmSearchResult;

interface AddressSearchProps {
  onSelectResult: (result: SearchResult) => void;
  placeholder?: string;
}

export const AddressSearch: React.FC<AddressSearchProps> = ({
  onSelectResult,
  placeholder = 'Search pickup address, street, city or postal code...',
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced search trigger via OpenStreetMap Nominatim API + Photon API fallback
  useEffect(() => {
    if (!query.trim() || query.length < 3) {
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const parsed = await searchOsmLocations(query, 5);
        setResults(parsed);
        setIsOpen(parsed.length > 0);
      } catch (err) {
        console.warn('Address search request notice:', err);
      } finally {
        setIsLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside listener to close autocomplete dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item: SearchResult) => {
    setQuery(item.display_name);
    setIsOpen(false);
    onSelectResult(item);
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    if (!nextQuery.trim() || nextQuery.length < 3) {
      setResults([]);
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search01Icon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 shadow-xs transition-all"
        />

        {isLoading && (
          <Loading03Icon size={18} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-500 animate-spin" />
        )}
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm shadow-xl z-50 overflow-hidden max-h-60 overflow-y-auto">
          {results.map((item, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full text-left px-4 py-3 border-b last:border-b-0 border-zinc-100 dark:border-zinc-800/80 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/40 transition-colors flex items-start gap-2.5 cursor-pointer"
            >
              <Location04Icon size={16} className="text-emerald-500 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                  {item.display_name}
                </p>
                <p className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 mt-0.5">
                  {item.lat.toFixed(5)}° N, {item.lng.toFixed(5)}° E
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
