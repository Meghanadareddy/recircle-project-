import React from 'react';
import { Link } from 'react-router-dom';
import {
  Notification01Icon,
  CheckmarkCircle02Icon,
  ArrowRight01Icon,
  ShieldKeyIcon,
} from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface NotificationHeroProps {
  unreadCount: number;
  onMarkAllRead: () => void;
  isMarkingAll?: boolean;
}

export const NotificationHero: React.FC<NotificationHeroProps> = ({
  unreadCount,
  onMarkAllRead,
  isMarkingAll = false,
}) => {
  return (
    <Card className="p-6 bg-gradient-to-r from-zinc-950 via-zinc-900 to-emerald-950 border border-zinc-800 text-white rounded-md shadow-xl space-y-4 font-sans relative overflow-hidden">
      {/* Background Mesh Accent */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-400 relative z-10">
        <Link to="/dashboard" className="hover:text-emerald-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-500" />
        <span className="text-white font-bold">Notification Activity Inbox</span>
      </nav>

      {/* Header Body */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10 font-mono">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              ENTERPRISE ACTIVITY CENTER
            </h1>
            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-bold flex items-center gap-1">
              <ShieldKeyIcon size={12} /> REAL-TIME AGENT INBOX
            </Badge>
          </div>

          <p className="text-xs text-zinc-400 flex items-center flex-wrap gap-3">
            <span className="flex items-center text-emerald-400 font-bold">
              <Notification01Icon size={14} className="mr-1" />
              {unreadCount} Unread Alerts
            </span>
            <span>•</span>
            <span className="flex items-center text-purple-400 font-bold">
              Automated Event Dispatcher Live
            </span>
          </p>
        </div>

        {/* Action Button */}
        {unreadCount > 0 && (
          <Button
            onClick={onMarkAllRead}
            disabled={isMarkingAll}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black cursor-pointer shadow-md text-xs font-mono"
          >
            <CheckmarkCircle02Icon size={14} className="mr-1.5" /> Mark All as Read
          </Button>
        )}
      </div>
    </Card>
  );
};
