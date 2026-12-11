import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RocketIcon,
  ShieldKeyIcon,
  HierarchyIcon,
  Analytics01Icon,
  Factory01Icon,
  UserGroupIcon,
  ArrowRight01Icon,
  DatabaseIcon,
  TruckIcon,
  CleanIcon,
  Wallet02Icon,
  Notification03Icon,
  Location01Icon,
  Comment01Icon,
  Search01Icon,
} from 'hugeicons-react';
import { DocPageLayout } from '../../components/layout/DocPageLayout';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../../components/ui/accordion';
import { StatsChart } from '../../components/ui/StatsChart';

export const PlatformOverview: React.FC = () => {
  const navigate = useNavigate();
  const [faqSearch, setFaqSearch] = useState('');

  const sections = [
    { id: 'overview', title: '1. Platform Overview' },
    { id: 'ecosystem', title: '2. Platform Ecosystem' },
    { id: 'modules', title: '3. Core System Modules' },
    { id: 'architecture', title: '4. System Architecture' },
    { id: 'technology', title: '5. Technology Stack' },
    { id: 'security', title: '6. Security Architecture' },
    { id: 'sustainability', title: '7. Sustainability Mission' },
    { id: 'roadmap', title: '8. Platform Roadmap' },
    { id: 'faq', title: '9. Frequently Asked Questions' },
    { id: 'cta', title: '10. Enterprise CTA' },
  ];

  const chartData = [
    { name: 'Jan', value: 120, value2: 80 },
    { name: 'Feb', value: 180, value2: 110 },
    { name: 'Mar', value: 240, value2: 150 },
    { name: 'Apr', value: 310, value2: 210 },
    { name: 'May', value: 420, value2: 290 },
    { name: 'Jun', value: 580, value2: 410 },
  ];

  const faqs = [
    { q: 'What is ReCircle and how does it work?', a: 'ReCircle is an enterprise smart waste management platform that connects waste producers with verified processing plants using real-time dispatch telemetry and instant green credit settlement.' },
    { q: 'Who can join the ReCircle platform?', a: 'Corporate waste producers, individual recyclers, EV fleet logistics drivers, and verified industrial recycling facilities.' },
    { q: 'How are recycling factories verified?', a: 'Every factory undergoes statutory environmental license audits, weigh-in scale calibration checks, and annual capacity audits before onboarding.' },
    { q: 'How does the Digital Green Wallet function?', a: 'Sellers earn instant credit points upon factory weigh-in verification, redeemable for direct UPI/bank transfer, eco-vouchers, or tree planting certificates.' },
    { q: 'Is ReCircle compliant with international ESG standards?', a: 'Yes, ReCircle issues ISO 14064 compliant Scope 3 carbon offset reports and aligns with UN Sustainable Development Goals.' },
  ];

  const filteredFaqs = faqs.filter(f => f.q.toLowerCase().includes(faqSearch.toLowerCase()) || f.a.toLowerCase().includes(faqSearch.toLowerCase()));

  return (
    <DocPageLayout
      title="The Enterprise Smart Waste & Circular Platform"
      subtitle="Connecting industrial waste producers, verified recycling facilities, and logistics fleets in one real-time digital infrastructure."
      category="Platform"
      categoryHref="/platform"
      breadcrumbTitle="Platform Overview"
      badge="Architectural Whitepaper & Platform Matrix"
      version="v2.4.0"
      lastUpdated="August 2026"
      sections={sections}
    >
      {/* 1. Overview & Vision */}
      <section id="overview" className="space-y-6 scroll-mt-24">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">Transforming Waste into Value</Badge>
          <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-mono">
            450+ Verified Plants
          </Badge>
          <Badge variant="outline" className="border-zinc-300 dark:border-zinc-800 font-mono">
            1.4M+ kg Recycled
          </Badge>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6 space-y-3 bg-gradient-to-br from-emerald-50 dark:from-emerald-950/20 via-white dark:via-zinc-900/40 to-zinc-50 dark:to-zinc-950 border-emerald-300 dark:border-emerald-500/20">
            <div className="p-3 w-fit rounded-sm bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              <RocketIcon size={24} />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Our Vision</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Eliminate global industrial landfill waste by building an intelligent, transparent, and financially incentivized circular economy marketplace where every kilogram of waste is processed into secondary raw materials.
            </p>
          </Card>

          <Card className="p-6 space-y-3 bg-gradient-to-br from-zinc-50 dark:from-zinc-900/40 via-emerald-50/50 dark:via-emerald-950/20 to-white dark:to-zinc-950 border-emerald-300 dark:border-emerald-500/20">
            <div className="p-3 w-fit rounded-sm bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              <ShieldKeyIcon size={24} />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Our Mission</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Empower enterprise producers with automated waste valuation, EV fleet logistics dispatch, real-time GPS telemetry, verified factory matchmaking, and instant digital green credit rewards.
            </p>
          </Card>
        </div>
      </section>

      {/* 2. Platform Ecosystem Diagram */}
      <section id="ecosystem" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">2. Interactive Platform Ecosystem</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">End-to-end data and material flow across platform participants.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-zinc-900 text-white border border-zinc-800 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-9 gap-2 text-center text-[11px] font-bold">
            {['Users', 'Listings', 'Factories', 'Pickups', 'Drivers', 'Refining', 'Rewards', 'Analytics', 'ESG Impact'].map((step) => (
              <div key={step} className="p-2 sm:p-2.5 bg-zinc-800 rounded-sm border border-zinc-700 text-emerald-400 truncate">
                {step}
              </div>
            ))}
          </div>

          <div className="p-4 bg-zinc-950 rounded-sm border border-zinc-800 text-xs space-y-2 text-zinc-300">
            <span className="text-emerald-400 font-mono font-bold block">Closed-Loop Ecosystem Cycle</span>
            <p className="leading-relaxed">
              Waste producers list raw materials → Regional recycling plants issue competitive bids → EV fleet drivers complete telemetry-tracked pickup → Plant executes 4-stage refining → Green Wallet disburses instant payouts → ESG reports generated.
            </p>
          </div>
        </Card>
      </section>

      {/* 3. Core System Modules (15 Feature Grid Cards) */}
      <section id="modules" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">3. Core System Modules</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">15 enterprise feature modules powering the ReCircle digital platform.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { title: 'Authentication', desc: 'JWT & OAuth2 security', icon: ShieldKeyIcon },
            { title: 'Producer Portal', desc: 'Listing creation & stats', icon: UserGroupIcon },
            { title: 'Factory Portal', desc: 'Shipment bidding & scale', icon: Factory01Icon },
            { title: 'Waste Listings', desc: 'Multi-image PET/Metal', icon: DatabaseIcon },
            { title: 'Pickup Stream', desc: 'Driver dispatch queue', icon: TruckIcon },
            { title: 'Live GPS Maps', desc: 'WebSocket driver stream', icon: Location01Icon },
            { title: 'Encrypted Chat', desc: 'Producer-factory messaging', icon: Comment01Icon },
            { title: 'Notifications', desc: 'Toast, FCM push, email', icon: Notification03Icon },
            { title: 'Green Wallet', desc: 'Instant cash & points', icon: Wallet02Icon },
            { title: 'ESG Analytics', desc: 'Recharts carbon reports', icon: Analytics01Icon },
            { title: 'Admin Console', desc: 'User & factory audit', icon: HierarchyIcon },
            { title: '4-Stage Refinement', desc: 'Shredding & pelletizing', icon: CleanIcon },
            { title: 'MapTiler Basemaps', desc: 'Dark & Light vector tiles', icon: Location01Icon },
            { title: 'Audit Ledger', desc: 'ISO 14064 compliance', icon: ShieldKeyIcon },
            { title: 'Automated Reports', desc: 'PDF Scope 3 certificates', icon: DatabaseIcon },
          ].map((mod, i) => (
            <Card key={i} className="p-3 sm:p-3.5 space-y-1.5 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
              <mod.icon size={18} className="text-emerald-600 dark:text-emerald-500" />
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">{mod.title}</h4>
              <p className="text-[10px] text-zinc-500 leading-tight">{mod.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Technical System Architecture */}
      <section id="architecture" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">4. Technical System Architecture</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">High-concurrency microservices stack & cloud integrations.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="space-y-3 text-xs">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-zinc-900 dark:text-white leading-tight">React 19 Frontend Client (Vite 8)</span>
              <Badge variant="outline" className="w-fit">TypeScript + Tailwind v4</Badge>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-zinc-900 dark:text-white leading-tight">FastAPI Async REST & WebSocket Gateway</span>
              <Badge variant="outline" className="w-fit">Python 3.12 + Uvicorn</Badge>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-zinc-900 dark:text-white leading-tight">PostgreSQL & Redis Cache Engine</span>
              <Badge variant="outline" className="w-fit">SQLAlchemy + Redis Sentinel</Badge>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold text-zinc-900 dark:text-white leading-tight">MapTiler Vector Tiles & Cloudinary Media CDN</span>
              <Badge variant="outline" className="w-fit">WebGL + FCM Push</Badge>
            </div>
          </div>
        </Card>
      </section>

      {/* 5. Technology Stack (Tabs) */}
      <section id="technology" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">5. Technology Stack</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Categorized component libraries and cloud infrastructure tools.</p>
        </div>

        <Tabs defaultValue="frontend" className="w-full">
          <TabsList className="bg-zinc-100 dark:bg-zinc-900 p-1 rounded-sm flex flex-wrap gap-1">
            <TabsTrigger value="frontend" className="text-xs rounded-sm flex-1 sm:flex-initial">Frontend</TabsTrigger>
            <TabsTrigger value="backend" className="text-xs rounded-sm flex-1 sm:flex-initial">Backend</TabsTrigger>
            <TabsTrigger value="database" className="text-xs rounded-sm flex-1 sm:flex-initial">Database & Storage</TabsTrigger>
            <TabsTrigger value="services" className="text-xs rounded-sm flex-1 sm:flex-initial">Cloud Services</TabsTrigger>
          </TabsList>

          <TabsContent value="frontend" className="pt-4">
            <Card className="p-4 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
              <h4 className="font-bold text-zinc-900 dark:text-white">Frontend Framework & UI Controls</h4>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">React 19, TypeScript 5.7, Tailwind CSS v4, Framer Motion 12, Shadcn UI, HugeIcons React, MapLibre GL, Recharts.</p>
            </Card>
          </TabsContent>

          <TabsContent value="backend" className="pt-4">
            <Card className="p-4 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
              <h4 className="font-bold text-zinc-900 dark:text-white">Backend Server & API Gateway</h4>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">FastAPI, Python 3.12, Uvicorn, WebSockets Async Engine, Pydantic v2, Passlib BCrypt, PyJWT.</p>
            </Card>
          </TabsContent>

          <TabsContent value="database" className="pt-4">
            <Card className="p-4 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
              <h4 className="font-bold text-zinc-900 dark:text-white">Database & In-Memory Cache</h4>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">PostgreSQL 16, SQLAlchemy 2.0 ORM, Alembic Migrations, Redis 7 In-Memory Cache & WebSocket PubSub.</p>
            </Card>
          </TabsContent>

          <TabsContent value="services" className="pt-4">
            <Card className="p-4 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
              <h4 className="font-bold text-zinc-900 dark:text-white">Cloud Infrastructure & Third-Party APIs</h4>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">MapTiler Cloud Vector Tiles, Cloudinary CDN, Firebase Cloud Messaging (FCM), SMTP Email Gateway.</p>
            </Card>
          </TabsContent>
        </Tabs>
      </section>

      {/* 6. Security Architecture */}
      <section id="security" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">6. Security Architecture</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Enterprise security controls safeguarding data and transactions.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-3 text-xs">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800">
              <span className="font-bold text-zinc-900 dark:text-white block">JWT & Role-Based Access Control (RBAC)</span>
              <span className="text-[11px] text-zinc-500 leading-relaxed">Fine-grained permissions for Producers, Factories, and Drivers.</span>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-sm border border-zinc-200 dark:border-zinc-800">
              <span className="font-bold text-zinc-900 dark:text-white block">Redis-Backed Rate Limiting</span>
              <span className="text-[11px] text-zinc-500 leading-relaxed">DDoS and brute-force protection across all REST endpoints.</span>
            </div>
          </div>
        </Card>
      </section>

      {/* 7. Sustainability Mission */}
      <section id="sustainability" className="space-y-6 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">7. Sustainability Mission & Impact Metrics</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Verified Scope 3 carbon reduction metrics.</p>
        </div>

        <Card className="p-4 sm:p-6 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 space-y-4">
          <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Monthly Waste Recycled (Tons) vs Carbon Offset</h4>
          <StatsChart data={chartData} type="area" dataKey="value" dataKey2="value2" height={260} />
        </Card>
      </section>

      {/* 8. Platform Roadmap */}
      <section id="roadmap" className="space-y-6 scroll-mt-24">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">8. Platform Roadmap (2026–2028)</h2>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Card className="p-4 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <Badge variant="outline" className="border-emerald-500 text-emerald-600 font-mono text-[10px] w-fit">2026 Q4</Badge>
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">AI Waste Categorization</h4>
            <p className="text-[11px] text-zinc-500 leading-relaxed">Computer vision model automatically classifying PET, HDPE, and metal grades from photo uploads.</p>
          </Card>
          <Card className="p-4 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <Badge variant="outline" className="border-emerald-500 text-emerald-600 font-mono text-[10px] w-fit">2027 Q2</Badge>
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">IoT Smart Scale Stream</h4>
            <p className="text-[11px] text-zinc-500 leading-relaxed">Cellular IoT scale telemetry for automatic weigh-in verification without manual entry.</p>
          </Card>
          <Card className="p-4 space-y-2 bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800">
            <Badge variant="outline" className="border-emerald-500 text-emerald-600 font-mono text-[10px] w-fit">2028 Q1</Badge>
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Carbon Credit Exchange</h4>
            <p className="text-[11px] text-zinc-500 leading-relaxed">Direct integration for corporate producers to trade Scope 3 offset credits on carbon markets.</p>
          </Card>
        </div>
      </section>

      {/* 9. Frequently Asked Questions */}
      <section id="faq" className="space-y-6 scroll-mt-24">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">9. Frequently Asked Questions</h2>
          <div className="relative max-w-md">
            <Search01Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              placeholder="Search platform questions..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        <Accordion className="w-full space-y-2">
          {filteredFaqs.map((faq, idx) => (
            <AccordionItem key={idx} className="border border-zinc-200 dark:border-zinc-800 rounded-sm bg-white dark:bg-zinc-900/60 px-4">
              <AccordionTrigger className="text-xs font-bold text-zinc-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 py-3 text-left">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pb-3">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* 10. Enterprise CTA */}
      <section id="cta" className="space-y-4 scroll-mt-24">
        <Card className="p-6 sm:p-8 bg-gradient-to-br from-emerald-950/90 via-zinc-900 to-zinc-950 text-white border border-emerald-500/30 space-y-4 rounded-sm">
          <Badge variant="outline" className="border-emerald-400 text-emerald-300 text-xs font-bold uppercase w-fit">
            Ready to Join the Circular Economy?
          </Badge>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
            Transform Your Enterprise Waste Management Operations with ReCircle
          </h3>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button size="lg" className="rounded-sm w-full sm:w-auto" onClick={() => navigate('/register')} rightIcon={<ArrowRight01Icon size={18} />}>
              Start Free Trial
            </Button>
            <Button variant="outline" size="lg" className="rounded-sm border-zinc-700 text-white hover:bg-zinc-800 w-full sm:w-auto" onClick={() => navigate('/partner-factories')}>
              Explore Factories
            </Button>
          </div>
        </Card>
      </section>
    </DocPageLayout>
  );
};
