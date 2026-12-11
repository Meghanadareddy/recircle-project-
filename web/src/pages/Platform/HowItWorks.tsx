import React from 'react';
import {
  UserAdd01Icon,
  Upload01Icon,
  CheckmarkCircle02Icon,
  TruckIcon,
  CleanIcon,
  Coins01Icon,
} from 'hugeicons-react';
import { InfoPageLayout } from '../../components/layout/InfoPageLayout';
import { Card } from '../../components/ui/card';

export const HowItWorks: React.FC = () => {
  const breadcrumbs = [{ label: 'How It Works' }];

  const steps = [
    {
      step: '01',
      title: 'Create Account & Role Selection',
      icon: UserAdd01Icon,
      desc: 'Register as an Enterprise Waste Producer, Individual Recycler, or Factory Processing Plant Operator in under 60 seconds.',
    },
    {
      step: '02',
      title: 'List Recyclable Waste Material',
      icon: Upload01Icon,
      desc: 'Specify material category (PET Plastic, Scrap Metal, E-Waste, Paper), estimated weight in kg, pickup address, and upload photos.',
    },
    {
      step: '03',
      title: 'Factory Matchmaking & Order Acceptance',
      icon: CheckmarkCircle02Icon,
      desc: 'Verified regional processing factories accept your listing based on material grade and offer market-competitive pricing.',
    },
    {
      step: '04',
      title: 'Logistics Stream & Live Tracking',
      icon: TruckIcon,
      desc: 'An EV logistics driver is dispatched to your location. Monitor live arrival updates and driver telemetry.',
    },
    {
      step: '05',
      title: '4-Stage Refinement & Weigh-In',
      icon: CleanIcon,
      desc: 'Materials undergo digital scale weigh-in, sorting, shredding, washing, and industrial pelletizing at the processing plant.',
    },
    {
      step: '06',
      title: 'Instant Rewards & ESG Certificate Payout',
      icon: Coins01Icon,
      desc: 'Receive immediate wallet credit, reward points, and downloadable ISO-compliant Scope 3 carbon offset certificates.',
    },
  ];

  return (
    <InfoPageLayout
      title="How ReCircle Works — 6 Simple Steps to Circular Profitability"
      subtitle="From waste generation to industrial recycling settlement — explore the complete step-by-step journey."
      category="Platform"
      categoryHref="/platform"
      breadcrumbs={breadcrumbs}
      badge="Step-by-Step Workflow"
      bgVariant="dots"
    >
      {/* Step Timeline Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {steps.map((item, idx) => (
          <Card key={idx} className="p-8 space-y-4 relative overflow-hidden bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-black text-emerald-600/40 dark:text-emerald-500/40 font-mono">{item.step}</span>
              <div className="p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/20">
                <item.icon size={24} />
              </div>
            </div>

            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{item.title}</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
          </Card>
        ))}
      </div>
    </InfoPageLayout>
  );
};
