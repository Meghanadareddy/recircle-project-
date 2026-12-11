import React from 'react';
import {
  ShieldKeyIcon,
  UserGroupIcon,
  DatabaseIcon,
  Mail01Icon,
  CloudIcon,
  Location01Icon,
  Image01Icon,
  Comment01Icon,
  CheckmarkCircle02Icon,
  Download01Icon,
  Delete01Icon,
  Notification03Icon,
} from 'hugeicons-react';
import { DocPageLayout } from '../../components/layout/DocPageLayout';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';

export const PrivacyPolicy: React.FC = () => {
  const sections = [
    { id: 'intro', title: '1. Introduction' },
    { id: 'info-collected', title: '2. Information We Collect' },
    { id: 'how-we-use', title: '3. How We Use Information' },
    { id: 'auth-security', title: '4. Authentication & Security' },
    { id: 'waste-location', title: '5. Waste & Geolocation Telemetry' },
    { id: 'third-party', title: '6. Third-Party Data Processors' },
    { id: 'user-rights', title: '7. Your Data Rights (GDPR / DPDP)' },
    { id: 'data-retention', title: '8. Data Retention Timeline' },
    { id: 'security-commit', title: '9. Security Commitment' },
    { id: 'contact-officer', title: '10. Contact Privacy Officer' },
  ];

  return (
    <DocPageLayout
      title="Enterprise Privacy Policy & Data Protection"
      subtitle="Comprehensive data governance explaining how ReCircle collects, processes, encrypts, and retains enterprise waste telemetry, identity records, and green credit transactions."
      category="Governance"
      categoryHref="/privacy-policy"
      breadcrumbTitle="Privacy Policy"
      badge="GDPR & India DPDP Act Compliant"
      version="v2.4.0"
      lastUpdated="August 2026"
      sections={sections}
    >
      {/* 1. Introduction & Compliance Badges */}
      <section id="intro" className="space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">GDPR Ready</Badge>
          <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
            India DPDP Act 2023 Compliant
          </Badge>
          <Badge variant="outline" className="border-zinc-300 dark:border-zinc-800">
            ISO 27001 Certified Infrastructure
          </Badge>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3">
          <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">Privacy First Architecture</h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            ReCircle is committed to maintaining the absolute confidentiality, integrity, and availability of corporate waste transaction logs, factory capacity metrics, user credentials, and location telemetry. We operate under strict zero commercial data-selling policies and full regulatory compliance with the European General Data Protection Regulation (GDPR) and India's Digital Personal Data Protection (DPDP) Act 2023.
          </p>
        </Card>
      </section>

      {/* 2. Information We Collect Cards */}
      <section id="info-collected" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">2. Information We Collect</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Categorized overview of personal, enterprise, and device data points collected by ReCircle.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[
            { title: 'Identity & Profile', desc: 'Full name, corporate email address, role (Producer/Factory/Driver), profile photo, and phone number.', icon: UserGroupIcon },
            { title: 'Waste Listings', desc: 'Material category (PET, Scrap, E-Waste), estimated weight (kg), pickup address, and scale photos.', icon: DatabaseIcon },
            { title: 'GPS Telemetry', desc: 'Real-time driver location stream during active dispatch routes and confirmed factory weigh-in coordinates.', icon: Location01Icon },
            { title: 'Images & Attachments', desc: 'High-resolution photographs uploaded during waste listing creation for AI material classification.', icon: Image01Icon },
            { title: 'Platform Communications', desc: 'Encrypted in-app chat logs between waste sellers, logistics drivers, and factory managers.', icon: Comment01Icon },
            { title: 'Security & Device Logs', desc: 'IP addresses, browser user-agent strings, OAuth tokens, login activity, and audit trace logs.', icon: DatabaseIcon },
          ].map((item, idx) => (
            <Card key={idx} className="p-4 space-y-2 bg-white dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
              <item.icon size={22} className="text-emerald-600 dark:text-emerald-500" />
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{item.title}</h4>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. How We Use Information */}
      <section id="how-we-use" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">3. How Your Data is Used</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Strictly operational processing purposes — zero third-party advertising monetization.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {[
            { title: 'Factory Matchmaking', body: 'Algorithmic matching of waste category and tonnage with nearby verified processing facilities to optimize transport routes.' },
            { title: 'Realtime Dispatch Telemetry', body: 'Streaming live driver coordinates via WebSocket event bus to estimate time of arrival and monitor pickup completion.' },
            { title: 'Green Wallet Payouts', body: 'Processing verified factory scale weights to instantly calculate credit points and cash payouts.' },
            { title: 'ESG Carbon Certification', body: 'Generating ISO 14064 compliant Scope 3 carbon offset certificates for enterprise sustainability reporting.' },
          ].map((use, i) => (
            <Card key={i} className="p-4 sm:p-5 space-y-2 bg-zinc-50 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                <CheckmarkCircle02Icon size={16} className="text-emerald-600 dark:text-emerald-500 shrink-0" />
                <span>{use.title}</span>
              </h4>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed pl-6">{use.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Data Protection & Security Controls */}
      <section id="auth-security" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">4. Technical Security Controls</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Defense-in-depth security measures implemented across our cloud infrastructure.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 text-xs">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-zinc-900 dark:text-white block">AES-256 Encryption</span>
              <span className="text-[11px] text-zinc-500 leading-relaxed">Data at rest encrypted via AES-256 keys</span>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-zinc-900 dark:text-white block">TLS 1.3 Transport</span>
              <span className="text-[11px] text-zinc-500 leading-relaxed">All HTTPS API calls enforced via TLS 1.3</span>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-zinc-900 dark:text-white block">BCrypt Password Hashing</span>
              <span className="text-[11px] text-zinc-500 leading-relaxed">Salted password hashing (work factor 12)</span>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-zinc-900 dark:text-white block">Rate Limiting</span>
              <span className="text-[11px] text-zinc-500 leading-relaxed">Redis-backed DDoS & brute-force protection</span>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-zinc-900 dark:text-white block">SQL Injection Guard</span>
              <span className="text-[11px] text-zinc-500 leading-relaxed">SQLAlchemy ORM parameterized queries</span>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-zinc-900 dark:text-white block">Audit Logging</span>
              <span className="text-[11px] text-zinc-500 leading-relaxed">Immutable admin activity audit ledger</span>
            </div>
          </div>
        </Card>
      </section>

      {/* 5. Waste & Geolocation Telemetry */}
      <section id="waste-location" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">5. Waste & Geolocation Telemetry</h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          GPS coordinates collected during logistics driver dispatch are processed solely for active pickup fulfillment. Telemetry data is purged from real-time WebSocket buffers immediately upon confirmed factory weigh-in.
        </p>
      </section>

      {/* 6. Third-Party Data Processors */}
      <section id="third-party" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">6. Third-Party Service Subprocessors</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">List of audited third-party service providers processing data on behalf of ReCircle.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {[
            { name: 'MapTiler Cloud', role: 'Vector Map Tiles & Basemaps', data: 'Map viewport coordinates & dark/light style requests.', icon: Location01Icon },
            { name: 'Cloudinary CDN', role: 'Media Storage & Optimization', data: 'Uploaded waste images & factory verification certificates.', icon: CloudIcon },
            { name: 'Firebase Cloud Messaging', role: 'Push Notification Stream', data: 'Encrypted FCM device push tokens for driver updates.', icon: Notification03Icon },
            { name: 'SMTP Email Provider', role: 'Transactional Email Services', data: 'Account activation emails, invoices, and compliance alerts.', icon: Mail01Icon },
          ].map((proc, idx) => (
            <Card key={idx} className="p-4 space-y-2 bg-white dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center space-x-3">
                <proc.icon size={20} className="text-emerald-600 dark:text-emerald-500 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{proc.name}</h4>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">{proc.role}</span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">{proc.data}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 7. User Rights Feature Grid */}
      <section id="user-rights" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">7. Your User Rights (GDPR & DPDP)</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Self-service data management features accessible from your ReCircle dashboard.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {[
            { title: 'Data Export', action: 'Download JSON archive of all waste listings & credits.', icon: Download01Icon },
            { title: 'Account Erasure', action: 'Request full profile & listing deletion in 1-click.', icon: Delete01Icon },
            { title: 'Notification Control', action: 'Toggle push, email, and toast alerts in settings.', icon: Notification03Icon },
            { title: 'Privacy Officer SLA', action: 'Direct line to compliance team (<24hr response).', icon: ShieldKeyIcon },
          ].map((right, i) => (
            <Card key={i} className="p-3.5 sm:p-4 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
              <right.icon size={22} className="text-emerald-600 dark:text-emerald-500" />
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">{right.title}</h4>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">{right.action}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 8. Data Retention Timeline */}
      <section id="data-retention" className="space-y-6 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">8. Data Retention Timeline</h2>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
          <div className="space-y-4 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-start space-y-2 sm:space-y-0 sm:space-x-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <span className="px-2 py-0.5 rounded-sm bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-mono font-bold w-fit">Active Account</span>
              <div>
                <span className="font-bold text-zinc-900 dark:text-white block">Profile & Listing Data</span>
                <span className="text-zinc-600 dark:text-zinc-400 leading-relaxed">Retained for the duration of active platform account standing.</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start space-y-2 sm:space-y-0 sm:space-x-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <span className="px-2 py-0.5 rounded-sm bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 font-mono font-bold w-fit">Closed Account</span>
              <div>
                <span className="font-bold text-zinc-900 dark:text-white block">30-Day Grace Period</span>
                <span className="text-zinc-600 dark:text-zinc-400 leading-relaxed">All personal identifiers purged within 30 days of account cancellation.</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start space-y-2 sm:space-y-0 sm:space-x-3">
              <span className="px-2 py-0.5 rounded-sm bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono font-bold w-fit">Audit Ledger</span>
              <div>
                <span className="font-bold text-zinc-900 dark:text-white block">Financial & Carbon Certificates</span>
                <span className="text-zinc-600 dark:text-zinc-400 leading-relaxed">Anonymized weigh-in records retained for 7 years to satisfy statutory ESG reporting laws.</span>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* 9. Security Commitment */}
      <section id="security-commit" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">9. Security Commitment</h2>
        <Card className="p-4 sm:p-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-400 space-y-2">
          <div className="flex items-center space-x-2 font-bold text-sm text-zinc-900 dark:text-white">
            <CheckmarkCircle02Icon size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="leading-tight">24/7 Automated Threat Monitoring & Daily Offsite Backups</span>
          </div>
          <p className="text-xs text-zinc-700 dark:text-emerald-300/80 leading-relaxed">
            ReCircle conducts quarterly penetration testing and maintains encrypted daily database backups across geographically isolated availability zones.
          </p>
        </Card>
      </section>

      {/* 10. Contact Privacy Officer */}
      <section id="contact-officer" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">10. Contact Data Protection Officer</h2>
        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-white">ReCircle Data Protection Office</h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Email: privacy@recircle.io • SLA Response: &lt;24 hours</p>
            </div>
            <Button size="sm" className="rounded-sm w-full sm:w-auto" onClick={() => window.location.href = 'mailto:privacy@recircle.io'} rightIcon={<Mail01Icon size={14} />}>
              Contact Officer
            </Button>
          </div>
        </Card>
      </section>
    </DocPageLayout>
  );
};
