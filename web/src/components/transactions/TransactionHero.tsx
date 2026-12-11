import React from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet01Icon,
  SparklesIcon,
  ArrowRight01Icon,
  Download01Icon,
  ShieldKeyIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { toast } from 'react-hot-toast';
import { exportTransactionsToPdf } from '../../lib/exportUtils';

interface TransactionHeroProps {
  totalCount: number;
  transactions?: object[];
}

export const TransactionHero: React.FC<TransactionHeroProps> = ({
  totalCount,
  transactions = [],
}) => {
  const handleExportStatement = () => {
    exportTransactionsToPdf(transactions);
    toast.success('Downloaded official monthly PDF financial statement.');
  };

  return (
    <Card className="p-6 bg-gradient-to-r from-zinc-900 via-zinc-950 to-emerald-950 border border-zinc-800 text-white rounded-md shadow-xl space-y-4 font-sans relative overflow-hidden">
      {/* Background Accent Mesh */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <Link to="/wallet" className="hover:text-emerald-400 transition-colors">
          Wallet
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold">Financial Ledger</span>
      </nav>

      {/* Header Body */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10 font-mono">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              FINANCIAL STATEMENT & LEDGER
            </h1>
            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-bold flex items-center gap-1">
              <ShieldKeyIcon size={12} /> AUDITED LEDGER
            </Badge>
          </div>

          <p className="text-xs text-zinc-400 flex items-center flex-wrap gap-3">
            <span className="flex items-center text-emerald-400 font-bold">
              <Wallet01Icon size={14} className="mr-1" />
              {totalCount} Total Ledger Entries
            </span>
            <span>•</span>
            <span className="flex items-center text-purple-400 font-bold">
              <SparklesIcon size={14} className="mr-1" />
              Real-Time Settlement System
            </span>
          </p>
        </div>

        {/* CTAs */}
        <div className="flex items-center space-x-2.5 flex-wrap text-xs">
          <Button
            onClick={handleExportStatement}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black cursor-pointer shadow-md"
          >
            <Download01Icon size={14} className="mr-1.5" /> Export PDF Statement
          </Button>
        </div>
      </div>
    </Card>
  );
};
