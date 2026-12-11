import React, { useState } from 'react';
import { CleanIcon, ArrowDown01Icon, ArrowUp01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';

export const RecyclingGuidelines: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const guidelines = [
    {
      title: 'Plastic Waste Recycling Protocol',
      content: 'Rinse all PET and HDPE plastic containers thoroughly. Remove caps and labels where possible. Avoid mixing contaminated food containers with clean recycling batches.',
    },
    {
      title: 'Paper & Cardboard Preparation',
      content: 'Flatten all cardboard boxes to maximize transport space. Ensure paper batches are completely dry and free of oil or grease stains.',
    },
    {
      title: 'Metals & Aluminum Can Sorting',
      content: 'Crush aluminum soda cans and separate ferrous (magnetic) iron/steel from non-ferrous metals. High reward rates apply for clean aluminum batches.',
    },
    {
      title: 'Glass Bottle Handling & Safety',
      content: 'Separate glass bottles by color (clear, amber, green). Handle with care to prevent breakage. Broken glass must be packed in thick labeled containers.',
    },
  ];

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-3">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800/80 pb-2.5">
        <CleanIcon size={18} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight uppercase font-mono">
          Official Recycling Preparation Guidelines
        </h3>
      </div>

      <div className="space-y-2">
        {guidelines.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full p-3 text-xs font-bold text-left flex items-center justify-between text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900/60 transition-colors cursor-pointer"
              >
                <span>{item.title}</span>
                {isOpen ? <ArrowUp01Icon size={14} className="text-emerald-500" /> : <ArrowDown01Icon size={14} className="text-zinc-400" />}
              </button>

              {isOpen && (
                <div className="p-3 pt-0 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-200/60 dark:border-zinc-800/60">
                  {item.content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
};
