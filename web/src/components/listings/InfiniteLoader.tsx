import React, { useEffect, useRef } from 'react';
import { Loading03Icon } from 'hugeicons-react';

interface InfiniteLoaderProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onFetchNextPage: () => void;
}

export const InfiniteLoader: React.FC<InfiniteLoaderProps> = ({
  hasNextPage,
  isFetchingNextPage,
  onFetchNextPage,
}) => {
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onFetchNextPage();
        }
      },
      { threshold: 0.5 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, onFetchNextPage]);

  if (!hasNextPage) return null;

  return (
    <div ref={loadMoreRef} className="py-8 text-center flex items-center justify-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
      {isFetchingNextPage ? (
        <>
          <Loading03Icon size={16} className="animate-spin text-emerald-500" />
          <span>Loading more waste listings...</span>
        </>
      ) : (
        <span>Scroll for more listings</span>
      )}
    </div>
  );
};
