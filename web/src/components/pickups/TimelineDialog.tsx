import React from 'react';
import { TimelineIcon, Clock01Icon, UserIcon } from 'hugeicons-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface TimelineDialogProps {
  isOpen: boolean;
  onClose: () => void;
  pickup: any;
}

const formatDate = (dateStr?: string | Date): string => {
  if (!dateStr) return 'Just now';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return String(dateStr);
  }
};

export const TimelineDialog: React.FC<TimelineDialogProps> = ({
  isOpen,
  onClose,
  pickup,
}) => {
  if (!pickup) return null;

  const factoryPartnerName = pickup.factory?.name || pickup.factory_name || 'Processing Partner';
  const ownerName = pickup.user?.name || 'Material Owner';
  const st = (pickup.status || 'pending').toLowerCase();

  // Dynamically generate real events based on actual DB status & history
  const events = [];

  // Step 1: Request Submission (Always present)
  events.push({
    stage: 'Pickup Request Submitted',
    timestamp: formatDate(pickup.created_at),
    actor: `Factory (${factoryPartnerName})`,
    notes: pickup.message || `Pickup request submitted for material lot #${pickup.waste_listing_id || pickup.id}.`,
  });

  // Step 2: Accepted / Confirmed (Only if status progressed)
  if (['accepted', 'scheduled', 'in_transit', 'collected', 'processing', 'completed'].includes(st)) {
    events.push({
      stage: 'Offer Accepted & Capacity Confirmed',
      timestamp: formatDate(pickup.updated_at || pickup.scheduled_date),
      actor: `Material Owner (${ownerName})`,
      notes: 'Offer accepted. Pickup schedule & logistics confirmed.',
    });
  }

  // Step 3: Driver Assignment / Scheduling (Only if driver or date exists)
  if (pickup.scheduled_date || pickup.driver_name) {
    events.push({
      stage: 'Driver Assigned & Scheduled',
      timestamp: formatDate(pickup.scheduled_date || pickup.updated_at),
      actor: pickup.driver_name ? `Driver (${pickup.driver_name})` : 'Logistics Dispatch',
      notes: pickup.vehicle_number ? `Assigned Vehicle: ${pickup.vehicle_number}` : 'Dispatched to pickup location.',
    });
  }

  // Step 4: DB Processing History Steps
  if (Array.isArray(pickup.processing_history) && pickup.processing_history.length > 0) {
    pickup.processing_history.forEach((h: any) => {
      events.push({
        stage: `Processing: ${String(h.stage).toUpperCase()}`,
        timestamp: formatDate(h.created_at),
        actor: h.operator?.name || 'Factory Operator',
        notes: h.note || `Processing stage updated to ${h.stage}`,
      });
    });
  }

  // Step 5: Completed Event
  if (st === 'completed' || pickup.completed_at) {
    events.push({
      stage: 'Recycling Completed & Rewards Credited',
      timestamp: formatDate(pickup.completed_at || pickup.updated_at),
      actor: 'Platform Escrow System',
      notes: `Material processed. Reward value credited to user wallet.`,
    });
  }

  // Step 6: Cancelled / Rejected Event
  if (st === 'cancelled' || st === 'rejected') {
    events.push({
      stage: st === 'rejected' ? 'Offer Declined' : 'Pickup Cancelled',
      timestamp: formatDate(pickup.updated_at),
      actor: 'System / User',
      notes: pickup.rejection_reason || 'Request cancelled.',
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 p-6 rounded-md font-mono text-xs space-y-4 max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center space-x-2 text-emerald-500">
            <TimelineIcon size={20} />
            <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
              LOGISTICS AUDIT TRAIL
            </Badge>
          </div>
          <DialogTitle className="text-lg font-black text-zinc-900 dark:text-white tracking-tight">
            Pickup #{pickup.id} Complete Timeline
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-500">
            Complete timestamped logistics record for recycling request.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          {events.map((ev: any, idx: number) => (
            <div key={idx} className="p-3.5 rounded-md bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-900 dark:text-white text-xs">{ev.stage}</span>
                <span className="text-[10px] text-zinc-400 font-mono flex items-center">
                  <Clock01Icon size={11} className="mr-1 text-emerald-500" /> {ev.timestamp}
                </span>
              </div>
              {ev.actor && (
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center font-medium">
                  <UserIcon size={11} className="mr-1" /> Actor: {ev.actor}
                </p>
              )}
              {ev.notes && <p className="text-[11px] text-zinc-600 dark:text-zinc-400 font-sans mt-0.5">{ev.notes}</p>}
            </div>
          ))}
        </div>

        <Button onClick={onClose} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs font-mono py-2 rounded-sm cursor-pointer mt-2">
          Close Timeline Dialog
        </Button>
      </DialogContent>
    </Dialog>
  );
};
