import React from 'react';
import { HeroSection } from '../components/landing/HeroSection';
import { TrustLogoCloud } from '../components/landing/TrustLogoCloud';
import { ProblemSection } from '../components/landing/ProblemSection';
import { ComparisonSection } from '../components/landing/ComparisonSection';
import { FeaturesGrid } from '../components/landing/FeaturesGrid';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { PlatformShowcaseSection } from '../components/landing/PlatformShowcaseSection';
import { EnvironmentalImpactSection } from '../components/landing/EnvironmentalImpactSection';
import { MobileAppSection } from '../components/landing/MobileAppSection';
import { WhyChooseReCircleSection } from '../components/landing/WhyChooseReCircleSection';
import { TestimonialsSection } from '../components/landing/TestimonialsSection';
import { FaqSection } from '../components/landing/FaqSection';
import { CtaSection } from '../components/landing/CtaSection';
import { EnterpriseFooter } from '../components/landing/EnterpriseFooter';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white font-sans selection:bg-emerald-500 selection:text-white transition-colors duration-300">
      {/* Section 1: Hero */}
      <HeroSection />

      {/* Section 2: Trust Logo Cloud */}
      <TrustLogoCloud />

      {/* Section 3: The Problem */}
      <ProblemSection />

      {/* Section 4: Traditional vs ReCircle Comparison */}
      <ComparisonSection />

      {/* Section 5: Platform Features Grid (12 Features) */}
      <FeaturesGrid />

      {/* Section 6: 5-Step How It Works Journey */}
      <HowItWorksSection />

      {/* Section 7: Interactive Platform Showcase */}
      <PlatformShowcaseSection />

      {/* Section 9: Environmental Impact Metrics & Charts */}
      <EnvironmentalImpactSection />

      {/* Section 10: Mobile PWA Experience */}
      <MobileAppSection />

      {/* Section 11: Why Choose ReCircle */}
      <WhyChooseReCircleSection />

      {/* Section 12: Testimonials Carousel */}
      <TestimonialsSection />

      {/* Section 13: FAQ Accordion */}
      <FaqSection />

      {/* Section 14: Call to Action */}
      <CtaSection />

      {/* Section 15: Enterprise Footer */}
      <EnterpriseFooter />
    </div>
  );
};

export default LandingPage;
