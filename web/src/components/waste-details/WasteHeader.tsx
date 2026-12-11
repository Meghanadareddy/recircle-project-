import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight01Icon,
  PencilEdit02Icon,
  Upload01Icon,
  Comment01Icon,
  Download01Icon,
  DeliveryTruck01Icon,
  MoreVerticalIcon,
  Tick02Icon,
  Clock01Icon,
  Shield02Icon,
} from 'hugeicons-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

interface WasteHeaderProps {
  listing: any;
  onEdit?: () => void;
  onUpload?: () => void;
  onTrack?: () => void;
  onCancel?: () => void;
  onDownload?: () => void;
}

export const WasteHeader: React.FC<WasteHeaderProps> = ({
  listing,
  onEdit,
  onUpload,
  onTrack,
  onCancel,
  onDownload,
}) => {
  const navigate = useNavigate();

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold px-2.5 py-0.5"><Tick02Icon size={14} className="mr-1 inline" /> Completed</Badge>;
      case 'in_transit':
      case 'scheduled':
        return <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/30 text-xs font-mono font-bold px-2.5 py-0.5"><DeliveryTruck01Icon size={14} className="mr-1 inline" /> In Logistics</Badge>;
      case 'requested':
      case 'accepted':
        return <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-mono font-bold px-2.5 py-0.5"><Clock01Icon size={14} className="mr-1 inline" /> {status.toUpperCase()}</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-mono font-bold px-2.5 py-0.5">Cancelled</Badge>;
      default:
        return <Badge variant="outline" className="border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-mono font-bold px-2.5 py-0.5">Draft / Published</Badge>;
    }
  };

  const createdDateStr = listing?.created_at
    ? new Date(listing.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Recently';

  const categoryName = listing?.category?.name || listing?.category_name || 'Recyclable Waste';

  return (
    <div className="space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center space-x-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
        <Link to="/dashboard" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
          Dashboard
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-400" />
        <Link to="/my-waste" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
          My Listings
        </Link>
        <ArrowRight01Icon size={12} className="text-zinc-400" />
        <span className="text-zinc-900 dark:text-white font-bold truncate max-w-xs">
          {listing?.title || `Listing #${listing?.id}`}
        </span>
      </nav>

      {/* Main Header Title & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Info */}
        <div className="space-y-2">
          <div className="flex items-center flex-wrap gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              {listing?.title}
            </h1>
            {getStatusBadge(listing?.status)}
          </div>

          {/* Meta Sub-row */}
          <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400 font-mono">
            <span>
              ID: <strong className="text-zinc-900 dark:text-zinc-200">#{listing?.id}</strong>
            </span>
            <span>•</span>
            <span>
              Category: <strong className="text-emerald-600 dark:text-emerald-400">{categoryName}</strong>
            </span>
            <span>•</span>
            <span>
              Submitted: <strong className="text-zinc-900 dark:text-zinc-200">{createdDateStr}</strong>
            </span>
            <span>•</span>
            <span className="flex items-center text-emerald-600 dark:text-emerald-400 font-semibold">
              <Shield02Icon size={13} className="mr-1 inline" /> Verified Lister
            </span>
          </div>
        </div>

        {/* Right CTA Actions */}
        <div className="flex items-center space-x-2 flex-wrap sm:flex-nowrap">
          {onUpload && (
            <Button
              onClick={onUpload}
              variant="outline"
              size="sm"
              className="border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold font-mono cursor-pointer"
            >
              <Upload01Icon size={14} className="mr-1.5" /> Upload Photos
            </Button>
          )}

          {onTrack && (
            <Button
              onClick={onTrack}
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono shadow-xs cursor-pointer"
            >
              <DeliveryTruck01Icon size={14} className="mr-1.5" /> Track Logistics
            </Button>
          )}

          <Button
            onClick={() => navigate('/chat')}
            variant="outline"
            size="sm"
            className="border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold font-mono cursor-pointer"
          >
            <Comment01Icon size={14} className="mr-1.5" /> Live Chat
          </Button>

          {/* More Actions Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="p-2 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <MoreVerticalIcon size={16} />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-48 text-xs font-semibold">
              {onEdit && (
                <DropdownMenuItem onClick={onEdit} className="cursor-pointer">
                  <PencilEdit02Icon size={14} className="mr-2 text-zinc-500" /> Edit Details
                </DropdownMenuItem>
              )}
              {onDownload && (
                <DropdownMenuItem onClick={onDownload} className="cursor-pointer">
                  <Download01Icon size={14} className="mr-2 text-zinc-500" /> Download PDF Receipt
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {onCancel && listing?.status !== 'completed' && listing?.status !== 'cancelled' && (
                <DropdownMenuItem onClick={onCancel} className="text-red-600 dark:text-red-400 cursor-pointer">
                  Cancel Listing
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};
