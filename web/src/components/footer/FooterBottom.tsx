import React from 'react';
import { Link } from 'react-router-dom';

export const FooterBottom: React.FC = () => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4 text-xs text-zinc-500 dark:text-zinc-400 text-center md:text-left pb-12 sm:pb-0">
      <div>
        © {new Date().getFullYear()} ReCircle Inc. All rights reserved. Enterprise Circular Economy Platform.
      </div>
      <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2">
        <Link to="/privacy-policy" className="hover:text-zinc-900 dark:hover:text-white transition-colors whitespace-nowrap">
          Privacy Policy
        </Link>
        <Link to="/terms-of-service" className="hover:text-zinc-900 dark:hover:text-white transition-colors whitespace-nowrap">
          Terms of Service
        </Link>
        <Link to="/carbon-compliance" className="hover:text-zinc-900 dark:hover:text-white transition-colors whitespace-nowrap">
          Carbon Governance
        </Link>
        <span className="font-mono text-[11px] px-2 py-0.5 rounded-sm bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 whitespace-nowrap">
          v2.4.0-enterprise
        </span>
      </div>
    </div>
  );
};
