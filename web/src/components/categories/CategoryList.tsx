import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight01Icon, InformationCircleIcon, CleanIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface CategoryListProps {
  categories: any[];
  onSelectDetails: (cat: any) => void;
}

export const CategoryList: React.FC<CategoryListProps> = ({ categories, onSelectDetails }) => {
  const navigate = useNavigate();

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-sans">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 uppercase font-mono text-[10px] tracking-wider">
              <th className="py-2.5 px-3">Category Name</th>
              <th className="py-2.5 px-3">Reward Rate</th>
              <th className="py-2.5 px-3">Processing Lead Time</th>
              <th className="py-2.5 px-3">CO₂ Offset Ratio</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-medium text-zinc-900 dark:text-zinc-200">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                <td className="py-3 px-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-500 shrink-0">
                      <CleanIcon size={16} />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-zinc-900 dark:text-white text-xs">
                        {cat.name}
                      </h4>
                      <p className="text-[10px] text-zinc-400 font-mono">ID #{cat.id}</p>
                    </div>
                  </div>
                </td>

                <td className="py-3 px-3 font-mono font-bold text-amber-500">
                  {cat.reward_points_per_kg || 120} PTS / KG
                </td>

                <td className="py-3 px-3 font-mono text-zinc-500 dark:text-zinc-400">
                  ~24 Hours
                </td>

                <td className="py-3 px-3 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  12.8 KG CO₂ / KG
                </td>

                <td className="py-3 px-3 text-right">
                  <div className="flex items-center justify-end space-x-1.5">
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => onSelectDetails(cat)}
                      className="h-7 text-[11px] px-2 border-zinc-300 dark:border-zinc-700"
                    >
                      <InformationCircleIcon size={12} className="mr-1" />
                      Details
                    </Button>

                    <Button
                      size="xs"
                      onClick={() => navigate('/waste')}
                      className="h-7 text-[11px] px-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                    >
                      <span>Upload</span>
                      <ArrowRight01Icon size={12} className="ml-1" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
