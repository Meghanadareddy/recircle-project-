import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight01Icon,
  Sun01Icon,
  Moon02Icon,
  PlayIcon,
  Menu01Icon,
  Cancel01Icon,
  Globe02Icon,
  ShieldKeyIcon,
} from 'hugeicons-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { AppLogo } from '../common/AppLogo';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';
import { useThemeStore } from '../../store/themeStore';

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -75;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <BackgroundProvider variant="hero">
      {/* Fine 1px Grid Lines Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-grid-pattern-light dark:bg-grid-pattern-dark opacity-10 dark:opacity-20" />

      {/* 1. Fixed Top Glassmorphic Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl shadow-xs transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3">
          <nav className="flex items-center justify-between">
            {/* Left Brand Logo */}
            <div className="flex items-center space-x-3">
              <AppLogo size={36} animated showText showSubtitle={false} onClick={() => navigate('/')} />
              <Badge variant="outline" className="hidden md:inline-flex border-zinc-300 dark:border-zinc-800 text-[10px] font-mono">
                v2.4.0
              </Badge>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-8 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <a href="#features" onClick={(e) => handleScrollTo(e, 'features')} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Features</a>
              <a href="#ecosystem" onClick={(e) => handleScrollTo(e, 'ecosystem')} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Ecosystem</a>
              <a href="#how-it-works" onClick={(e) => handleScrollTo(e, 'how-it-works')} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">How It Works</a>
              <a href="#showcase" onClick={(e) => handleScrollTo(e, 'showcase')} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Platform</a>
              <a href="#impact" onClick={(e) => handleScrollTo(e, 'impact')} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Impact</a>
              <a href="#security" onClick={(e) => handleScrollTo(e, 'security')} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Security</a>
              <a href="#faq" onClick={(e) => handleScrollTo(e, 'faq')} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">FAQ</a>
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <button
                onClick={toggleTheme}
                aria-label="Toggle Theme"
                className="p-2 rounded-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun01Icon className="w-4 h-4 text-amber-500" />
                ) : (
                  <Moon02Icon className="w-4 h-4 text-zinc-600" />
                )}
              </button>

              <Button variant="ghost" size="sm" className="rounded-sm text-xs px-2.5 sm:px-3" onClick={() => navigate('/login')}>
                Sign In
              </Button>

              <Button size="sm" className="rounded-sm text-xs hidden sm:inline-flex" onClick={() => navigate('/register')} rightIcon={<ArrowRight01Icon size={14} />}>
                Get Started
              </Button>

              {/* Mobile Drawer Sheet Button */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open Mobile Menu"
                className="lg:hidden p-2 rounded-sm border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <Menu01Icon size={18} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Drawer Navigation Sheet Modal */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
            {/* Dark Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Mobile Sheet Content Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-80 max-w-full bg-white dark:bg-zinc-950 h-full p-6 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-6">
                {/* Mobile Sheet Header */}
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
                  <div className="flex items-center space-x-2">
                    <AppLogo size={32} animated showText showSubtitle={false} onClick={() => handleNavigate('/')} />
                    <Badge variant="outline" className="text-[10px] font-mono border-zinc-300 dark:border-zinc-800">
                      v2.4.0
                    </Badge>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close Mobile Menu"
                    className="p-1.5 rounded-sm border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
                  >
                    <Cancel01Icon size={18} />
                  </button>
                </div>

                {/* Section Anchors */}
                <div className="space-y-1">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono px-2">
                    Landing Sections
                  </h4>
                  <nav className="space-y-1 text-xs">
                    {[
                      { id: 'features', label: 'Core Features' },
                      { id: 'ecosystem', label: 'Ecosystem Flow' },
                      { id: 'how-it-works', label: 'How It Works' },
                      { id: 'showcase', label: 'Platform Showcase' },
                      { id: 'impact', label: 'ESG Impact Metrics' },
                      { id: 'security', label: 'Security & Compliance' },
                      { id: 'faq', label: 'Frequently Asked Questions' },
                    ].map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => handleScrollTo(e, item.id)}
                        className="block px-3 py-2 rounded-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-medium transition-colors"
                      >
                        {item.label}
                      </a>
                    ))}
                  </nav>
                </div>

                {/* Enterprise Pages Links */}
                <div className="space-y-1 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono px-2">
                    Enterprise Portals
                  </h4>
                  <nav className="space-y-1 text-xs">
                    {[
                      { path: '/platform', label: 'Platform Architecture', icon: Globe02Icon },
                      { path: '/privacy-policy', label: 'Privacy Policy', icon: ShieldKeyIcon },
                      { path: '/terms-of-service', label: 'Terms of Service', icon: ShieldKeyIcon },
                      { path: '/carbon-compliance', label: 'Carbon ESG Governance', icon: Globe02Icon },
                      { path: '/system-status', label: 'System Status & Telemetry', icon: Globe02Icon },
                    ].map((pg) => (
                      <button
                        key={pg.path}
                        onClick={() => handleNavigate(pg.path)}
                        className="w-full text-left flex items-center space-x-2.5 px-3 py-2 rounded-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                      >
                        <pg.icon size={14} className="text-emerald-500" />
                        <span>{pg.label}</span>
                      </button>
                    ))}
                  </nav>
                </div>
              </div>

              {/* Drawer Bottom Actions */}
              <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
                <Button variant="outline" className="w-full rounded-sm text-xs" onClick={() => handleNavigate('/login')}>
                  Sign In
                </Button>
                <Button className="w-full rounded-sm text-xs" onClick={() => handleNavigate('/register')} rightIcon={<ArrowRight01Icon size={14} />}>
                  Get Started Free
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Enterprise Hero Content */}
      <section className="relative pt-36 pb-20 px-6 max-w-7xl mx-auto space-y-12 text-center z-10">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Top Pill Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 py-1.5 px-4 rounded-sm bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-300 text-xs font-semibold tracking-wide backdrop-blur-md"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Next-Gen Enterprise Smart Waste & Circular Infrastructure</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black text-zinc-900 dark:text-white tracking-tight leading-[1.1]"
          >
            Transforming Global Waste into <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400">Digital Value</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base sm:text-xl text-zinc-600 dark:text-zinc-300 max-w-3xl leading-relaxed mx-auto"
          >
            ReCircle connects enterprise waste producers directly with verified recycling plants using real-time dispatch telemetry, automated scale weigh-ins, and instant green credit payouts.
          </motion.p>

          {/* Action CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-4 pt-2"
          >
            <Button size="lg" className="rounded-sm px-8" onClick={() => navigate('/register')} rightIcon={<ArrowRight01Icon size={18} />}>
              Start Free Trial
            </Button>
            <Button variant="outline" size="lg" className="rounded-sm border-zinc-300 dark:border-zinc-800" onClick={() => navigate('/platform')} leftIcon={<PlayIcon size={18} />}>
              Explore Platform
            </Button>
          </motion.div>
        </div>
      </section>
    </BackgroundProvider>
  );
};
