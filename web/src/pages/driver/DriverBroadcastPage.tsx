import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useTracking } from '../../hooks/useTracking';
import { DeliveryTruck01Icon, Compass01Icon, DiscoverCircleIcon } from 'hugeicons-react';
import toast from 'react-hot-toast';

export const DriverBroadcastPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || undefined;

  const {
    pickup,
    connectionState,
    broadcastLocation,
    isLoading,
    isError
  } = useTracking(id || '', token);

  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [isCollected, setIsCollected] = useState(false);

  const handleToggleBroadcasting = () => {
    if (!isBroadcasting) {
      toast.loading('Acquiring GPS location...', { id: 'gps-status' });
      broadcastLocation(
        (lat, lng) => {
          toast.success(`Broadcasting GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`, { id: 'gps-status', icon: '📡' });
          setIsBroadcasting(true);
        },
        (errMsg) => {
          toast.error(errMsg, { id: 'gps-status', duration: 5000 });
        }
      );
    } else {
      setIsBroadcasting(false);
      toast('Broadcast stopped', { icon: '⏹️' });
    }
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isBroadcasting) {
      interval = setInterval(() => {
        broadcastLocation(
          undefined,
          (err) => console.warn('[GPS Stream Error]', err)
        );
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isBroadcasting, broadcastLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white font-mono">
        <div className="animate-spin text-emerald-500">
          <DiscoverCircleIcon size={32} />
        </div>
      </div>
    );
  }

  if (isError || !pickup) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-white font-mono p-4 text-center">
        <div className="text-red-500 mb-2">
          <DeliveryTruck01Icon size={48} />
        </div>
        <h2 className="text-xl font-bold mb-2">Invalid Tracking Link</h2>
        <p className="text-zinc-400 text-sm">Please check the link provided by the factory.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-white font-mono">
      {/* Header */}
      <header className="p-6 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-10 flex flex-col items-center">
        <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
          <DeliveryTruck01Icon size={32} className="text-emerald-500" />
        </div>
        <h1 className="text-2xl font-black text-center mb-1">Driver Tracking</h1>
        <p className="text-zinc-400 text-sm text-center">Pickup #{pickup.id}</p>
        
        {connectionState === 'connected' ? (
          <div className="mt-4 px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Connected to Server
          </div>
        ) : (
          <div className="mt-4 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full text-xs font-bold border border-amber-500/20 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Connecting...
          </div>
        )}
      </header>

      {/* Main Action Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 space-y-8">
        
        <div className="text-center space-y-2">
          <h2 className="text-lg font-bold">Assigned to: {pickup.factory?.name || 'Recycling Center'}</h2>
          <p className="text-sm text-zinc-400">Keep this window open to broadcast your location.</p>
        </div>

        <button
          onClick={handleToggleBroadcasting}
          disabled={connectionState !== 'connected'}
          className={`
            relative group overflow-hidden w-64 h-64 rounded-full flex flex-col items-center justify-center transition-all duration-300
            ${connectionState !== 'connected' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-105 active:scale-95'}
            ${isBroadcasting 
              ? 'bg-red-500 hover:bg-red-600 shadow-[0_0_40px_rgba(239,68,68,0.4)]' 
              : 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.3)]'}
          `}
        >
          {isBroadcasting ? (
            <>
              <div className="absolute inset-0 rounded-full border-4 border-red-400/30 animate-ping"></div>
              <Compass01Icon size={48} className="mb-2 text-white animate-pulse" />
              <span className="text-xl font-black text-white">STOP</span>
              <span className="text-xs font-bold text-red-200 mt-1">BROADCASTING</span>
            </>
          ) : (
            <>
              <Compass01Icon size={48} className="mb-2 text-white" />
              <span className="text-xl font-black text-white">START</span>
              <span className="text-xs font-bold text-emerald-200 mt-1">BROADCASTING</span>
            </>
          )}
        </button>

        {/* Site Collection Action */}
        <div className="w-full max-w-sm pt-2">
          {pickup.status === 'collected' || isCollected ? (
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-center space-y-1">
              <span className="text-xs font-black text-emerald-400 uppercase tracking-wide block">✓ Waste Collected at Site</span>
              <p className="text-[11px] text-zinc-400">Waste lot is loaded. Transporting to recycling facility.</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={async () => {
                try {
                  toast.loading('Marking waste as collected...', { id: 'collect-status' });
                  const { pickupApi } = await import('../../api');
                  await pickupApi.markCollected(pickup.id);
                  setIsCollected(true);
                  toast.success('Waste marked as collected! Updated user & factory.', { id: 'collect-status', icon: '📦' });
                } catch {
                  toast.error('Failed to update collection status.', { id: 'collect-status' });
                }
              }}
              className="w-full py-3.5 px-4 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-purple-600/30 transition-all cursor-pointer flex items-center justify-center space-x-2"
            >
              <span>Confirm Site Collection (Mark Collected)</span>
            </button>
          )}
        </div>

      </main>
    </div>
  );
};
