import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldKeyIcon, ArrowLeft01Icon, DashboardCircleIcon, Home01Icon } from 'hugeicons-react';
import { Button } from '../components/ui/button';
import { useAuthStore } from '../store/authStore';

export const Unauthorized: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'factory') return '/factory/dashboard';
    return '/dashboard';
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 font-mono relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full text-center space-y-6 relative z-10 p-8 rounded-xl bg-zinc-900/60 border border-zinc-800 backdrop-blur-xl shadow-2xl">
        <div className="w-20 h-20 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto border border-red-500/30">
          <ShieldKeyIcon size={40} />
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-black text-red-500 tracking-tight">403</h1>
          <h2 className="text-lg font-bold text-white uppercase tracking-wide">Access Denied</h2>
          <p className="text-xs text-zinc-400 font-sans leading-relaxed">
            You do not have the required role permissions (Current Role: <strong className="text-emerald-400">{user?.role || 'Guest'}</strong>) to access this administrative resource.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            size="sm"
            className="w-full sm:w-auto border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs font-mono cursor-pointer"
          >
            <ArrowLeft01Icon size={14} className="mr-1.5" /> Go Back
          </Button>

          <Link to={getDashboardPath()} className="w-full sm:w-auto">
            <Button
              size="sm"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono cursor-pointer"
            >
              <DashboardCircleIcon size={14} className="mr-1.5" /> Go to Dashboard
            </Button>
          </Link>

          <Link to="/" className="w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              className="w-full border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs font-mono cursor-pointer"
            >
              <Home01Icon size={14} className="mr-1.5" /> Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
