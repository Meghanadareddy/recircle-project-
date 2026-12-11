import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLogo } from '../common/AppLogo';
import { FooterNewsletter } from './FooterNewsletter';
import { FooterNavigation } from './FooterNavigation';
import { FooterSocial } from './FooterSocial';
import { FooterBottom } from './FooterBottom';

export interface FooterProps {
  showNavigationPages?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ showNavigationPages = false }) => {
  const navigate = useNavigate();

  return (
    <footer className="bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800/80 pt-16 pb-12 px-6 transition-colors duration-300 relative z-10">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Brand Banner + Newsletter Section */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <AppLogo size={38} showText showSubtitle onClick={() => navigate('/')} />
            <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md">
              ReCircle is the leading enterprise smart waste management and circular economy platform connecting businesses with verified recycling plants.
            </p>
          </div>

          <FooterNewsletter />
        </div>

        {/* Optional Inner Navigation Pages Grid */}
        {showNavigationPages && <FooterNavigation />}

        {/* System Status & Language/Theme Controls */}
        <FooterSocial />

        {/* Bottom Copyright & Legal Links */}
        <FooterBottom />
      </div>
    </footer>
  );
};
