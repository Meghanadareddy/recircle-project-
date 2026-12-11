import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight01Icon,
  Sun01Icon,
  Moon02Icon,
  Search01Icon,
  PrinterIcon,
  Menu01Icon,
  Cancel01Icon,
  File01Icon,
  Home01Icon,
} from 'hugeicons-react';
import { AppLogo } from '../common/AppLogo';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../ui/breadcrumb';
import { Footer } from '../footer/Footer';
import { useThemeStore } from '../../store/themeStore';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';

export interface TocSection {
  id: string;
  title: string;
}

export interface DocPageLayoutProps {
  title: string;
  subtitle: string;
  badge?: string;
  category?: string;
  categoryHref?: string;
  breadcrumbTitle?: string;
  version?: string;
  lastUpdated?: string;
  sections: TocSection[];
  children: React.ReactNode;
}

export const DocPageLayout: React.FC<DocPageLayoutProps> = ({
  title,
  subtitle,
  badge = 'Governance Document',
  breadcrumbTitle,
  version = 'v2.4.0',
  lastUpdated = 'August 2026',
  sections,
  children,
}) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeStore();
  const [activeSection, setActiveSection] = useState<string>(sections[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [readingProgress, setReadingProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 1. Reading Progress Bar Listener
  useEffect(() => {
    const updateProgress = () => {
      const currentScroll = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        setReadingProgress(Math.min(100, Math.max(0, (currentScroll / scrollHeight) * 100)));
      }
    };
    window.addEventListener('scroll', updateProgress);
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  // 2. Intersection Observer for TOC Active State
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -65% 0px', threshold: 0.1 }
    );

    sections.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  // 3. Filtered Sections for Search
  const filteredSections = sections.filter((sec) =>
    sec.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveSection(id);
      setMobileMenuOpen(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white font-sans transition-colors duration-300 print:bg-white print:text-black">
      {/* Reading Progress Indicator */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-zinc-200 dark:bg-zinc-800 print:hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* 1. Sticky Navigation Header */}
      <header className="fixed top-1 left-0 right-0 z-40 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl shadow-xs transition-colors duration-300 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3">
          <nav className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <AppLogo size={34} animated showText showSubtitle={false} onClick={() => navigate('/')} />
              <Badge variant="outline" className="hidden sm:inline-flex border-zinc-300 dark:border-zinc-800 text-xs font-mono">
                {version}
              </Badge>
            </div>

            <div className="hidden lg:flex items-center space-x-6 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <Link to="/platform" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Platform</Link>
              <Link to="/privacy-policy" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Privacy</Link>
              <Link to="/terms-of-service" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Terms</Link>
              <Link to="/carbon-compliance" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Carbon ESG</Link>
              <Link to="/system-status" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Status</Link>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-3">
              <button
                onClick={handlePrint}
                title="Print Document"
                className="p-2 rounded-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
              >
                <PrinterIcon size={16} />
              </button>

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

              <Button size="sm" className="rounded-sm hidden sm:inline-flex" onClick={() => navigate('/register')} rightIcon={<ArrowRight01Icon size={14} />}>
                Get Started
              </Button>

              {/* Mobile Drawer Toggle */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-sm border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
              >
                <Menu01Icon size={18} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* 2. Hero Section */}
      <BackgroundProvider variant="mesh">
        <section className="pt-28 sm:pt-32 pb-8 sm:pb-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
          {/* Official Shadcn UI Breadcrumb Navigation */}
          <Breadcrumb className="text-xs">
            <BreadcrumbList className="text-xs font-medium text-zinc-500 dark:text-zinc-400 flex-wrap">
              <BreadcrumbItem>
                <BreadcrumbLink onClick={() => navigate('/')} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer flex items-center space-x-1">
                  <Home01Icon size={14} className="text-zinc-500 dark:text-zinc-400" />
                  <span>Home</span>
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator />

              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold text-zinc-900 dark:text-white">
                  {breadcrumbTitle || title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="space-y-3 sm:space-y-4 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Badge variant="success" className="text-xs py-1 px-3 uppercase tracking-wider font-bold rounded-sm">
                {badge}
              </Badge>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                Version {version} • Last Updated {lastUpdated}
              </span>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-2xl sm:text-4xl lg:text-5xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight break-words"
            >
              {title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-xs sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed"
            >
              {subtitle}
            </motion.p>
          </div>
        </section>
      </BackgroundProvider>

      {/* 3. Main Documentation Body: Desktop Left Sticky TOC + Right Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 grid lg:grid-cols-4 gap-6 sm:gap-10">
        {/* Left Sticky Table of Contents Sidebar (Desktop) */}
        <aside className="hidden lg:block lg:col-span-1 space-y-6">
          <div className="sticky top-24 space-y-4 max-h-[calc(100vh-120px)] overflow-y-auto pr-2">
            {/* Search Filter */}
            <div className="relative">
              <Search01Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sections..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 font-mono px-2">
                On This Page ({filteredSections.length})
              </h4>
              <nav className="space-y-0.5 text-xs">
                {filteredSections.map((sec) => {
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => scrollToSection(sec.id)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-sm transition-all flex items-center justify-between cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-semibold border-l-2 border-emerald-500'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
                      }`}
                    >
                      <span className="truncate">{sec.title}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </aside>

        {/* Right Main Content Panel */}
        <main className="lg:col-span-3 space-y-8 sm:space-y-12 min-w-0">
          {children}
        </main>
      </div>

      {/* 4. Mobile Drawer Sheet for Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-80 max-w-full bg-white dark:bg-zinc-950 h-full p-6 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
                  <span className="font-bold text-sm text-zinc-900 dark:text-white flex items-center space-x-2">
                    <File01Icon size={18} className="text-emerald-500" />
                    <span>Table of Contents</span>
                  </span>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  >
                    <Cancel01Icon size={20} />
                  </button>
                </div>

                <div className="space-y-2">
                  {sections.map((sec) => (
                    <button
                      key={sec.id}
                      onClick={() => scrollToSection(sec.id)}
                      className={`w-full text-left px-3 py-2 text-xs rounded-sm transition-all cursor-pointer ${
                        activeSection === sec.id
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold border-l-2 border-emerald-500'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                      }`}
                    >
                      {sec.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                <Button className="w-full rounded-sm text-xs" onClick={() => navigate('/register')}>
                  Get Started
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Master Footer */}
      <Footer showNavigationPages={false} />
    </div>
  );
};
