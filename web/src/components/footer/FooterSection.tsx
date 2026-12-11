import React from 'react';
import { Link } from 'react-router-dom';

export interface FooterLink {
  label: string;
  href: string;
  badge?: string;
  isExternal?: boolean;
}

export interface FooterSectionProps {
  title: string;
  links: FooterLink[];
}

export const FooterSection: React.FC<FooterSectionProps> = ({ title, links }) => {
  return (
    <div className="flex flex-col space-y-3">
      <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
        {title}
      </h3>
      <ul className="space-y-2 text-xs">
        {links.map((link) => {
          const isInternal = link.href.startsWith('/');
          return (
            <li key={link.label}>
              {isInternal ? (
                <Link
                  to={link.href}
                  className="group inline-flex items-center space-x-2 text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-sm bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                      {link.badge}
                    </span>
                  )}
                </Link>
              ) : (
                <a
                  href={link.href}
                  target={link.isExternal ? '_blank' : undefined}
                  rel={link.isExternal ? 'noopener noreferrer' : undefined}
                  className="group inline-flex items-center space-x-2 text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-sm bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                      {link.badge}
                    </span>
                  )}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
