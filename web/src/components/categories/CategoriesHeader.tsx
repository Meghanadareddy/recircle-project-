import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Add01Icon,
  FactoryIcon,
  Leaf01Icon,
} from 'hugeicons-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

export const CategoriesHeader: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative overflow-hidden rounded-md bg-gradient-to-r from-zinc-900 via-zinc-900 to-emerald-950 text-white p-6 sm:p-8 border border-zinc-800/80 shadow-xl">
      {/* Background Ambient Lighting */}
      <div className="absolute inset-0 bg-grid-pattern-dark opacity-15 pointer-events-none" />
      <div className="absolute -right-20 -top-20 w-[400px] h-[400px] bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left Header Title */}
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-mono rounded-md">
              <Leaf01Icon size={12} className="mr-1 inline-block" />
              ECO RECYCLING STANDARDS
            </Badge>
            <Badge variant="outline" className="border-teal-500/30 bg-teal-500/10 text-teal-300 text-xs font-mono rounded-md">
              VERIFIED MATERIAL MATRIX
            </Badge>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-2">
              Recyclable <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Waste Categories</span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Explore supported recyclable materials, reward point schedules, processing specifications, and environmental impact metrics.
            </p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            size="sm"
            onClick={() => navigate('/waste')}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md border-0"
            leftIcon={<Add01Icon size={16} />}
          >
            Upload Waste Batch
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/factories')}
            className="border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold"
            leftIcon={<FactoryIcon size={16} />}
          >
            Factory Search
          </Button>
        </div>
      </div>
    </div>
  );
};
