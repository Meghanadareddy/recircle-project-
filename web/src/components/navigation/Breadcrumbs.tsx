import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ArrowRight01Icon, Home01Icon } from 'hugeicons-react';

const SEGMENT_LABELS: Record<string, string> = {
  app: 'Platform App',
  auth: 'Authentication',
  recycling: 'Recycling Operations',
  categories: 'Categories',
  'create-listing': 'Create Listing',
  listings: 'My Listings',
  pickups: 'Pickups & Logistics',
  'live-tracking': 'Live Driver Tracking',
  rewards: 'Rewards & Wallet',
  account: 'Account Settings',
  notifications: 'Notifications',
  profile: 'User Profile',
  factory: 'Factory Portal',
  overview: 'Executive Overview',
  marketplace: 'Waste Marketplace',
  processing: 'Waste Processing',
  'business-intelligence': 'Business Intelligence',
  admin: 'Super Admin',
  dashboard: 'Dashboard',
  management: 'Governance & Users',
};

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const formatBreadcrumb = (segment: string) => {
    if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
    if (!isNaN(Number(segment))) return `#${segment}`;
    return segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <nav aria-label="Breadcrumb" className="flex items-center space-x-1 sm:space-x-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400 min-w-0 overflow-hidden">
      <Link to="/app/dashboard" className="hover:text-emerald-500 transition-colors flex items-center shrink-0" title="Platform Home">
        <Home01Icon size={14} />
      </Link>

      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;

        // Hide intermediate path segment on mobile if pathname length > 2
        const isIntermediate = !isLast && index > 0 && pathnames.length > 2;

        return (
          <React.Fragment key={to}>
            <ArrowRight01Icon size={12} className={`text-zinc-400 dark:text-zinc-600 shrink-0 ${isIntermediate ? 'hidden sm:inline-block' : ''}`} />
            {isLast ? (
              <span className="font-bold text-zinc-900 dark:text-white truncate max-w-[110px] xs:max-w-[150px] sm:max-w-[200px] md:max-w-xs shrink-0">
                {formatBreadcrumb(value)}
              </span>
            ) : (
              <Link
                to={to}
                className={`hover:text-emerald-500 transition-colors truncate max-w-[70px] sm:max-w-[120px] shrink-0 ${
                  isIntermediate ? 'hidden sm:inline-block' : ''
                }`}
              >
                {formatBreadcrumb(value)}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
