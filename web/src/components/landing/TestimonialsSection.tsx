import React from 'react';
import { BackgroundProvider } from '../backgrounds/BackgroundProvider';
import { StarIcon } from 'hugeicons-react';

export const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      name: 'Rajesh Sharma',
      role: 'Operations Director, Apex Polymers',
      quote: 'ReCircle transformed our raw material sourcing. We receive verified plastic waste dispatches daily with zero manual phone calls.',
      initials: 'RS',
    },
    {
      name: 'Priya Sundaram',
      role: 'Sustainability Lead, CleanTech Hub',
      quote: 'The live driver tracking and instant digital wallet payouts make waste recycling effortless for our entire office complex.',
      initials: 'PS',
    },
    {
      name: 'Vikram Mehta',
      role: 'Logistics Manager, EcoPaper Ltd',
      quote: 'We expanded our factory capacity by 40% using ReCircle direct listing matches. Truly a world-class circular economy platform.',
      initials: 'VM',
    },
  ];

  return (
    <BackgroundProvider variant="mesh">
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            Loved by Recyclers & Factory Operators
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Read how ReCircle powers circular waste operations nationwide</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((item, idx) => (
            <div key={idx} className="glass-card rounded-sm p-8 space-y-6 border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 shadow-md flex flex-col justify-between">
              <div className="space-y-4">
                {/* Shadcn Rating Stars */}
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon key={star} size={16} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>

                <p className="text-xs text-zinc-700 dark:text-zinc-300 italic leading-relaxed">"{item.quote}"</p>
              </div>

              <div className="flex items-center space-x-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                {/* Shadcn UI Avatar Primitive */}
                <div className="relative flex shrink-0 overflow-hidden rounded-full w-10 h-10 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 items-center justify-center font-bold text-xs">
                  <span>{item.initials}</span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">{item.name}</h4>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </BackgroundProvider>
  );
};
