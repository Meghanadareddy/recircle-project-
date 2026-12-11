import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldKeyIcon,
  CrownIcon,
  ArrowRight01Icon,
  Edit01Icon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Progress } from '../ui/progress';

interface ProfileHeroProps {
  user: any;
  wallet?: any;
}

export const ProfileHero: React.FC<ProfileHeroProps> = ({ user, wallet }) => {
  const navigate = useNavigate();
  const name = user?.full_name || user?.name || user?.email?.split('@')[0] || 'ReCircle User';
  const role = (user?.role || 'user').toUpperCase();
  const email = user?.email || 'user@recircle.org';
  const avatarUrl = user?.avatar_url || user?.avatar;

  const points = Number(wallet?.points ?? user?.reward_points ?? 0);
  const getTier = (pts: number) => {
    if (pts >= 5000) return 'DIAMOND TIER';
    if (pts >= 2000) return 'PLATINUM TIER';
    if (pts >= 500) return 'GOLD TIER';
    return 'BRONZE TIER';
  };

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('default', { month: 'short', year: 'numeric' })
    : '2026';

  // Calculate profile completion %
  const fields = [name, email, user?.phone || user?.phone_number, user?.address, avatarUrl];
  const completedFields = fields.filter(Boolean).length;
  const completionPct = Math.round((completedFields / fields.length) * 100);

  return (
    <Card className="p-6 bg-gradient-to-r from-emerald-950 via-zinc-950 to-zinc-900 border border-emerald-900/40 text-white rounded-md shadow-xl space-y-6 font-sans relative overflow-hidden">
      {/* Background Glow Mesh */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold">User Account Profile</span>
      </nav>

      {/* Hero Body */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 font-mono">
        <div className="flex items-center space-x-4">
          <Avatar className="w-20 h-20 border-2 border-emerald-500/50 shadow-xl shrink-0">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
            <AvatarFallback className="bg-emerald-500/20 text-emerald-400 font-black text-2xl">
              {name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="space-y-1.5">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <h1 className="text-2xl font-black text-white">{name}</h1>
              <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-bold flex items-center gap-1">
                <ShieldKeyIcon size={12} /> {role} VERIFIED
              </Badge>
              <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-bold flex items-center gap-1 uppercase">
                <CrownIcon size={12} /> {getTier(points)}
              </Badge>
            </div>

            <p className="text-xs text-zinc-400">{email} • Member Since {memberSince}</p>
          </div>
        </div>

        {/* Profile Completion & Actions */}
        <div className="space-y-3 min-w-[220px]">
          <div className="space-y-1 text-xs font-mono">
            <div className="flex justify-between text-[11px] text-zinc-400">
              <span>Profile Completion</span>
              <span className="font-bold text-emerald-400">{completionPct}% Complete</span>
            </div>
            <Progress value={completionPct} className="h-2 bg-zinc-800" />
          </div>

          <Button
            onClick={() => navigate('/app/account/profile/edit')}
            size="sm"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs font-mono cursor-pointer"
          >
            <Edit01Icon size={14} className="mr-1.5" /> Edit Account Settings
          </Button>
        </div>
      </div>
    </Card>
  );
};
