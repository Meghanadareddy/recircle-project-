import React from 'react';
import { motion } from 'framer-motion';
import { Tick01Icon } from 'hugeicons-react';

export interface StepItem {
  id: number;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ElementType;
}

interface UploadStepperProps {
  steps: StepItem[];
  currentStep: number;
  completedSteps: number[];
  onStepClick: (stepId: number) => void;
}

export const UploadStepper: React.FC<UploadStepperProps> = ({
  steps,
  currentStep,
  completedSteps,
  onStepClick,
}) => {
  const progressPercent = Math.min(100, Math.max(0, ((currentStep - 1) / (steps.length - 1)) * 100));

  return (
    <div className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm p-4 md:p-6 shadow-sm mb-6">
      {/* Top progress bar */}
      <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-sm overflow-hidden mb-6">
        <motion.div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-sm"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        />
      </div>

      {/* Stepper items grid */}
      <div className="grid grid-cols-6 gap-2 md:gap-4 relative">
        {steps.map((step) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;
          const isClickable = isCompleted || step.id < currentStep;
          const StepIcon = step.icon;

          return (
            <button
              key={step.id}
              onClick={() => isClickable && onStepClick(step.id)}
              disabled={!isClickable}
              className={`flex flex-col items-center text-center group transition-all duration-200 ${
                isClickable ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
              }`}
            >
              {/* Circle Badge */}
              <div className="relative mb-2">
                <motion.div
                  whileHover={isClickable ? { scale: 1.1 } : {}}
                  whileTap={isClickable ? { scale: 0.95 } : {}}
                  className={`w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center font-bold text-xs md:text-sm transition-all duration-200 border-2 ${
                    isCurrent
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/30 ring-4 ring-emerald-500/10 dark:ring-emerald-500/20'
                      : isCompleted
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-500'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  {isCompleted && !isCurrent ? (
                    <Tick01Icon size={18} strokeWidth={2.5} className="text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <StepIcon size={18} strokeWidth={2} />
                  )}
                </motion.div>

                {/* Step Number indicator badge */}
                <span
                  className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full text-[9px] font-mono flex items-center justify-center font-bold border ${
                    isCurrent
                      ? 'bg-emerald-600 text-white border-white dark:border-zinc-900'
                      : isCompleted
                      ? 'bg-emerald-500 text-white border-white dark:border-zinc-900'
                      : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400 border-white dark:border-zinc-900'
                  }`}
                >
                  {step.id}
                </span>
              </div>

              {/* Step Labels */}
              <span
                className={`text-[11px] md:text-xs font-semibold tracking-tight transition-colors line-clamp-1 ${
                  isCurrent
                    ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                    : isCompleted
                    ? 'text-zinc-900 dark:text-zinc-100'
                    : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                <span className="hidden sm:inline">{step.label}</span>
                <span className="sm:hidden">{step.shortLabel}</span>
              </span>

              <span className="hidden md:block text-[10px] text-zinc-400 dark:text-zinc-500 font-medium line-clamp-1 mt-0.5">
                {step.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
