import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Add01Icon,
  Search01Icon,
  TruckIcon,
  Wallet02Icon,
  Comment01Icon,
  ArrowRight01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';

export const QuickActions: React.FC = () => {
  const navigate = useNavigate();

  const actions = [
    {
      title: 'Upload Waste',
      desc: 'Submit new recyclable batch',
      icon: <Add01Icon size={20} />,
      route: '/waste',
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    },
    {
      title: 'Find Factories',
      desc: 'Discover nearby processing hubs',
      icon: <Search01Icon size={20} />,
      route: '/factories',
      color: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    },
    {
      title: 'Track Pickup',
      desc: 'Live GPS driver telemetry',
      icon: <TruckIcon size={20} />,
      route: '/processing',
      color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    },
    {
      title: 'Rewards & Wallet',
      desc: 'Redeem points & cash out ₹',
      icon: <Wallet02Icon size={20} />,
      route: '/rewards-wallet',
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    },
    {
      title: 'Messages & Chat',
      desc: 'Direct dispatch communication',
      icon: <Comment01Icon size={20} />,
      route: '/chat',
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-2.5">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight uppercase font-mono">
          Quick Workflows
        </h3>
        <span className="text-[11px] text-zinc-400 font-mono">Shortcut Panel</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {actions.map((act, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -2 }}
            onClick={() => navigate(act.route)}
            className="p-3.5 rounded-md border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-white dark:hover:bg-zinc-900 hover:border-emerald-500/40 transition-all duration-200 cursor-pointer space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <div className={`p-2 rounded-md border ${act.color}`}>
                {act.icon}
              </div>
              <ArrowRight01Icon size={14} className="text-zinc-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
            </div>

            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white group-hover:text-emerald-500 transition-colors">
                {act.title}
              </h4>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight">
                {act.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
};
