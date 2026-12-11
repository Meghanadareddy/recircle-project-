import React, { useState } from 'react';
import { useInfiniteRewardTransactions } from '../../hooks/useRewards';
import { TransactionHero } from '../../components/transactions/TransactionHero';
import { TransactionSummary } from '../../components/transactions/TransactionSummary';
import { SearchTransactionBar } from '../../components/transactions/SearchTransactionBar';
import { TransactionFilterBar } from '../../components/transactions/TransactionFilterBar';
import type { TransactionFilterState } from '../../components/transactions/TransactionFilterBar';
import { TransactionAnalytics } from '../../components/transactions/TransactionAnalytics';
import { TransactionCard } from '../../components/transactions/TransactionCard';
import { MonthlyStatementCard } from '../../components/transactions/MonthlyStatementCard';
import { TransactionSkeleton } from '../../components/transactions/TransactionSkeleton';
import { TransactionErrorState } from '../../components/transactions/TransactionErrorState';
import { TransactionEmptyState } from '../../components/transactions/TransactionEmptyState';
import { Button } from '../../components/ui/button';
import { toast } from 'react-hot-toast';

export const TransactionHistory: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<TransactionFilterState>({});
  const [sortBy, setSortBy] = useState('newest');

  const queryParams = {
    search: searchQuery.trim() || undefined,
    type: filters.type,
    status: filters.status,
    sort: sortBy,
  };

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteRewardTransactions(queryParams);

  const transactions = data?.pages.flatMap((page) => page.items) || [];
  const totalCount = transactions.length;

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilters({});
    setSortBy('newest');
    toast.success('Filters reset to default');
  };

  if (isLoading) {
    return <TransactionSkeleton />;
  }

  if (isError) {
    return (
      <TransactionErrorState
        title="Failed to load transaction history"
        message="An error occurred while connecting to the financial ledger server."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Hero Profile Banner */}
      <TransactionHero totalCount={totalCount} transactions={transactions} />

      {/* 2. Executive KPI Summary Cards */}
      <TransactionSummary totalCount={totalCount} transactions={transactions} />

      {/* 3. Search Bar */}
      <SearchTransactionBar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* 4. Filter Toolbar */}
      <TransactionFilterBar
        filters={filters}
        onFilterChange={setFilters}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onReset={handleResetFilters}
        onRefresh={refetch}
        transactions={transactions}
      />

      {/* 5. Financial Analytics Trend */}
      <TransactionAnalytics transactions={transactions} />

      {/* 6. Monthly Statement Quick Access */}
      <MonthlyStatementCard transactions={transactions} />

      {/* 7. Banking-Style Transaction List */}
      {transactions.length === 0 ? (
        <TransactionEmptyState onResetFilters={handleResetFilters} />
      ) : (
        <div className="space-y-3 font-sans">
          {transactions.map((tx) => (
            <TransactionCard key={tx.id} transaction={tx} />
          ))}
        </div>
      )}

      {/* Infinite Scroll Load More Trigger */}
      {hasNextPage && (
        <div className="text-center pt-4">
          <Button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            variant="outline"
            className="font-mono text-xs border-zinc-200 dark:border-zinc-800"
          >
            {isFetchingNextPage ? 'Loading Statement Entries...' : 'Load More Transaction Records'}
          </Button>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
