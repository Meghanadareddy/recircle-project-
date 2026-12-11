import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { CheckmarkCircle02Icon, Calendar01Icon, UserAdd01Icon, UserIcon } from 'hugeicons-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Calendar } from '../../ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../ui/dialog';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { useMyDrivers, useAddDriver } from '../../../hooks/useFactory';
import { toast } from 'react-hot-toast';

interface AcceptPickupFormProps {
  onAccept: (payload: any) => void;
  isSubmitting?: boolean;
}

export const AcceptPickupForm: React.FC<AcceptPickupFormProps> = ({
  onAccept,
  isSubmitting = false,
}) => {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const [scheduledDate, setScheduledDate] = useState(todayStr);
  const [driverId, setDriverId] = useState<string>('');

  // Add Driver Modal State
  const [isAddDriverOpen, setIsAddDriverOpen] = useState(false);
  const [newDriverName, setNewDriverName] = useState('');
  const [newDriverPhone, setNewDriverPhone] = useState('');
  const [newVehicleNumber, setNewVehicleNumber] = useState('');
  const [newVehicleType, setNewVehicleType] = useState('1.5T Truck');

  const { data: drivers = [], isLoading: isLoadingDrivers } = useMyDrivers();
  const addDriverMutation = useAddDriver();

  useEffect(() => {
    if (drivers.length > 0 && !driverId) {
      setDriverId(String(drivers[0].id));
    }
  }, [drivers, driverId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validDriverId = driverId && driverId !== 'none' ? driverId : undefined;
    onAccept({
      scheduled_date: scheduledDate,
      driver_id: validDriverId,
      driver_name: validDriverId ? undefined : 'Ramesh Kumar',
      driver_phone: validDriverId ? undefined : '+91 98765 43210',
      vehicle_number: validDriverId ? undefined : 'KA-01-ME-1234',
    });
  };

  const handleAddDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDriverName.trim() || !newDriverPhone.trim() || !newVehicleNumber.trim()) {
      toast.error('Please fill in driver name, phone and vehicle number.');
      return;
    }

    addDriverMutation.mutate(
      {
        name: newDriverName.trim(),
        phone: newDriverPhone.trim(),
        vehicle_number: newVehicleNumber.trim(),
        vehicle_type: newVehicleType.trim(),
      },
      {
        onSuccess: (newDriver) => {
          toast.success(`Driver "${newDriverName}" registered successfully!`);
          setDriverId(String(newDriver.id));
          setIsAddDriverOpen(false);
          setNewDriverName('');
          setNewDriverPhone('');
          setNewVehicleNumber('');
        },
        onError: () => {
          toast.error('Failed to add new driver.');
        },
      }
    );
  };

  return (
    <>
      <Card className="p-5 bg-white dark:bg-zinc-900 border border-emerald-500/30 rounded-md shadow-xs space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3 text-emerald-500">
          <div className="flex items-center space-x-2">
            <CheckmarkCircle02Icon size={18} />
            <h3 className="text-sm font-bold tracking-tight uppercase">
              Pickup Request Approval Workflow
            </h3>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAddDriverOpen(true)}
            className="text-[10px] font-mono h-7 px-2.5 border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10 cursor-pointer flex items-center gap-1"
          >
            <UserAdd01Icon size={12} />
            <span>Add Driver</span>
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Scheduled Date Picker */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400 uppercase font-bold flex items-center">
                <Calendar01Icon size={12} className="mr-1 text-emerald-500" /> Scheduled Date
              </label>
              <Popover>
                <PopoverTrigger className="w-full h-10 flex items-center justify-between px-3 text-xs font-mono bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-sm text-zinc-900 dark:text-white cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
                  <span>
                    {scheduledDate
                      ? format(new Date(scheduledDate + 'T00:00:00'), 'dd-MM-yyyy')
                      : 'Select Date'}
                  </span>
                  <Calendar01Icon size={14} className="text-zinc-400 shrink-0" />
                </PopoverTrigger>
                <PopoverContent className="p-0 w-auto rounded-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl" align="start">
                  <Calendar
                    mode="single"
                    selected={scheduledDate ? new Date(scheduledDate + 'T00:00:00') : undefined}
                    onSelect={(date) => {
                      if (date) {
                        setScheduledDate(format(date, 'yyyy-MM-dd'));
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* 2. Driver Selection Dropdown */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] text-zinc-400 uppercase font-bold flex items-center">
                  <UserIcon size={12} className="mr-1 text-emerald-500" /> Assign Logistics Driver
                </label>
              </div>

              <Select value={driverId} onValueChange={(val) => setDriverId(val || '')}>
                <SelectTrigger className="h-10 text-xs font-mono border-zinc-200 dark:border-zinc-800">
                  <SelectValue placeholder={isLoadingDrivers ? 'Loading drivers...' : 'Select Driver'} />
                </SelectTrigger>
                <SelectContent font-mono text-xs>
                  {drivers.map((d: any) => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.name} ({d.vehicle_number} - {d.vehicle_type || 'Truck'})
                    </SelectItem>
                  ))}
                  {drivers.length === 0 && (
                    <SelectItem value="none" disabled>
                      No registered drivers available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs font-mono cursor-pointer"
          >
            <CheckmarkCircle02Icon size={16} className="mr-1.5" />
            {isSubmitting ? 'Confirming Approval...' : 'Approve & Schedule Pickup Request'}
          </Button>
        </form>
      </Card>

      {/* Add New Driver Modal Dialog */}
      <Dialog open={isAddDriverOpen} onOpenChange={setIsAddDriverOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <UserAdd01Icon size={18} className="text-emerald-500" />
              Register New Factory Logistics Driver
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500">
              Add a driver to your factory roster for collection dispatches.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddDriver} className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <Label className="text-[10px] text-zinc-400 uppercase font-bold">Driver Full Name</Label>
              <Input
                placeholder="e.g. Ramesh Kumar"
                value={newDriverName}
                onChange={(e) => setNewDriverName(e.target.value)}
                className="h-9 font-mono text-xs border-zinc-200 dark:border-zinc-800"
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] text-zinc-400 uppercase font-bold">Phone Number (E.164)</Label>
              <Input
                placeholder="e.g. +919876543210"
                value={newDriverPhone}
                onChange={(e) => setNewDriverPhone(e.target.value)}
                className="h-9 font-mono text-xs border-zinc-200 dark:border-zinc-800"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-[10px] text-zinc-400 uppercase font-bold">Vehicle Number</Label>
                <Input
                  placeholder="e.g. KA-01-ME-1234"
                  value={newVehicleNumber}
                  onChange={(e) => setNewVehicleNumber(e.target.value)}
                  className="h-9 font-mono text-xs border-zinc-200 dark:border-zinc-800"
                  required
                />
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] text-zinc-400 uppercase font-bold">Vehicle Type</Label>
                <Input
                  placeholder="e.g. 1.5T Truck"
                  value={newVehicleType}
                  onChange={(e) => setNewVehicleType(e.target.value)}
                  className="h-9 font-mono text-xs border-zinc-200 dark:border-zinc-800"
                />
              </div>
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddDriverOpen(false)}
                className="h-9 text-xs font-mono cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addDriverMutation.isPending}
                className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs cursor-pointer"
              >
                {addDriverMutation.isPending ? 'Registering...' : 'Register Driver'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
