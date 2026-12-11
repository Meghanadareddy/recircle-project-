import React, { useState } from 'react';
import { Mail01Icon, ArrowRight01Icon, CheckmarkCircle02Icon } from 'hugeicons-react';
import toast from 'react-hot-toast';
import { Button } from '../ui/button';

export const FooterNewsletter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setSubscribed(true);
    toast.success('Subscribed to ReCircle Enterprise Circular Insights!');
  };

  return (
    <div className="bg-zinc-100/80 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-sm p-6 md:p-8 relative overflow-hidden backdrop-blur-md">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
        <div className="space-y-2 max-w-md">
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-sm bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400 text-[11px] font-semibold uppercase tracking-wider">
            <Mail01Icon size={14} />
            <span>Enterprise Intelligence</span>
          </div>
          <h4 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
            Subscribe to Circular Insights & ESG Reports
          </h4>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Get monthly market analytics on industrial waste valuation, ESG compliance guides, and factory network benchmarks.
          </p>
        </div>

        <div className="w-full lg:w-auto min-w-[320px]">
          {subscribed ? (
            <div className="flex items-center space-x-3 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-sm text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <CheckmarkCircle02Icon size={20} />
              <span>You're subscribed to ReCircle Briefings. Check your inbox!</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Mail01Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="enter your work email..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-sm bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <Button type="submit" size="sm" className="rounded-sm" rightIcon={<ArrowRight01Icon size={14} />}>
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
