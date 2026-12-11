import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight01Icon, Leaf01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';

export const CtaSection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <BackgroundProvider variant="hero">
      <section className="py-24 px-6 max-w-5xl mx-auto text-center space-y-8 relative z-10">
        <div className="p-4 rounded-sm bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 w-fit mx-auto border border-emerald-300 dark:border-emerald-800/80">
          <Leaf01Icon size={32} />
        </div>

        <h2 className="text-4xl sm:text-6xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight max-w-3xl mx-auto">
          Become Part of the <span className="text-emerald-600 dark:text-emerald-400">Circular Economy</span> Today
        </h2>

        <p className="text-sm text-zinc-600 dark:text-zinc-300 max-w-xl mx-auto">
          Join thousands of waste sellers and verified recycling factories transforming environmental waste into clean energy & digital rewards.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-600 to-teal-500 rounded-sm blur-sm opacity-70 group-hover:opacity-100 transition duration-300" />
            <Button size="lg" className="relative" onClick={() => navigate('/register')} rightIcon={<ArrowRight01Icon size={18} />}>
              Create Free Account
            </Button>
          </div>
          <Button size="lg" variant="outline" onClick={() => navigate('/factories')}>
            Find Partner Factories
          </Button>
        </div>
      </section>
    </BackgroundProvider>
  );
};
