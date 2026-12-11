import React from 'react';
import { ErrorBoundary as ReactErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { AlertCircleIcon, RefreshIcon, Home01Icon } from 'hugeicons-react';
import { Button } from '../ui/button';
import { AppLogo } from './AppLogo';
import { Badge } from '../ui/badge';

const ErrorFallback: React.FC<FallbackProps> = ({ error, resetErrorBoundary }) => {
  return (
    <div className="min-h-screen w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white flex flex-col items-center justify-center p-4 sm:p-6 text-center relative overflow-hidden font-sans select-none">
      {/* 1. Background Grid Pattern & Ambient Glow Overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-red-500/10 via-amber-500/5 to-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-grid-pattern-light dark:bg-grid-pattern-dark opacity-20" />
      </div>

      {/* 2. Glassmorphism Error Card Container */}
      <div className="relative z-10 w-full max-w-[480px] bg-white dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-md p-6 sm:p-8 shadow-2xl space-y-6 text-zinc-900 dark:text-white mx-auto my-auto">
        {/* Top App Logo & Badge */}
        <div className="space-y-3 flex flex-col items-center">
          <AppLogo size={42} animated showText={false} />
          <Badge variant="outline" className="border-red-500/30 bg-red-500/10 text-red-500 dark:text-red-400 text-[10px] font-mono tracking-wider rounded-md">
            APPLICATION ERROR DETECTED
          </Badge>
        </div>

        {/* Animated Warning Icon */}
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center mx-auto shadow-md">
          <AlertCircleIcon size={32} className="animate-pulse" />
        </div>

        {/* Error Message Header & Trace */}
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
            Something Went Wrong
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto font-mono bg-zinc-100 dark:bg-zinc-950 p-3 rounded-md border border-zinc-200 dark:border-zinc-800/80 break-words text-left">
            {error instanceof Error ? error.message : 'An unexpected exception occurred during component render.'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            size="sm"
            onClick={resetErrorBoundary}
            className="w-full sm:w-auto px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
            leftIcon={<RefreshIcon size={16} />}
          >
            Reload Component
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => (window.location.href = '/dashboard')}
            className="w-full sm:w-auto px-4 border-zinc-300 dark:border-zinc-700 text-xs font-semibold"
            leftIcon={<Home01Icon size={16} />}
          >
            Return to Dashboard
          </Button>
        </div>

        {/* Telemetry Footnote */}
        <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono border-t border-zinc-100 dark:border-zinc-800/80 pt-3">
          ReCircle Client Telemetry • Error Boundary Active
        </p>
      </div>
    </div>
  );
};

export const ErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ReactErrorBoundary FallbackComponent={ErrorFallback}>
      {children}
    </ReactErrorBoundary>
  );
};
