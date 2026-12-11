import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logout01Icon, Settings02Icon, UserCircleIcon, SparklesIcon } from 'hugeicons-react';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'react-hot-toast';

interface SidebarFooterProps {
  isCollapsed: boolean;
}

export const SidebarFooter: React.FC<SidebarFooterProps> = ({ isCollapsed }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully.');
      navigate('/auth/sign-in');
    } catch {
      toast.error('Logout failed.');
    }
  };

  const displayName = typeof user?.full_name === 'string'
    ? user.full_name
    : (typeof user?.name === 'string' ? user.name : 'Enterprise User');
  const displayEmail = typeof user?.email === 'string' ? user.email : 'user@recircle.org';
  const displayRole = typeof user?.role === 'string' ? user.role.toUpperCase() : 'USER';
  const rewardPoints = typeof user?.reward_points === 'number' ? user.reward_points : 0;
  const avatar = typeof user?.avatar === 'string' ? user.avatar : (typeof user?.avatar_url === 'string' ? user.avatar_url : undefined);

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'U';

  if (isCollapsed) {
    return (
      <div className="p-2 border-t border-zinc-200 dark:border-zinc-800 font-mono flex flex-col items-center justify-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => navigate('/app/account/profile')}
          className="relative w-9 h-9 rounded-md bg-emerald-500 text-white font-mono font-bold text-xs flex items-center justify-center shadow-xs hover:ring-2 hover:ring-emerald-500/50 transition-all cursor-pointer shrink-0"
          title={`${displayName} (${displayEmail})`}
        >
          {avatar ? (
            <img src={avatar} alt={displayName} className="w-full h-full rounded-md object-cover" />
          ) : (
            initials
          )}
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900" />
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="w-8 h-8 rounded-md flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer shrink-0"
          title="Logout"
        >
          <Logout01Icon size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="p-2.5 border-t border-zinc-200 dark:border-zinc-800 font-sans shrink-0 bg-zinc-50/50 dark:bg-zinc-950/50">
      <div className="p-2.5 bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xs space-y-2 transition-all hover:border-emerald-500/30">
        {/* Top Row: Avatar, Name, Email, Settings */}
        <div className="flex items-center gap-2">
          <div className="relative shrink-0">
            {avatar ? (
              <img
                src={avatar}
                alt={displayName}
                className="w-8 h-8 rounded-md object-cover ring-2 ring-emerald-500/20"
              />
            ) : (
              <div className="w-8 h-8 rounded-md bg-emerald-500 text-white font-mono font-bold text-xs flex items-center justify-center shadow-xs">
                {initials}
              </div>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900 animate-pulse" />
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate tracking-tight">
              {displayName}
            </h4>
            <p className="text-[10px] text-zinc-400 font-mono truncate">{displayRole}</p>
          </div>

          <Link
            to="/app/account/profile/edit"
            className="p-1 rounded text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Account Settings"
          >
            <Settings02Icon size={14} />
          </Link>
        </div>

        {/* Points Pill */}
        {user && (
          <div className="flex items-center justify-between text-[10px] px-2 py-1 bg-emerald-50 dark:bg-emerald-950/60 rounded text-emerald-700 dark:text-emerald-300 font-mono font-bold border border-emerald-500/20">
            <span className="flex items-center gap-1">
              <SparklesIcon size={12} className="text-emerald-500" />
              Points:
            </span>
            <span>+{rewardPoints.toLocaleString()} PTS</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-1.5 border-t border-zinc-100 dark:border-zinc-800 text-[11px] font-mono">
          <Link
            to="/app/account/profile"
            className="text-zinc-500 dark:text-zinc-400 hover:text-emerald-500 dark:hover:text-emerald-400 font-semibold transition-colors flex items-center gap-1"
          >
            <UserCircleIcon size={14} /> Profile
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="text-red-500 hover:text-red-600 dark:hover:text-red-400 font-semibold transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Logout01Icon size={14} /> Logout
          </button>
        </div>
      </div>
    </div>
  );
};
