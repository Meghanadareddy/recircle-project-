import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  CheckmarkCircle02Icon,
  SparklesIcon,
  Recycle01Icon,
  Add01Icon,
  DashboardSquare01Icon,
} from 'hugeicons-react';

interface SubmissionSuccessProps {
  listingId: number;
  title?: string;
  categoryName: string;
  weightKg: number;
  unit: string;
  estimatedPoints: number;
  onUploadAnother: () => void;
}

export const SubmissionSuccess: React.FC<SubmissionSuccessProps> = ({
  listingId,
  categoryName,
  weightKg,
  unit,
  estimatedPoints,
  onUploadAnother,
}) => {
  const navigate = useNavigate();
  const referenceId = `#LST-${listingId.toString().padStart(5, '0')}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="max-w-xl mx-auto p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm shadow-xl text-center space-y-6"
    >
      {/* Animated Check Badge */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
        className="w-20 h-20 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/30 ring-8 ring-emerald-500/15"
      >
        <CheckmarkCircle02Icon size={44} strokeWidth={2} />
      </motion.div>

      <div>
        <span className="text-xs font-mono font-bold px-3 py-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 rounded-sm">
          Reference ID: {referenceId}
        </span>

        <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight mt-3">
          Waste Listing Created Successfully!
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Your listing is now live in the ReCircle marketplace. Verified recycling drivers & factories have been notified.
        </p>
      </div>

      {/* Reward Points Box */}
      <div className="p-5 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-emerald-500/10 border border-emerald-200 dark:border-emerald-800/60 rounded-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-emerald-500 text-white flex items-center justify-center shadow-sm">
            <SparklesIcon size={20} />
          </div>
          <div className="text-left">
            <span className="text-[10px] uppercase font-mono font-bold text-zinc-400 dark:text-zinc-500">
              Pending Rewards
            </span>
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
              +{estimatedPoints.toLocaleString()} PTS
            </div>
          </div>
        </div>

        <div className="text-right text-xs font-mono text-zinc-600 dark:text-zinc-300 font-bold">
          {weightKg} {unit} • {categoryName}
        </div>
      </div>

      {/* Next Steps Timeline */}
      <div className="text-left pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
        <span className="text-[10px] uppercase font-mono font-bold text-zinc-400 dark:text-zinc-500">
          Automated Next Steps:
        </span>

        <div className="grid grid-cols-1 gap-2.5">
          <div className="flex items-center gap-3 p-2.5 rounded-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 text-xs">
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-white text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <div>
              <span className="font-bold text-zinc-900 dark:text-white block">AI & Dispatch Verification</span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Matches closest eco-fleet driver within 5 km radius.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 text-xs">
            <span className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <div>
              <span className="font-bold text-zinc-900 dark:text-white block">Doorstep Pickup & Scale Audit</span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Driver weighs materials using calibrated IoT digital scale.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-sm bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 text-xs">
            <span className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <div>
              <span className="font-bold text-zinc-900 dark:text-white block">Instant Reward Credit</span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Reward points automatically deposited to your ReCircle wallet upon completion.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => navigate('/waste')}
          className="w-full sm:w-auto px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-sm text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Recycle01Icon size={16} />
          View All Listings
        </button>

        <button
          type="button"
          onClick={onUploadAnother}
          className="w-full sm:w-auto px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-sm text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Add01Icon size={16} />
          Upload Another Listing
        </button>

        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="w-full sm:w-auto px-5 py-2.5 bg-zinc-900 dark:bg-zinc-100 hover:bg-black dark:hover:bg-white text-white dark:text-zinc-900 rounded-sm text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <DashboardSquare01Icon size={16} />
          Dashboard
        </button>
      </div>
    </motion.div>
  );
};
