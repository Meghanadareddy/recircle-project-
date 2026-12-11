import React from 'react';
import {
  Leaf01Icon,
  Globe02Icon,
  Factory01Icon,
  UserGroupIcon,
  ShieldKeyIcon,
  ArrowRight01Icon,
  Tree01Icon,
  TruckIcon,
  CleanIcon,
} from 'hugeicons-react';
import { DocPageLayout } from '../../components/layout/DocPageLayout';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { StatsChart } from '../../components/ui/StatsChart';

export const CarbonCompliance: React.FC = () => {
  const sections = [
    { id: 'overview', title: '1. Sustainability Overview' },
    { id: 'kpi-goals', title: '2. Environmental KPI Metrics' },
    { id: 'esg-framework', title: '3. ESG Regulatory Framework' },
    { id: 'carbon-strategy', title: '4. Carbon Reduction Strategy' },
    { id: 'circular-model', title: '5. Circular Economy Model' },
    { id: 'factory-standards', title: '6. Factory Environmental Audits' },
    { id: 'analytics-dashboard', title: '7. Carbon Reduction Dashboard' },
    { id: 'future-roadmap', title: '8. 2026–2028 ESG Roadmap' },
    { id: 'green-promise', title: '9. Environmental Promise' },
  ];

  const chartData = [
    { name: 'Jan', value: 120, value2: 80 },
    { name: 'Feb', value: 180, value2: 110 },
    { name: 'Mar', value: 240, value2: 150 },
    { name: 'Apr', value: 310, value2: 210 },
    { name: 'May', value: 420, value2: 290 },
    { name: 'Jun', value: 580, value2: 410 },
  ];

  return (
    <DocPageLayout
      title="Carbon Compliance & ESG Sustainability Governance"
      subtitle="Comprehensive ESG reporting methodologies, Scope 3 greenhouse gas reduction frameworks, ISO 14064 audit metrics, and circular economy benchmarks."
      category="Governance"
      categoryHref="/carbon-compliance"
      breadcrumbTitle="Carbon ESG Governance"
      badge="GHG Protocol & Scope 3 Standard"
      version="v2.4.0"
      lastUpdated="August 2026"
      sections={sections}
    >
      {/* 1. Sustainability Overview */}
      <section id="overview" className="space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">Net-Zero Commitment</Badge>
          <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
            GHG Protocol Corporate Value Chain Standard
          </Badge>
          <Badge variant="outline" className="border-zinc-300 dark:border-zinc-800">
            UN SDG Aligned
          </Badge>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3">
          <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">Our Environmental Mission</h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            ReCircle exists to accelerate the transition to a zero-landfill circular economy. By digitizing raw waste collection, automating EV fleet logistics, and enforcing 4-stage refining across our nationwide network of verified processing plants, we enable enterprise waste producers to systematically reduce Scope 3 greenhouse gas emissions.
          </p>
        </Card>
      </section>

      {/* 2. Environmental KPI Metrics (6 KPI Cards) */}
      <section id="kpi-goals" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">2. Sustainability KPI Achievements</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Real-time cumulative environmental impact benchmarks across the ReCircle ecosystem.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[
            { label: 'Total Waste Diverted', val: '1,420,500 kg', sub: 'From Municipal Landfills', icon: Leaf01Icon },
            { label: 'CO₂ Emissions Avoided', val: '3,845 Tons', sub: 'Verified Scope 3 Reduction', icon: Globe02Icon },
            { label: 'Plastic Recovered', val: '640,000 kg', sub: 'PET / HDPE / PP Grades', icon: CleanIcon },
            { label: 'Scrap Metal Recycled', val: '480,000 kg', sub: 'Aluminum / Steel', icon: Factory01Icon },
            { label: 'Trees Saved', val: '192,250 Trees', sub: 'Forest Ecosystem Offset', icon: Tree01Icon },
            { label: 'Community Participation', val: '28,400 Users', sub: 'Active Green Recyclers', icon: UserGroupIcon },
          ].map((kpi, idx) => (
            <Card key={idx} className="p-3.5 sm:p-5 space-y-2 bg-white dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800">
              <kpi.icon size={22} className="text-emerald-600 dark:text-emerald-500" />
              <span className="text-[11px] text-zinc-500 font-medium block leading-tight">{kpi.label}</span>
              <div className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white">{kpi.val}</div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block leading-tight">{kpi.sub}</span>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. ESG Regulatory Framework (3 Large Cards: E, S, G) */}
      <section id="esg-framework" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">3. ESG Regulatory Framework</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Structured alignment across Environmental, Social, and Governance pillars.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <Card className="p-4 sm:p-6 space-y-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-500/30">
            <Leaf01Icon size={26} className="text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Environmental (E)</h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Diverting 98.5% of accepted waste from landfills, reducing virgin plastic manufacturing demand, and optimizing EV logistics routes.
            </p>
          </Card>

          <Card className="p-4 sm:p-6 space-y-3 bg-sky-50/50 dark:bg-sky-950/20 border border-sky-300 dark:border-sky-500/30">
            <UserGroupIcon size={26} className="text-sky-600 dark:text-sky-400" />
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Social (S)</h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Empowering informal waste collectors with fair digital market pricing, instant wallet payouts, and safe driver pickup working conditions.
            </p>
          </Card>

          <Card className="p-4 sm:p-6 space-y-3 bg-purple-50/50 dark:bg-purple-950/20 border border-purple-300 dark:border-purple-500/30">
            <ShieldKeyIcon size={26} className="text-purple-600 dark:text-purple-400" />
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Governance (G)</h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Issuing auditable, timestamped ISO 14064 digital carbon offset certificates with end-to-end telemetry traceability.
            </p>
          </Card>
        </div>
      </section>

      {/* 4. Carbon Reduction Strategy Timeline */}
      <section id="carbon-strategy" className="space-y-6 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">4. Carbon Reduction Journey Strategy</h2>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
          <div className="space-y-4 text-xs">
            {[
              { step: '01', title: 'Digitized Waste Listing', desc: 'Waste producer posts material payload with geolocation coordinates and image verification.', icon: Leaf01Icon },
              { step: '02', title: 'EV Fleet Pickup Logistics', desc: 'Assigned driver completes low-emission route dispatch powered by real-time GPS telemetry.', icon: TruckIcon },
              { step: '03', title: '4-Stage Industrial Refining', desc: 'Plant operator executes sorting, shredding, washing, and industrial pelletizing.', icon: CleanIcon },
              { step: '04', title: 'Secondary Raw Material Reuse', desc: 'Pelletized materials returned to industrial manufacturers, replacing virgin resource extraction.', icon: Factory01Icon },
            ].map((st, i) => (
              <div key={i} className="flex items-start space-x-3 pb-3 border-b border-zinc-200 dark:border-zinc-800 last:border-0 last:pb-0">
                <span className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono shrink-0">{st.step}</span>
                <div>
                  <span className="font-bold text-zinc-900 dark:text-white block leading-tight">{st.title}</span>
                  <span className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{st.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* 5. Circular Economy Model Diagram */}
      <section id="circular-model" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">5. Circular Economy Flow Model</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Closed-loop raw material cycle replacing linear landfill disposal.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-zinc-900 text-white border border-zinc-800">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3 text-center text-xs font-bold">
            <div className="p-3 bg-zinc-800 rounded-sm border border-zinc-700">User / Business</div>
            <div className="p-3 bg-zinc-800 rounded-sm border border-zinc-700">Waste Listing</div>
            <div className="p-3 bg-zinc-800 rounded-sm border border-zinc-700">EV Logistics</div>
            <div className="p-3 bg-zinc-800 rounded-sm border border-zinc-700">Verified Plant</div>
            <div className="p-3 bg-emerald-600 text-white rounded-sm col-span-2 sm:col-span-1">Secondary Raw Material</div>
          </div>
        </Card>
      </section>

      {/* 6. Factory Environmental Audits */}
      <section id="factory-standards" className="space-y-4 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">6. Factory Environmental Audits</h2>
        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          <p>
            Every processing plant on ReCircle undergoes mandatory annual environmental licensing audits, capacity verification, and air/water effluent quality monitoring to ensure 100% compliant secondary material refining.
          </p>
        </Card>
      </section>

      {/* 7. Carbon Reduction Dashboard */}
      <section id="analytics-dashboard" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">7. Carbon Offset Analytics</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Monthly recycled tonnage vs avoided greenhouse gas emissions.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">Monthly Recycled Volume vs CO₂ Offset (Tons)</h4>
            <Badge variant="success" className="w-fit">ISO 14064 Verified</Badge>
          </div>
          <StatsChart data={chartData} type="area" dataKey="value" dataKey2="value2" height={260} />
        </Card>
      </section>

      {/* 8. 2026-2028 ESG Roadmap Timeline */}
      <section id="future-roadmap" className="space-y-6 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">8. 2026–2028 Sustainability Roadmap</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          <Card className="p-4 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <Badge variant="outline" className="border-emerald-500 text-emerald-600 font-mono text-[10px] w-fit">2026 Q4</Badge>
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">AI Route Optimization</h4>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">Machine learning dispatch algorithms to minimize EV transport energy consumption by 22%.</p>
          </Card>

          <Card className="p-4 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <Badge variant="outline" className="border-emerald-500 text-emerald-600 font-mono text-[10px] w-fit">2027 Q2</Badge>
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">IoT Smart Scale Stream</h4>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">Direct Bluetooth / Cellular IoT smart scale integration for automated weight streaming.</p>
          </Card>

          <Card className="p-4 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <Badge variant="outline" className="border-emerald-500 text-emerald-600 font-mono text-[10px] w-fit">2028 Q1</Badge>
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Carbon Credit Exchange</h4>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">Enabling verified corporate recyclers to trade carbon offset credits on international exchanges.</p>
          </Card>
        </div>
      </section>

      {/* 9. Environmental Promise Call-to-Action */}
      <section id="green-promise" className="space-y-4 scroll-mt-24">
        <Card className="p-6 sm:p-8 bg-gradient-to-br from-emerald-950/80 via-zinc-900 to-zinc-950 text-white border border-emerald-500/30 space-y-4 rounded-sm">
          <Badge variant="outline" className="border-emerald-400 text-emerald-300 text-xs font-bold uppercase w-fit">
            Our Environmental Commitment
          </Badge>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
            "Our mission is to build a cleaner, smarter, and more sustainable future through responsible waste management and technology."
          </h3>
          <div className="pt-2">
            <Button size="lg" className="rounded-sm w-full sm:w-auto" onClick={() => window.location.href = 'mailto:sustainability@recircle.io'} rightIcon={<ArrowRight01Icon size={18} />}>
              Partner on Sustainability
            </Button>
          </div>
        </Card>
      </section>
    </DocPageLayout>
  );
};
