import React, { useState } from 'react';
import {
  CheckmarkCircle02Icon,
  DatabaseIcon,
  CloudIcon,
  ShieldKeyIcon,
  Notification03Icon,
  Time02Icon,
  Mail01Icon,
  ArrowRight01Icon,
  Analytics01Icon,
  HierarchyIcon,
} from 'hugeicons-react';
import toast from 'react-hot-toast';
import { DocPageLayout } from '../../components/layout/DocPageLayout';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { StatsChart } from '../../components/ui/StatsChart';

export const SystemStatus: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const sections = [
    { id: 'health', title: '1. Overall System Health' },
    { id: 'services', title: '2. Core Service Status' },
    { id: 'infrastructure', title: '3. Infrastructure Components' },
    { id: 'performance', title: '4. Real-time Telemetry Metrics' },
    { id: 'maintenance', title: '5. Scheduled Maintenance' },
    { id: 'incidents', title: '6. Incident History' },
    { id: 'api-status', title: '7. API Gateway Status' },
    { id: 'security-status', title: '8. Security & SSL Health' },
    { id: 'uptime-history', title: '9. 90-Day Uptime History' },
    { id: 'subscribe', title: '10. Subscribe to Alerts' },
  ];

  const chartData = [
    { name: '00:00', value: 24, value2: 1420 },
    { name: '04:00', value: 22, value2: 1180 },
    { name: '08:00', value: 28, value2: 2150 },
    { name: '12:00', value: 31, value2: 3410 },
    { name: '16:00', value: 26, value2: 2890 },
    { name: '20:00', value: 23, value2: 1850 },
  ];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setSubscribed(true);
    toast.success('Subscribed to ReCircle Infrastructure Incident Alerts!');
  };

  const services = [
    { name: 'Authentication & JWT Security Service', status: 'Operational', uptime: '100%', latency: '18 ms' },
    { name: 'Core REST API Gateway (FastAPI)', status: 'Operational', uptime: '100%', latency: '24 ms' },
    { name: 'User Management Service', status: 'Operational', uptime: '100%', latency: '15 ms' },
    { name: 'Factory Processing & Bidding Engine', status: 'Operational', uptime: '99.95%', latency: '30 ms' },
    { name: 'Waste Listings Engine', status: 'Operational', uptime: '100%', latency: '20 ms' },
    { name: 'Logistics Pickup Dispatch Stream', status: 'Operational', uptime: '99.99%', latency: '12 ms' },
    { name: 'Realtime Telemetry (WebSockets)', status: 'Operational', uptime: '99.99%', latency: '10 ms' },
    { name: 'In-App Encrypted Chat Service', status: 'Operational', uptime: '100%', latency: '16 ms' },
    { name: 'Digital Green Wallet Payout Engine', status: 'Operational', uptime: '99.98%', latency: '45 ms' },
    { name: 'Recharts Analytics Pipeline', status: 'Operational', uptime: '100%', latency: '22 ms' },
    { name: 'Cloudinary Image & Media CDN', status: 'Operational', uptime: '100%', latency: '35 ms' },
    { name: 'MapTiler Vector Map Tile Server', status: 'Operational', uptime: '100%', latency: '28 ms' },
  ];

  return (
    <DocPageLayout
      title="ReCircle Enterprise System Status & Telemetry"
      subtitle="Real-time operational status, 99.98% SLA availability benchmarks, service latency metrics, and scheduled maintenance history."
      category="Governance"
      categoryHref="/system-status"
      breadcrumbTitle="System Status"
      badge="All Systems Operational"
      version="v2.4.0"
      lastUpdated="Live Stream (5s ago)"
      sections={sections}
    >
      {/* 1. Overall System Health */}
      <section id="health" className="space-y-4 scroll-mt-24">
        <Card className="p-4 sm:p-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-400 space-y-3">
          <div className="flex items-center space-x-3">
            <CheckmarkCircle02Icon size={28} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-white">All ReCircle Production Systems Operational</h3>
              <p className="text-xs text-zinc-600 dark:text-emerald-300/80">Global SLA Uptime: 99.98% across 7 availability zones</p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'Global Availability', val: '99.98%', sub: '90-Day Target SLA', icon: Analytics01Icon },
            { label: 'Avg API Latency', val: '24 ms', sub: 'p99 Response Time', icon: HierarchyIcon },
            { label: 'Active WebSockets', val: '1,280', sub: 'Live Streams', icon: Notification03Icon },
            { label: 'Throughput', val: '1,450 RPM', sub: 'Requests Per Min', icon: DatabaseIcon },
          ].map((stat, i) => (
            <Card key={i} className="p-3.5 sm:p-4 space-y-1 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
              <stat.icon size={20} className="text-emerald-600 dark:text-emerald-500 shrink-0" />
              <span className="text-[11px] text-zinc-500 font-medium block leading-tight">{stat.label}</span>
              <div className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white">{stat.val}</div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block leading-tight">{stat.sub}</span>
            </Card>
          ))}
        </div>
      </section>

      {/* 2. Detailed Core Service Status Table */}
      <section id="services" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">2. Core Service Status Table</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Live operational status across all 12 platform microservices.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {services.map((srv, idx) => (
              <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center space-x-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="font-semibold text-zinc-900 dark:text-white leading-tight">{srv.name}</span>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 sm:space-x-6 text-[11px] pl-5 sm:pl-0">
                  <div className="flex items-center space-x-3 text-zinc-500 font-mono">
                    <span>Uptime: {srv.uptime}</span>
                    <span className="text-emerald-600 dark:text-emerald-400">Latency: {srv.latency}</span>
                  </div>
                  <Badge variant="success" className="text-[10px] w-fit shrink-0">{srv.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* 3. Infrastructure Components */}
      <section id="infrastructure" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">3. Infrastructure Component Health</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Database cluster, cache nodes, and third-party API gateways.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {[
            { name: 'FastAPI REST Gateway', region: 'us-east-1', version: 'v3.12-async', status: 'Healthy', icon: HierarchyIcon },
            { name: 'PostgreSQL Primary Cluster', region: 'us-east-1a', version: 'v16.2', status: 'Healthy', icon: DatabaseIcon },
            { name: 'Redis Sentinel Cache', region: 'us-east-1b', version: 'v7.2', status: 'Healthy', icon: HierarchyIcon },
            { name: 'MapTiler Vector Server', region: 'Global CDN', version: 'v2.0-dark', status: 'Healthy', icon: CloudIcon },
            { name: 'Cloudinary CDN Server', region: 'Edge CDN', version: 'v1.4', status: 'Healthy', icon: CloudIcon },
            { name: 'Firebase FCM Gateway', region: 'Global', version: 'v9.0', status: 'Healthy', icon: Notification03Icon },
          ].map((infra, i) => (
            <Card key={i} className="p-4 space-y-2 bg-white dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <infra.icon size={20} className="text-emerald-600 dark:text-emerald-500 shrink-0" />
                <Badge variant="success" className="text-[10px] shrink-0">{infra.status}</Badge>
              </div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">{infra.name}</h4>
              <div className="text-[10px] text-zinc-500 font-mono flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>Region: {infra.region}</span>
                <span>•</span>
                <span>{infra.version}</span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Real-time Telemetry Metrics */}
      <section id="performance" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">4. Real-time Telemetry Metrics</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">24-hour API latency (ms) vs request volume (RPM).</p>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-bold text-zinc-900 dark:text-white">API Latency (ms) & Throughput (RPM)</span>
            <div className="flex items-center space-x-4 text-[11px]">
              <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Latency (ms)</span>
              <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> RPM Throughput</span>
            </div>
          </div>
          <StatsChart data={chartData} type="area" dataKey="value" dataKey2="value2" height={260} />
        </Card>
      </section>

      {/* 5. Scheduled Maintenance */}
      <section id="maintenance" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">5. Scheduled Maintenance Window</h2>
        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <span className="font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
              <Time02Icon size={16} className="text-emerald-500 shrink-0" />
              <span className="leading-tight">Next Maintenance: Sunday, Aug 9, 2026 (02:00 – 03:00 UTC)</span>
            </span>
            <Badge variant="outline" className="border-emerald-500 text-emerald-600 w-fit">Planned</Badge>
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Routine PostgreSQL index optimization & SSL security patch update. API requests will be queued in Redis buffer with zero packet loss.
          </p>
        </Card>
      </section>

      {/* 6. Incident History */}
      <section id="incidents" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">6. Incident History (Past 90 Days)</h2>
        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4 text-xs">
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div>
                <span className="font-bold text-zinc-900 dark:text-white block leading-tight">July 14, 2026 — Brief WebSocket Reconnection Delay</span>
                <span className="text-zinc-500">Duration: 4 minutes • Root Cause: Redis pub/sub failover failback</span>
              </div>
              <Badge variant="success" className="w-fit">Resolved</Badge>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <span className="font-bold text-zinc-900 dark:text-white block leading-tight">May 28, 2026 — Cloudinary Image CDN Slow Response</span>
                <span className="text-zinc-500">Duration: 12 minutes • Root Cause: Third-party upstream CDN edge latency</span>
              </div>
              <Badge variant="success" className="w-fit">Resolved</Badge>
            </div>
          </div>
        </Card>
      </section>

      {/* 7. API Gateway Status */}
      <section id="api-status" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">7. REST & WebSocket API Endpoints</h2>
        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-zinc-900 dark:text-white break-all leading-tight">POST /api/v1/auth/login</span>
              <Badge variant="success" className="w-fit shrink-0">18 ms</Badge>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-zinc-900 dark:text-white break-all leading-tight">GET /api/v1/waste/listings</span>
              <Badge variant="success" className="w-fit shrink-0">22 ms</Badge>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-zinc-900 dark:text-white break-all leading-tight">WS /ws/telemetry/driver</span>
              <Badge variant="success" className="w-fit shrink-0">10 ms</Badge>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-zinc-900 dark:text-white break-all leading-tight">POST /api/v1/factories/bid</span>
              <Badge variant="success" className="w-fit shrink-0">28 ms</Badge>
            </div>
          </div>
        </Card>
      </section>

      {/* 8. Security & SSL Health */}
      <section id="security-status" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">8. Security & SSL Health Status</h2>
        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3 text-xs">
          <div className="flex items-center space-x-3 text-emerald-600 dark:text-emerald-400 font-bold">
            <ShieldKeyIcon size={20} className="shrink-0" />
            <span className="leading-tight">TLS 1.3 Certificate Active • SSL Audit Grade: A+</span>
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Automated daily vulnerability scans report 0 critical vulnerabilities. Database backups encrypted via AES-256 keys.
          </p>
        </Card>
      </section>

      {/* 9. 90-Day Uptime History */}
      <section id="uptime-history" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">9. Historical 90-Day Uptime Chart</h2>
        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-zinc-900 dark:text-white">90-Day SLA Uptime History</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">99.98% Cumulative</span>
          </div>
          <div className="flex space-x-1 overflow-x-auto py-2">
            {Array.from({ length: 45 }).map((_, i) => (
              <div key={i} title={`Day ${i + 1}: 100% Uptime`} className="h-8 w-2 bg-emerald-500 rounded-xs shrink-0 hover:bg-emerald-400 transition-colors" />
            ))}
          </div>
        </Card>
      </section>

      {/* 10. Subscribe to Status Alerts Form */}
      <section id="subscribe" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">10. Subscribe to Incident Alerts</h2>
        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Receive instant email alerts whenever platform maintenance is scheduled or a service incident occurs.
          </p>

          {subscribed ? (
            <div className="flex items-center space-x-3 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-sm text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <CheckmarkCircle02Icon size={20} className="shrink-0" />
              <span>Subscribed to ReCircle Infrastructure Alerts!</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md">
              <div className="relative flex-1">
                <Mail01Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="enter your dev/ops email..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-sm bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <Button type="submit" size="sm" className="rounded-sm w-full sm:w-auto" rightIcon={<ArrowRight01Icon size={14} />}>
                Subscribe Alerts
              </Button>
            </form>
          )}
        </Card>
      </section>
    </DocPageLayout>
  );
};
