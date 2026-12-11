import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FactoryIcon, ShieldKeyIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface FactorySummaryCardProps {
  factory: any;
}

export const FactorySummaryCard: React.FC<FactorySummaryCardProps> = ({ factory }) => {
  const navigate = useNavigate();

  if (!factory) return null;

  const toSafeStr = (val: any, fallback: string): string => {
    if (val == null) return fallback;
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (typeof val === 'object') {
      const extracted = val.name || val.city || val.address || fallback;
      return typeof extracted === 'string' ? extracted : fallback;
    }
    return fallback;
  };

  const factoryName = String(toSafeStr(factory.name, 'EcoRecycle Processing Hub'));
  const factoryCity = String(toSafeStr(factory.city, 'Tellapur'));
  const factoryState = String(toSafeStr(factory.state, 'Telangana'));

  return (
    <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
        <div className="flex items-center space-x-2">
          <FactoryIcon size={16} className="text-emerald-500" />
          <h3 className="font-bold text-zinc-900 dark:text-white">Destination Facility</h3>
        </div>
        {factory.is_verified && (
          <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500">
            <ShieldKeyIcon size={10} className="mr-0.5" /> VERIFIED
          </Badge>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <p className="font-bold text-zinc-900 dark:text-white">{factoryName}</p>
          <p className="text-[10px] text-zinc-500">{factoryCity}, {factoryState}</p>
        </div>
        <Button
          onClick={() => navigate(`/factories/${factory.id || 1}`)}
          variant="outline"
          size="sm"
          className="h-7 text-[10px] border-zinc-200 dark:border-zinc-800"
        >
          View Hub
        </Button>
      </div>
    </Card>
  );
};
