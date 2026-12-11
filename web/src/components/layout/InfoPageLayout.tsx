import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight01Icon,
  Sun01Icon,
  Moon02Icon,
  Home01Icon,
  CustomerSupportIcon,
} from 'hugeicons-react';
import { AppLogo } from '../common/AppLogo';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import { Footer } from '../footer/Footer';
import { useThemeStore } from '../../store/themeStore';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface InfoPageLayoutProps {
  title: string;
  subtitle: string;
  badge?: string;
  category: string;
  categoryHref?: string;
  breadcrumbs: BreadcrumbItem[];
  bgVariant?: 'mesh' | 'grid' | 'hexagon' | 'dots' | 'glow' | 'boxes' | 'analytics';
  ctaTitle?: string;
  ctaDescription?: string;
  children: React.ReactNode;
}

export const InfoPageLayout: React.FC<InfoPageLayoutProps> = ({
  title,
  subtitle,
  badge = 'Enterprise Feature',
  category,
  categoryHref,
  breadcrumbs,
  bgVariant = 'mesh',
  ctaTitle = 'Ready to Transform Your Enterprise Waste Operations?',
  ctaDescription = 'Join over 450+ verified recycling plants and corporate waste producers building the circular economy with ReCircle.',
  children,
}) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeStore();

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white font-sans transition-colors duration-300">
      {/* 1. Top Fixed Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-xl shadow-xs transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <nav className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <AppLogo size={38} animated showText showSubtitle onClick={() => navigate('/')} />
            </div>

            <div className="hidden md:flex items-center space-x-6 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <Link to="/platform" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Platform</Link>
              <Link to="/platform/features" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Features</Link>
              <Link to="/platform/how-it-works" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">How It Works</Link>
              <Link to="/partner-factories" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Factories</Link>
              <Link to="/rewards-wallet" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Rewards</Link>
              <Link to="/system-status" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Status</Link>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={toggleTheme}
                aria-label="Toggle Theme"
                className="p-2 rounded-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun01Icon className="w-4 h-4 text-amber-500" />
                ) : (
                  <Moon02Icon className="w-4 h-4 text-zinc-600" />
                )}
              </button>

              <Button variant="ghost" size="sm" className="rounded-sm" onClick={() => navigate('/login')}>
                Sign In
              </Button>
              <Button size="sm" className="rounded-sm" onClick={() => navigate('/register')} rightIcon={<ArrowRight01Icon size={14} />}>
                Get Started
              </Button>
            </div>
          </nav>
        </div>
      </header>

      {/* 2. Hero Section with Background */}
      <BackgroundProvider variant={bgVariant}>
        <section className="pt-32 pb-16 px-6 max-w-7xl mx-auto space-y-6">
          {/* Breadcrumb Bar */}
          <nav className="flex items-center space-x-2 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            <Link to="/" className="flex items-center space-x-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
              <Home01Icon size={14} />
              <span>Home</span>
            </Link>
            <span>/</span>
            {categoryHref ? (
              <Link to={categoryHref} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                {category}
              </Link>
            ) : (
              <span>{category}</span>
            )}
            {breadcrumbs.map((crumb) => (
              <React.Fragment key={crumb.label}>
                <span>/</span>
                {crumb.href ? (
                  <Link to={crumb.href} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-zinc-900 dark:text-white font-semibold">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>

          {/* Hero Content */}
          <div className="space-y-4 max-w-4xl">
            <Badge variant="success" className="text-xs py-1 px-3 uppercase tracking-wider font-bold rounded-sm">
              {badge}
            </Badge>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight"
            >
              {title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed"
            >
              {subtitle}
            </motion.p>
          </div>
        </section>
      </BackgroundProvider>

      {/* 3. Main Page Content */}
      <main className="py-12 px-6 max-w-7xl mx-auto space-y-16">
        {children}
      </main>

      {/* 4. Bottom Enterprise Call-to-Action */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <BackgroundProvider variant="glow">
          <Card className="p-8 md:p-12 rounded-sm border border-emerald-300 dark:border-emerald-500/30 bg-gradient-to-br from-emerald-50 via-white to-zinc-100 dark:from-emerald-950/40 dark:via-zinc-900/90 dark:to-zinc-950 text-zinc-900 dark:text-white shadow-xl relative overflow-hidden">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 relative z-10">
              <div className="space-y-4 max-w-2xl">
                <Badge variant="outline" className="border-emerald-500 text-emerald-700 dark:text-emerald-300 rounded-sm text-xs font-semibold uppercase tracking-wider">
                  Enterprise Circular Network
                </Badge>
                <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  {ctaTitle}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {ctaDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Button size="lg" className="rounded-sm" onClick={() => navigate('/register')} rightIcon={<ArrowRight01Icon size={18} />}>
                  Start Free Enterprise Trial
                </Button>
                <Button variant="outline" size="lg" className="rounded-sm border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => navigate('/partner-factories')} rightIcon={<CustomerSupportIcon size={18} />}>
                  Explore Verified Factories
                </Button>
              </div>
            </div>
          </Card>
        </BackgroundProvider>
      </section>

      {/* 5. Master Footer */}
      <Footer />
    </div>
  );
};
