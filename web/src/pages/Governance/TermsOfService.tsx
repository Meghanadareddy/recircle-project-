import React from 'react';
import {
  File01Icon,
  ShieldKeyIcon,
  UserCheck01Icon,
  Factory01Icon,
  Wallet02Icon,
  CheckmarkCircle02Icon,
  Cancel01Icon,
  Time02Icon,
  Legal01Icon,
  Mail01Icon,
} from 'hugeicons-react';
import { DocPageLayout } from '../../components/layout/DocPageLayout';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';

export const TermsOfService: React.FC = () => {
  const sections = [
    { id: 'acceptance', title: '1. Acceptance & Definitions' },
    { id: 'user-responsibilities', title: '2. User Responsibilities' },
    { id: 'factory-responsibilities', title: '3. Factory Obligations' },
    { id: 'acceptable-use', title: '4. Acceptable Use Policy' },
    { id: 'listings-pickups', title: '5. Listings & Logistics Pickups' },
    { id: 'rewards-wallet', title: '6. Rewards & Wallet Terms' },
    { id: 'intellectual-prop', title: '7. Intellectual Property' },
    { id: 'service-availability', title: '8. Service Availability & SLA' },
    { id: 'suspension-termination', title: '9. Suspension & Termination' },
    { id: 'governing-law', title: '10. Legal & Dispute Resolution' },
  ];

  return (
    <DocPageLayout
      title="Terms of Service & Platform Governance"
      subtitle="Enterprise master service agreement governing waste seller listings, verified recycling plant operations, EV logistics dispatch, and green credit settlement."
      category="Governance"
      categoryHref="/terms-of-service"
      breadcrumbTitle="Terms of Service"
      badge="Enterprise Agreement v2.4"
      version="v2.4.0"
      lastUpdated="August 2026"
      sections={sections}
    >
      {/* 1. Acceptance & Definitions */}
      <section id="acceptance" className="space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success" className="font-bold">Legally Binding</Badge>
          <Badge variant="outline" className="border-zinc-300 dark:border-zinc-800">
            Effective Date: August 1, 2026
          </Badge>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3">
          <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">1. Master Service Terms</h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            By creating an account, listing waste materials, accepting processing contracts, or accessing the ReCircle REST APIs, you enter into a legally binding agreement with ReCircle Inc. These Terms govern all platform transactions between Waste Producers, Logistics Drivers, and Verified Recycling Plant Operators.
          </p>
        </Card>
      </section>

      {/* 2. User Responsibilities Cards */}
      <section id="user-responsibilities" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">2. User & Producer Obligations</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Core responsibilities for enterprise waste producers and individual recyclers.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[
            { title: 'Accurate Material Weight', desc: 'Accurately estimate listing weight in kg and provide clear multi-angle photos of waste piles.', icon: UserCheck01Icon },
            { title: 'Lawful Waste Ownership', desc: 'Warrant that all listed recyclable waste is legally owned and free of hazardous contaminants.', icon: File01Icon },
            { title: 'Safe Pickup Access', desc: 'Provide safe, clear vehicle access for assigned EV fleet logistics drivers during scheduled pickup windows.', icon: CheckmarkCircle02Icon },
            { title: 'Account Credential Security', desc: 'Maintain strict confidentiality of account passwords, API keys, and multi-factor credentials.', icon: ShieldKeyIcon },
            { title: 'Respectful Communication', desc: 'Engage professionally with drivers and factory operators via in-app chat communications.', icon: UserCheck01Icon },
            { title: 'Local Law Compliance', desc: 'Adhere to all regional environmental protection acts and municipal waste management guidelines.', icon: Legal01Icon },
          ].map((item, idx) => (
            <Card key={idx} className="p-4 space-y-2 bg-white dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
              <item.icon size={22} className="text-emerald-600 dark:text-emerald-500" />
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{item.title}</h4>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. Factory Obligations */}
      <section id="factory-responsibilities" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">3. Verified Factory Requirements</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Statutory operating standards for industrial recycling facilities.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {[
            { title: 'Valid Environmental Operating License', body: 'Maintain active state/federal environmental processing licenses and submit for annual ReCircle audit.' },
            { title: 'Calibrated Scale Weigh-In', body: 'Utilize certified digital weigh-in scales to record raw material shipments within 1% accuracy.' },
            { title: '4-Stage Refinement Processing', body: 'Subject accepted waste materials to sorting, shredding, washing, and industrial pelletizing.' },
            { title: 'Prompt Credit Settlement', body: 'Disburse verified green credit funds to user digital wallets immediately upon weigh-in verification.' },
          ].map((req, i) => (
            <Card key={i} className="p-4 sm:p-5 space-y-2 bg-zinc-50 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                <Factory01Icon size={18} className="text-emerald-600 dark:text-emerald-500 shrink-0" />
                <span>{req.title}</span>
              </h4>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed pl-6">{req.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Acceptable Use Policy (Allowed vs Prohibited Table) */}
      <section id="acceptable-use" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">4. Acceptable Use Policy</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Clear boundaries regarding permitted and strictly prohibited activities.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* Allowed */}
          <Card className="p-4 sm:p-6 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-500/30 space-y-4">
            <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-400 flex items-center space-x-2">
              <CheckmarkCircle02Icon size={18} className="shrink-0" />
              <span>Allowed & Encouraged Activities</span>
            </h3>
            <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Listing non-hazardous PET, Scrap Metal, E-Waste, Paper.</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Earning & redeeming digital green credit rewards.</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Downloading ISO Scope 3 carbon offset certificates.</span>
              </li>
            </ul>
          </Card>

          {/* Prohibited */}
          <Card className="p-4 sm:p-6 bg-red-50/50 dark:bg-red-950/20 border border-red-300 dark:border-red-500/30 space-y-4">
            <h3 className="text-sm font-bold text-red-800 dark:text-red-400 flex items-center space-x-2">
              <Cancel01Icon size={18} className="shrink-0" />
              <span>Strictly Prohibited Activities</span>
            </h3>
            <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                <span>Listing toxic, radioactive, or biohazardous chemical waste.</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                <span>Falsifying listing weights or submitting fraudulent photos.</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                <span>Creating duplicate accounts to exploit promotional sign-up bonuses.</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* 5. Waste Listings & Pickup Requests */}
      <section id="listings-pickups" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">5. Waste Listings & Pickup Requests</h2>
        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          <p>
            When a seller posts a waste listing, nearby verified recycling plants may submit competitive bids or issue immediate acceptance. Once accepted, an EV fleet driver is dispatched to your specified pickup address. Sellers must ensure materials are sorted and accessible at the agreed time.
          </p>
        </Card>
      </section>

      {/* 6. Rewards & Wallet Terms */}
      <section id="rewards-wallet" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">6. Green Wallet & Credit Settlement</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Rules governing point calculation, payouts, and anti-fraud monitoring.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <Card className="p-4 sm:p-5 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <Wallet02Icon size={24} className="text-emerald-600 dark:text-emerald-500" />
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Point Calculation</h4>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">10 Green Credit Points awarded per 1.0 kg of verified recyclable waste.</p>
          </Card>

          <Card className="p-4 sm:p-5 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <CheckmarkCircle02Icon size={24} className="text-emerald-600 dark:text-emerald-500" />
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Redemption Channels</h4>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">Redeem points for direct UPI/bank transfer, eco-store vouchers, or tree planting.</p>
          </Card>

          <Card className="p-4 sm:p-5 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <ShieldKeyIcon size={24} className="text-emerald-600 dark:text-emerald-500" />
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Anti-Fraud Protection</h4>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">Suspicious listing volume triggers automated scale weigh-in verification audit.</p>
          </Card>
        </div>
      </section>

      {/* 7. Intellectual Property */}
      <section id="intellectual-prop" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">7. Intellectual Property Rights</h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          The ReCircle platform, including source code, branding, logos, APIs, database schemas, and documentation, is the exclusive intellectual property of ReCircle Inc. Unauthorized scraping, reverse engineering, or redistributing platform assets is strictly prohibited.
        </p>
      </section>

      {/* 8. Service Availability & SLA Timeline */}
      <section id="service-availability" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">8. Platform Availability & Maintenance SLA</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Uptime commitments and scheduled maintenance windows.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <span className="font-bold text-xs text-zinc-900 dark:text-white flex items-center space-x-2">
              <Time02Icon size={16} className="text-emerald-500 shrink-0" />
              <span>Target SLA Uptime: 99.98%</span>
            </span>
            <Badge variant="success" className="w-fit">All Systems Live</Badge>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            ReCircle schedules low-impact database maintenance during off-peak hours (Sundays 02:00–04:00 UTC). Maintenance notices are posted at least 48 hours in advance on the System Status portal.
          </p>
        </Card>
      </section>

      {/* 9. Account Suspension & Termination */}
      <section id="suspension-termination" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">9. Account Suspension & Termination</h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          ReCircle reserves the right to suspend or permanently terminate accounts found violating acceptable use policies, engaging in scale fraud, or posting prohibited hazardous waste without prior warning.
        </p>
      </section>

      {/* 10. Governing Law & Contact */}
      <section id="governing-law" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">10. Governing Law & Dispute Resolution</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Legal jurisdiction and binding arbitration procedures.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            These Terms shall be governed by and construed in accordance with local commercial marketplace laws. Any disputes arising from platform transactions shall be resolved through binding arbitration administered by our Legal & Compliance Department.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-zinc-200 dark:border-zinc-800">
            <span className="text-xs text-zinc-500">Legal Inquiries: legal@recircle.io</span>
            <Button size="sm" className="rounded-sm w-full sm:w-auto" onClick={() => window.location.href = 'mailto:legal@recircle.io'} rightIcon={<Mail01Icon size={14} />}>
              Contact Legal Team
            </Button>
          </div>
        </Card>
      </section>
    </DocPageLayout>
  );
};
