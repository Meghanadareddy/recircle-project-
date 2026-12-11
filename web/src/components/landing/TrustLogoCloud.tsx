import React from 'react';
import { motion } from 'framer-motion';

export const TrustLogoCloud: React.FC = () => {
  const principles = [
    'REDUCE — Waste Generation Prevention',
    'REUSE — Product Lifecycle Extension',
    'RECYCLE — Closed-Loop Processing',
    'RECOVER — Energy & Resource Harvesting',
    'REDESIGN — Sustainable Circular Innovation',
    'REMANUFACTURE — Industrial Upcycling',
    'RENEW — Restoring Natural Ecosystems',
    'REFUSE — Zero Single-Use Non-Recyclables',
  ];

  return (
    <section className="py-12 border-y border-zinc-200 dark:border-zinc-900 bg-zinc-100/60 dark:bg-zinc-950/60 overflow-hidden transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 text-center space-y-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Guided by the Core Circular Economy & Recycling Principles
        </p>

        <div className="flex overflow-hidden select-none [mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 30, ease: 'linear', repeat: Infinity }}
            className="flex shrink-0 items-center space-x-12"
          >
            {[...principles, ...principles].map((item, idx) => (
              <span
                key={idx}
                className="text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-white transition-colors whitespace-nowrap tracking-wider uppercase flex items-center space-x-2"
              >
                <span className="text-emerald-500 mr-2">♻</span> {item}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
