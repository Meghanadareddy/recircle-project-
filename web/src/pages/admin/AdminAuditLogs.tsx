import React, { useState } from 'react';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import {
  Activity01Icon,
  Search01Icon,
  Download01Icon,
} from 'hugeicons-react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useAdminAuditLogs } from '../../hooks/useAdmin';
import { exportAuditLogsToCsv } from '../../lib/exportUtils';
import { toast } from 'react-hot-toast';

interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  target: string;
  ip_address: string;
  severity: 'CRITICAL' | 'WARN' | 'INFO' | 'SUCCESS';
  details: string;
}

export const AdminAuditLogs: React.FC = () => {
  usePageTitle('Admin System Audit Logs');

  const [searchQuery, setSearchQuery] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');

  const { data: logsData = [] } = useAdminAuditLogs();

  const filteredLogs = logsData.filter((log: any) => {
    const severity = log.severity || 'INFO';
    const matchesSeverity = filterSeverity === 'ALL' || severity === filterSeverity;
    const q = searchQuery.toLowerCase();
    const action = log.action || '';
    const actor = log.actor || log.user_email || '';
    const details = log.details || log.description || '';
    const id = String(log.id || '');
    const matchesQuery =
      !q ||
      action.toLowerCase().includes(q) ||
      actor.toLowerCase().includes(q) ||
      details.toLowerCase().includes(q) ||
      id.toLowerCase().includes(q);
    return matchesSeverity && matchesQuery;
  });

  const getSeverityBadge = (severity: AuditLogEntry['severity']) => {
    switch (severity) {
      case 'CRITICAL':
        return <Badge className="bg-red-500/10 text-red-400 border border-red-500/30 font-mono text-[10px]">CRITICAL</Badge>;
      case 'WARN':
        return <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/30 font-mono text-[10px]">WARNING</Badge>;
      case 'SUCCESS':
        return <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono text-[10px]">SUCCESS</Badge>;
      default:
        return <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/30 font-mono text-[10px]">INFO</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Header Hero Banner */}
      <div className="p-6 rounded-xl bg-zinc-900 border border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Activity01Icon size={22} className="text-emerald-500" />
            <h1 className="text-xl font-black text-white tracking-tight">System Audit & Telemetry Logs</h1>
            <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono text-xs">
              Super Admin Only
            </Badge>
          </div>
          <p className="text-xs text-zinc-400">
            Real-time security telemetry, administrative audit trails, and platform event logs.
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (filteredLogs.length === 0) {
                toast.error('No audit logs available to export.');
                return;
              }
              exportAuditLogsToCsv(filteredLogs);
              toast.success(`Exported ${filteredLogs.length} audit log records to CSV.`);
            }}
            className="text-xs border-zinc-700 text-zinc-300 cursor-pointer"
          >
            <Download01Icon size={14} className="mr-1.5" />
            Export Telemetry (CSV)
          </Button>
        </div>
      </div>

      {/* 2. Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search01Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search action, actor, or log ID..."
            className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>

        {/* Severity Tabs */}
        <div className="flex items-center space-x-1 p-1 bg-zinc-900 border border-zinc-800 rounded-lg shrink-0">
          {['ALL', 'CRITICAL', 'WARN', 'SUCCESS', 'INFO'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all font-mono ${
                filterSeverity === sev
                  ? 'bg-emerald-500 text-zinc-950 font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Audit Logs Table Surface */}
      <Card className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase font-mono text-[10px] tracking-wider bg-zinc-950/60">
                <th className="py-3 px-4">Log ID</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Target / Resource</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-800/80 font-medium text-zinc-300">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500 font-mono text-xs">
                    No system audit logs found matching filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">{log.id}</td>
                    <td className="py-3.5 px-4 font-mono text-zinc-400 text-[11px] whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-3.5 px-4 font-bold text-white font-mono">{log.action}</td>
                    <td className="py-3.5 px-4 text-zinc-300 font-mono">{log.actor}</td>
                    <td className="py-3.5 px-4 text-zinc-300">{log.target}</td>
                    <td className="py-3.5 px-4">{getSeverityBadge(log.severity)}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-zinc-400 text-[11px] max-w-xs truncate">
                      {log.details}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default AdminAuditLogs;
