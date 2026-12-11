import React from 'react';
import { Badge } from '../ui/badge';

interface PriorityBadgeProps {
  priority?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority = 'MEDIUM' }) => {
  const p = priority.toUpperCase();

  if (p === 'HIGH' || p === 'CRITICAL') {
    return (
      <Badge variant="outline" className="text-[9px] border-red-500/40 text-red-500 bg-red-500/10 px-1.5 py-0 font-mono">
        CRITICAL
      </Badge>
    );
  }

  if (p === 'MEDIUM') {
    return (
      <Badge variant="outline" className="text-[9px] border-amber-500/40 text-amber-500 bg-amber-500/10 px-1.5 py-0 font-mono">
        MEDIUM
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="text-[9px] border-zinc-500/40 text-zinc-400 bg-zinc-500/10 px-1.5 py-0 font-mono">
      INFO
    </Badge>
  );
};
