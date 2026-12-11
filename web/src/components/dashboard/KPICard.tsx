import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp01Icon, ArrowDown01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  isPositive?: boolean;
  icon: React.ReactNode;
  sparklineColor?: string;
  accentGradient?: string;
  actionButton?: React.ReactNode;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  change,
  isPositive = true,
  icon,
  accentGradient = 'from-emerald-500/20 to-teal-500/5',
  actionButton,
}) => {
  return (
    <Card className="relative overflow-hidden p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs hover:shadow-md transition-all duration-300 group">
      {/* Background Accent Glow */}
      <div className={`absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br ${accentGradient} rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500 pointer-events-none`} />

      <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
        {/* Header: Title & Icon */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 tracking-wide uppercase font-mono">
            {title}
          </span>
          <div className="p-2 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 group-hover:bg-emerald-500/10 group-hover:text-emerald-500 transition-colors">
            {icon}
          </div>
        </div>

        {/* Value & Change Trend */}
        <div className="space-y-1">
          <div className="flex items-baseline justify-between gap-2 overflow-hidden">
            <motion.h3
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="text-xl sm:text-2xl xl:text-3xl font-black text-zinc-900 dark:text-white tracking-tight font-mono truncate"
            >
              {value}
            </motion.h3>

            {change && (
              <span
                className={`inline-flex items-center text-xs font-bold font-mono px-2 py-0.5 rounded-sm shrink-0 ${
                  isPositive
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                }`}
              >
                {isPositive ? <ArrowUp01Icon size={12} className="mr-0.5" /> : <ArrowDown01Icon size={12} className="mr-0.5" />}
                {change}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            {subtitle && (
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                {subtitle}
              </p>
            )}

            {actionButton && <div>{actionButton}</div>}
          </div>
        </div>
      </div>
    </Card>
  );
};
