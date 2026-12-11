import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center rounded-sm px-2 py-0.5 text-[10px] font-bold font-mono transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30',
        emerald: 'border-transparent bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30',
        sky: 'border-transparent bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/30',
        amber: 'border-transparent bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30',
        red: 'border-transparent bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30',
        zinc: 'border-transparent bg-zinc-500/20 text-zinc-600 dark:text-zinc-400 border border-zinc-500/30',
        success: 'border-transparent bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30',
        secondary: 'border-transparent bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100',
        destructive: 'border-transparent bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30',
        outline: 'text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  size?: string;
}

export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
