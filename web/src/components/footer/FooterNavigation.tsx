import React from 'react';
import { FooterSection } from './FooterSection';
import type { FooterLink } from './FooterSection';

export const FooterNavigation: React.FC = () => {
  const platformLinks: FooterLink[] = [
    { label: 'Platform Overview', href: '/platform', badge: 'v2.4' },
    { label: 'Platform Features', href: '/platform/features' },
    { label: 'How It Works', href: '/platform/how-it-works' },
    { label: 'Platform Showcase', href: '/platform/showcase', badge: 'Live' },
    { label: 'Sustainability Impact', href: '/platform/sustainability' },
  ];

  const accountLinks: FooterLink[] = [
    { label: 'Sign In', href: '/login' },
    { label: 'Register Account', href: '/register', badge: 'Free' },
    { label: 'User Dashboard', href: '/dashboard' },
    { label: 'Waste Listings', href: '/waste' },
    { label: 'Pickup Stream', href: '/pickups' },
  ];

  const partnerLinks: FooterLink[] = [
    { label: 'Partner Factories', href: '/partner-factories', badge: 'Verified' },
    { label: 'Factory Portal', href: '/factories' },
    { label: 'Processing Workflow', href: '/processing' },
    { label: 'Recycler Verification', href: '/partner-factories' },
  ];

  const rewardLinks: FooterLink[] = [
    { label: 'Rewards Wallet', href: '/rewards-wallet' },
    { label: 'Green Credits', href: '/rewards' },
    { label: 'Point Exchange', href: '/rewards-wallet' },
    { label: 'Leaderboard', href: '/rewards-wallet', badge: 'Top 100' },
  ];

  const governanceLinks: FooterLink[] = [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Service', href: '/terms-of-service' },
    { label: 'Carbon Compliance', href: '/carbon-compliance', badge: 'ESG' },
    { label: 'System Status', href: '/system-status', badge: '99.9%' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 py-4">
      <FooterSection title="Platform" links={platformLinks} />
      <FooterSection title="Account" links={accountLinks} />
      <FooterSection title="Partners" links={partnerLinks} />
      <FooterSection title="Rewards" links={rewardLinks} />
      <FooterSection title="Governance" links={governanceLinks} />
    </div>
  );
};
