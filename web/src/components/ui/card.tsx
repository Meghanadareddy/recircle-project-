import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  action?: React.ReactNode;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, action, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 text-zinc-950 dark:text-zinc-50 shadow-xs font-mono',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon?: React.ReactNode;
  subtitle?: string;
  description?: string;
  variant?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon,
  subtitle,
  description,
  className,
}) => {
  const subText = subtitle || description;

  return (
    <Card className={cn('p-4 space-y-2', className)}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">{title}</span>
        {icon && <span className="text-emerald-500">{icon}</span>}
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white">{value}</span>
        {change && (
          <span
            className={cn(
              'text-[10px] font-bold px-1.5 py-0.5 rounded-xs',
              isPositive
                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                : 'bg-red-500/10 text-red-500 border border-red-500/20'
            )}
          >
            {change}
          </span>
        )}
      </div>
      {subText && <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-sans">{subText}</p>}
    </Card>
  );
};
