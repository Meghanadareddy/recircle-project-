import React from "react"
import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-sm bg-zinc-200 dark:bg-zinc-800", className)}
      {...props}
    />
  )
}

export const CardSkeleton: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn("p-6 space-y-4 rounded-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950", className)}>
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number; className?: string }> = ({ rows = 4, className }) => {
  return (
    <div className={cn("space-y-3 w-full", className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full rounded-sm" />
      ))}
    </div>
  );
};

export { Skeleton }
