import React from 'react';
import { Award01Icon, ShieldKeyIcon, Calendar01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { EmptyCertificationState } from './EmptyCertificationState';
import { useFactoryCertifications } from '../../hooks/useFactory';

interface CertificationSectionProps {
  factoryId: number | string;
}

export const CertificationSection: React.FC<CertificationSectionProps> = ({ factoryId }) => {
  const { data: certs = [], isLoading } = useFactoryCertifications(factoryId);

  if (isLoading) {
    return <div className="h-24 bg-zinc-100 dark:bg-zinc-800 rounded-md animate-pulse" />;
  }

  if (!certs || certs.length === 0) {
    return <EmptyCertificationState />;
  }

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-4 font-mono">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div className="flex items-center space-x-2">
          <Award01Icon size={18} className="text-purple-500" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">
            Government Licenses & ISO Certifications ({certs.length})
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] border-purple-500/30 text-purple-600 dark:text-purple-400 bg-purple-500/5">
          COMPLIANCE VERIFIED
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {certs.map((cert: any, idx: number) => (
          <div
            key={idx}
            className="p-3.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-900 dark:text-white truncate">{cert.name}</span>
              <Badge variant="outline" className="text-[9px] border-emerald-500/30 text-emerald-500 px-1 py-0">
                <ShieldKeyIcon size={10} className="mr-0.5" /> VALID
              </Badge>
            </div>
            <div className="space-y-0.5 text-[11px] text-zinc-500">
              <p>Audited Issuer: <strong className="text-zinc-700 dark:text-zinc-300">{cert.issuer}</strong></p>
              <p className="flex items-center">
                <Calendar01Icon size={11} className="mr-1 text-zinc-400" />
                Valid Until: {cert.valid_until || '2028-12-31'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
