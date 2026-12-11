import React from 'react';
import {
  DashboardCircleIcon,
  Recycle01Icon,
  Upload01Icon,
  PackageIcon,
  FactoryIcon,
  Calendar01Icon,
  Award01Icon,
  Coins01Icon,
  Notification01Icon,
  UserIcon,
  Analytics01Icon,
  ShieldKeyIcon,
} from 'hugeicons-react';

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  roles: Array<'user' | 'factory' | 'admin'>;
  badge?: string;
  keywords?: string[];
}

export interface NavGroup {
  groupTitle: string;
  roles: Array<'user' | 'factory' | 'admin'>;
  items: NavItem[];
}

export const NAVIGATION_CONFIG: NavGroup[] = [
  // USER NAVIGATION
  {
    groupTitle: 'Recycling Operations',
    roles: ['user'],
    items: [
      {
        title: 'Dashboard',
        href: '/app/dashboard',
        icon: DashboardCircleIcon,
        roles: ['user'],
        keywords: ['home', 'overview', 'kpi'],
      },
      {
        title: 'Waste Categories',
        href: '/app/recycling/categories',
        icon: Recycle01Icon,
        roles: ['user'],
        keywords: ['plastics', 'paper', 'metal', 'glass', 'e-waste'],
      },
      {
        title: 'Upload Waste',
        href: '/app/recycling/create-listing',
        icon: Upload01Icon,
        roles: ['user'],
        keywords: ['new listing', 'post waste', 'recycle'],
      },
      {
        title: 'My Listings',
        href: '/app/recycling/listings',
        icon: PackageIcon,
        roles: ['user'],
        keywords: ['my waste', 'drafts', 'published'],
      },
    ],
  },
  {
    groupTitle: 'Logistics & Pickups',
    roles: ['user'],
    items: [
      {
        title: 'Search Factories',
        href: '/app/factories',
        icon: FactoryIcon,
        roles: ['user'],
        keywords: ['find factory', 'recyclers', 'directory'],
      },
      {
        title: 'Pickup Schedule',
        href: '/app/pickups',
        icon: Calendar01Icon,
        roles: ['user'],
        keywords: ['schedule', 'pickup requests', 'driver'],
      },
    ],
  },
  {
    groupTitle: 'Rewards & Wallet',
    roles: ['user'],
    items: [
      {
        title: 'Rewards Portal',
        href: '/app/rewards/dashboard',
        icon: Award01Icon,
        roles: ['user'],
        keywords: ['eco points', 'vouchers', 'cashback'],
      },
      {
        title: 'Green Wallet',
        href: '/app/rewards/wallet',
        icon: Coins01Icon,
        roles: ['user'],
        keywords: ['balance', 'settlement', 'payout'],
      },
      {
        title: 'Transactions',
        href: '/app/rewards/transactions',
        icon: Coins01Icon,
        roles: ['user'],
        keywords: ['history', 'receipts', 'ledger'],
      },
    ],
  },

  // FACTORY NAVIGATION
  {
    groupTitle: 'Factory Command Center',
    roles: ['factory'],
    items: [
      {
        title: 'Factory Dashboard',
        href: '/factory/overview',
        icon: DashboardCircleIcon,
        roles: ['factory'],
        keywords: ['factory overview', 'operations', 'command center'],
      },
      {
        title: 'Factory Analytics',
        href: '/factory/business-intelligence',
        icon: Analytics01Icon,
        roles: ['factory'],
        keywords: ['bi', 'business intelligence', 'revenue', 'esg'],
      },
    ],
  },
  {
    groupTitle: 'Marketplace & Bids',
    roles: ['factory'],
    items: [
      {
        title: 'Available Waste',
        href: '/factory/marketplace',
        icon: PackageIcon,
        roles: ['factory'],
        keywords: ['waste marketplace', 'listings', 'procurement'],
      },
    ],
  },
  {
    groupTitle: 'Factory Operations',
    roles: ['factory'],
    items: [
      {
        title: 'Pickup Management',
        href: '/factory/pickups',
        icon: Calendar01Icon,
        roles: ['factory'],
        keywords: ['dispatch', 'drivers', 'pickups'],
      },
      {
        title: 'Factory Profile',
        href: '/factory/profile',
        icon: UserIcon,
        roles: ['factory'],
        keywords: ['profile', 'factory profile', 'facility settings'],
      },
    ],
  },

  // ADMIN NAVIGATION
  {
    groupTitle: 'Super Admin Control',
    roles: ['admin'],
    items: [
      {
        title: 'Executive Dashboard',
        href: '/admin/dashboard',
        icon: DashboardCircleIcon,
        roles: ['admin'],
        keywords: ['super admin', 'system health', 'global stats'],
      },
      {
        title: 'User & Factory Governance',
        href: '/admin/management',
        icon: ShieldKeyIcon,
        roles: ['admin'],
        keywords: ['users', 'factories', 'moderation', 'ban', 'verify'],
      },
      {
        title: 'System Audit Logs',
        href: '/admin/audit-logs',
        icon: Analytics01Icon,
        roles: ['admin'],
        keywords: ['audit', 'logs', 'telemetry', 'security'],
      },
    ],
  },

  // ACCOUNT & SETTINGS (ALWAYS AT BOTTOM)
  {
    groupTitle: 'Account & Settings',
    roles: ['user', 'factory', 'admin'],
    items: [
      {
        title: 'User Profile',
        href: '/app/account/profile',
        icon: UserIcon,
        roles: ['user'],
        keywords: ['profile', 'account', 'edit profile'],
      },
      {
        title: 'Notifications',
        href: '/app/account/notifications',
        icon: Notification01Icon,
        roles: ['user', 'factory', 'admin'],
        badge: 'New',
        keywords: ['alerts', 'messages', 'updates'],
      },
    ],
  },
];
