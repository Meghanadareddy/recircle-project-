import React from 'react';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { ShieldKeyIcon, FactoryIcon, CheckmarkCircle02Icon } from 'hugeicons-react';

interface FactoriesTableProps {
  factories: any[];
  onVerifyClick: (factory: any) => void;
}

export const FactoriesTable: React.FC<FactoriesTableProps> = ({ factories, onVerifyClick }) => {
  return (
    <Card className="p-0 overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs font-mono text-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-400 uppercase tracking-wide">
              <th className="p-3">Factory Facility</th>
              <th className="p-3">Location Address</th>
              <th className="p-3">Daily Capacity</th>
              <th className="p-3">Compliance Status</th>
              <th className="p-3 text-right">Verification Trigger</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
            {factories.map((f, idx) => {
              const name = f?.name || 'ReCircle Recycling Facility';
              const address = f?.address || 'Industrial Zone, Mumbai';
              const capacity = f?.processing_capacity || 500;
              const isVerified = f?.is_verified;

              return (
                <tr key={idx} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/50 transition-colors">
                  <td className="p-3 font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                    <div className="w-7 h-7 rounded bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center border border-blue-500/40 text-xs">
                      <FactoryIcon size={14} />
                    </div>
                    <span>{name}</span>
                  </td>

                  <td className="p-3 text-zinc-600 dark:text-zinc-400">{address}</td>

                  <td className="p-3 font-bold text-zinc-900 dark:text-white">{capacity} KG/day</td>

                  <td className="p-3">
                    {isVerified ? (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px]">
                        <ShieldKeyIcon size={10} className="mr-1" /> VERIFIED
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[9px] border-amber-500/40 text-amber-500">
                        PENDING COMPLIANCE
                      </Badge>
                    )}
                  </td>

                  <td className="p-3 text-right">
                    <Button
                      onClick={() => onVerifyClick(f)}
                      size="sm"
                      className="h-7 text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                    >
                      <CheckmarkCircle02Icon size={12} className="mr-1" /> {isVerified ? 'Toggle Status' : 'Verify Facility'}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
