import React, { useState } from 'react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { CheckmarkCircle02Icon } from 'hugeicons-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';

interface StageUpdateFormProps {
  onAdvanceStage: (stage: string) => void;
  isSubmitting?: boolean;
}

export const StageUpdateForm: React.FC<StageUpdateFormProps> = ({
  onAdvanceStage,
  isSubmitting = false,
}) => {
  const [selectedStage, setSelectedStage] = useState('sorting');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdvanceStage(selectedStage);
  };

  return (
    <Card className="p-5 bg-white dark:bg-zinc-900 border border-emerald-500/30 rounded-md shadow-xs space-y-4 font-mono text-xs">
      <div className="flex items-center space-x-2 border-b border-zinc-100 dark:border-zinc-800 pb-3 text-emerald-500">
        <CheckmarkCircle02Icon size={18} />
        <h3 className="text-sm font-bold tracking-tight uppercase">
          Advance Production Processing Stage
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[10px] text-zinc-400 uppercase font-bold">Select Next Industrial Stage</label>
          <Select value={selectedStage} onValueChange={(val) => setSelectedStage(val || 'sorting')}>
            <SelectTrigger className="h-10 text-xs font-mono border-zinc-200 dark:border-zinc-800">
              <SelectValue placeholder="Select Stage" />
            </SelectTrigger>
            <SelectContent font-mono text-xs>
              <SelectItem value="sorting">Manual & Optical Sorting</SelectItem>
              <SelectItem value="washing">Industrial Washing & Decontamination</SelectItem>
              <SelectItem value="pelletizing">Shredding & Pelletizing</SelectItem>
              <SelectItem value="inspection">Final Quality Purity Inspection</SelectItem>
              <SelectItem value="completed">Complete Processing & Settle Reward</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs font-mono cursor-pointer"
        >
          <CheckmarkCircle02Icon size={16} className="mr-1.5" />
          {isSubmitting ? 'Advancing Stage...' : 'Log & Advance Stage'}
        </Button>
      </form>
    </Card>
  );
};
