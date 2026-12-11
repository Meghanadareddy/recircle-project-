import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldKeyIcon, ArrowRight01Icon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Progress } from '../ui/progress';

interface EditProfileHeaderProps {
  user: any;
}

export const EditProfileHeader: React.FC<EditProfileHeaderProps> = ({ user }) => {
  const name = user?.full_name || user?.name || user?.email?.split('@')[0] || 'ReCircle User';
  const role = (user?.role || 'user').toUpperCase();
  const email = user?.email || 'user@recircle.org';
  const avatarUrl = user?.avatar_url || user?.avatar;

  const fields = [name, email, user?.phone || user?.phone_number, user?.address, avatarUrl];
  const completedFields = fields.filter(Boolean).length;
  const completionPct = Math.round((completedFields / fields.length) * 100);

  return (
    <Card className="p-6 bg-gradient-to-r from-emerald-950 via-zinc-950 to-zinc-900 border border-emerald-900/40 text-white rounded-md shadow-xl space-y-4 font-sans relative overflow-hidden">
      {/* Background Accent Blur */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <Link to="/profile" className="hover:text-emerald-400 transition-colors">
          Profile
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold">Edit Settings</span>
      </nav>

      {/* Hero Body */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10 font-mono">
        <div className="flex items-center space-x-4">
          <Avatar className="w-16 h-16 border-2 border-emerald-500/50 shadow-xl shrink-0">
            <AvatarFallback className="bg-emerald-500/20 text-emerald-400 font-black text-xl">
              {name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="space-y-1">
            <div className="flex items-center space-x-2 flex-wrap">
              <h1 className="text-xl font-black text-white">{name}</h1>
              <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                <ShieldKeyIcon size={10} className="mr-0.5" /> {role} VERIFIED
              </Badge>
            </div>
            <p className="text-xs text-zinc-400">{email}</p>
          </div>
        </div>

        <div className="space-y-1 w-full sm:w-auto min-w-[180px] text-xs font-mono">
          <div className="flex justify-between text-[11px] text-zinc-400">
            <span>Profile Completeness</span>
            <span className="font-bold text-emerald-400">{completionPct}%</span>
          </div>
          <Progress value={completionPct} className="h-2 bg-zinc-800" />
        </div>
      </div>
    </Card>
  );
};
