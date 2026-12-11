import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useMyFactory } from '../../hooks/useFactory';
import { factoryApi } from '../../api';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { toast } from 'react-hot-toast';
import {
  FactoryIcon,
  UserIcon,
  Mail01Icon,
  CallIcon,
  Location01Icon,
  ShieldKeyIcon,
  StarIcon,
  Clock01Icon,
  Recycle01Icon,
  PencilEdit01Icon,
  Cancel01Icon,
  CheckmarkBadge01Icon,
} from 'hugeicons-react';

export const FactoryProfile: React.FC = () => {
  const { user } = useAuthStore();
  const { data: factory, refetch } = useMyFactory();
  const u = user as any;

  const toStr = (val: any, fallback: string): string => {
    if (val == null) return fallback;
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (typeof val === 'object') return val.name || val.address || val.email || fallback;
    return fallback;
  };

  const displayName = toStr(factory?.name || u?.factory_name || user?.name, "Factory Processing Center");
  const contactEmail = toStr(factory?.contact_email || user?.email, "");
  const contactPhone = toStr(factory?.contact_phone || user?.phone, "Not set");
  const address = toStr(factory?.address || u?.address, "Address pending setup");
  const city = toStr(factory?.city || u?.city, "City");
  const state = toStr(factory?.state || u?.state, "State");
  const pincode = toStr(factory?.pincode || u?.pincode, "");

  // Edit Modal State
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    contact_phone: '',
    contact_email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    latitude: '',
    longitude: '',
  });

  // Populate edit form on open
  useEffect(() => {
    if (factory || user) {
      setEditForm({
        name: factory?.name || u?.factory_name || user?.name || '',
        description: factory?.description || '',
        contact_phone: factory?.contact_phone || user?.phone || '',
        contact_email: factory?.contact_email || user?.email || '',
        address: factory?.address || u?.address || '',
        city: factory?.city || u?.city || '',
        state: factory?.state || u?.state || '',
        pincode: factory?.pincode || u?.pincode || '',
        latitude: factory?.latitude ? String(factory.latitude) : '',
        longitude: factory?.longitude ? String(factory.longitude) : '',
      });
    }
  }, [factory, user, isEditing]);

  const handleAutoDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setEditForm((prev) => ({
          ...prev,
          latitude: String(lat),
          longitude: String(lng),
        }));

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await res.json();
          if (data && data.address) {
            setEditForm((prev) => ({
              ...prev,
              address: data.display_name || prev.address,
              city: data.address.city || data.address.town || data.address.village || prev.city,
              state: data.address.state || prev.state,
              pincode: data.address.postcode || prev.pincode,
            }));
          }
          toast.success("Location auto-detected successfully!");
        } catch {
          toast.success("Coordinates captured!");
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        toast.error("Failed to fetch location: " + err.message);
        setIsLocating(false);
      }
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload: Record<string, any> = {
        name: editForm.name.trim(),
        description: editForm.description.trim(),
        contact_phone: editForm.contact_phone.trim(),
        contact_email: editForm.contact_email.trim(),
        address: editForm.address.trim(),
        city: editForm.city.trim(),
        state: editForm.state.trim(),
        pincode: editForm.pincode.trim(),
      };

      if (editForm.latitude) payload.latitude = parseFloat(editForm.latitude);
      if (editForm.longitude) payload.longitude = parseFloat(editForm.longitude);

      await factoryApi.updateMyFactory(payload);
      toast.success("Factory profile updated successfully!");
      setIsEditing(false);
      if (refetch) refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update factory profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 w-full pb-16 font-sans">
      {/* Hero Header */}
      <Card className="p-6 bg-gradient-to-r from-emerald-950 via-zinc-950 to-zinc-900 border border-emerald-900/40 text-white rounded-md shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 font-mono">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
              <FactoryIcon size={40} />
            </div>

            <div className="space-y-1">
              <div className="flex items-center space-x-2 flex-wrap">
                <h1 className="text-2xl font-black text-white">{displayName}</h1>
                {user?.is_verified ? (
                  <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                    <ShieldKeyIcon size={10} className="mr-0.5" /> ISO-14001 VERIFIED
                  </Badge>
                ) : (
                  <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-bold">
                    PENDING VERIFICATION
                  </Badge>
                )}
              </div>
              <p className="text-xs text-zinc-400">
                Official B2B Recycling Processing Center • Facility ID #{factory?.id || u?.id || 'PRO-01'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              onClick={() => setIsEditing(true)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs px-4 py-2 flex items-center space-x-2 rounded-md shadow-md cursor-pointer transition-all"
            >
              <PencilEdit01Icon size={16} />
              <span>Edit Factory Details</span>
            </Button>

            <div className="p-3.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-right">
              <span className="text-[10px] text-emerald-400 uppercase font-bold block flex items-center justify-end">
                <StarIcon size={12} className="mr-1 text-amber-400 fill-amber-400" /> Plant Rating
              </span>
              <span className="text-2xl font-black text-white">{factory?.rating ? Number(factory.rating).toFixed(1) : '5.0'} ★</span>
              <span className="text-[9px] text-zinc-400 block">{(factory as any)?.total_reviews || 0} Customer Reviews</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact & Owner Info */}
        <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center space-x-2">
              <UserIcon size={18} className="text-emerald-500" />
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Owner & Facility Contact</h3>
            </div>
            <button
              onClick={() => setIsEditing(true)}
              className="text-[10px] text-emerald-500 hover:underline flex items-center gap-1 cursor-pointer font-bold"
            >
              <PencilEdit01Icon size={12} /> Edit
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <UserIcon size={16} className="text-zinc-400 shrink-0" />
              <div>
                <span className="text-[10px] text-zinc-500 block">Owner Name</span>
                <span className="font-bold text-zinc-900 dark:text-white">{user?.name || 'Authorized Representative'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Mail01Icon size={16} className="text-zinc-400 shrink-0" />
              <div>
                <span className="text-[10px] text-zinc-500 block">Official Email</span>
                <span className="font-bold text-zinc-900 dark:text-white">{contactEmail}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <CallIcon size={16} className="text-zinc-400 shrink-0" />
              <div>
                <span className="text-[10px] text-zinc-500 block">Contact Phone</span>
                <span className="font-bold text-zinc-900 dark:text-white">{contactPhone}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Physical Address */}
        <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center space-x-2">
              <Location01Icon size={18} className="text-blue-500" />
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Geographic Location</h3>
            </div>
            <button
              onClick={() => setIsEditing(true)}
              className="text-[10px] text-emerald-500 hover:underline flex items-center gap-1 cursor-pointer font-bold"
            >
              <PencilEdit01Icon size={12} /> Edit
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <span className="text-[10px] text-zinc-500 block">Physical Address</span>
              <span className="font-bold text-zinc-900 dark:text-white">{address}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <div>
                <span className="text-[10px] text-zinc-500 block">City</span>
                <span className="font-bold text-zinc-900 dark:text-white">{city}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block">State</span>
                <span className="font-bold text-zinc-900 dark:text-white">{state}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block">Pincode</span>
                <span className="font-bold text-zinc-900 dark:text-white">{pincode || 'N/A'}</span>
              </div>
            </div>

            {(factory?.latitude || factory?.longitude) && (
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[11px]">
                <span className="text-zinc-500">GPS Coordinates:</span>
                <span className="font-bold font-mono text-emerald-500">
                  {factory?.latitude}, {factory?.longitude}
                </span>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Operating Hours & Categories */}
      <Card className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <div className="flex items-center space-x-2">
            <Recycle01Icon size={18} className="text-purple-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Accepted Waste Streams</h3>
          </div>
          <span className="text-[10px] text-emerald-500 font-bold flex items-center">
            <Clock01Icon size={12} className="mr-1" /> Mon - Sat (08:00 AM - 08:00 PM)
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {(factory?.accepted_categories || [
            { id: 1, name: 'Plastics (PET, HDPE, PVC)' },
            { id: 2, name: 'Paper & Cardboard' },
            { id: 3, name: 'Metals (Aluminum, Iron)' },
            { id: 4, name: 'Glass Containers' },
            { id: 5, name: 'E-Waste Electronics' },
          ]).map((cat: any) => (
            <Badge key={cat.id || cat.name} className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs px-3 py-1 font-bold">
              ✓ {cat.name}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Edit Profile Modal Dialog */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in font-mono">
          <div className="bg-zinc-900 border border-zinc-800 text-white rounded-lg shadow-2xl max-w-2xl w-full p-6 space-y-5 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center space-x-2">
                <FactoryIcon size={22} className="text-emerald-500" />
                <h2 className="text-lg font-bold">Edit Factory Details</h2>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-md hover:bg-zinc-800 transition-all cursor-pointer"
              >
                <Cancel01Icon size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400 font-bold">Factory Name</label>
                <Input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="e.g. GreenTech Recycling Hub"
                  className="bg-zinc-950 border-zinc-800 text-white text-xs h-9"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 font-bold">Contact Email</label>
                  <Input
                    type="email"
                    value={editForm.contact_email}
                    onChange={(e) => setEditForm({ ...editForm, contact_email: e.target.value })}
                    placeholder="contact@factory.com"
                    className="bg-zinc-950 border-zinc-800 text-white text-xs h-9"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 font-bold">Contact Phone</label>
                  <Input
                    value={editForm.contact_phone}
                    onChange={(e) => setEditForm({ ...editForm, contact_phone: e.target.value })}
                    placeholder="+919876543210"
                    className="bg-zinc-950 border-zinc-800 text-white text-xs h-9"
                    required
                  />
                </div>
              </div>

              {/* Location Details with Auto Detect */}
              <div className="space-y-3 pt-2 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-emerald-400 font-bold flex items-center">
                    <Location01Icon size={14} className="mr-1" /> Factory Location & Address
                  </label>

                  <Button
                    type="button"
                    onClick={handleAutoDetectLocation}
                    disabled={isLocating}
                    className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30 text-[10px] h-7 px-2.5 font-bold cursor-pointer flex items-center space-x-1"
                  >
                    <Location01Icon size={12} className={isLocating ? 'animate-spin' : ''} />
                    <span>{isLocating ? 'Detecting Location...' : 'Auto-Detect Location'}</span>
                  </Button>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-400">Street Address</label>
                  <Input
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    placeholder="Physical address"
                    className="bg-zinc-950 border-zinc-800 text-white text-xs h-9"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400">City</label>
                    <Input
                      value={editForm.city}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      placeholder="City"
                      className="bg-zinc-950 border-zinc-800 text-white text-xs h-9"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400">State</label>
                    <Input
                      value={editForm.state}
                      onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                      placeholder="State"
                      className="bg-zinc-950 border-zinc-800 text-white text-xs h-9"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400">Pincode</label>
                    <Input
                      value={editForm.pincode}
                      onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })}
                      placeholder="Pincode"
                      className="bg-zinc-950 border-zinc-800 text-white text-xs h-9"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400">Latitude (optional)</label>
                    <Input
                      value={editForm.latitude}
                      onChange={(e) => setEditForm({ ...editForm, latitude: e.target.value })}
                      placeholder="e.g. 17.3850"
                      className="bg-zinc-950 border-zinc-800 text-white text-xs h-9 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400">Longitude (optional)</label>
                    <Input
                      value={editForm.longitude}
                      onChange={(e) => setEditForm({ ...editForm, longitude: e.target.value })}
                      placeholder="e.g. 78.4867"
                      className="bg-zinc-950 border-zinc-800 text-white text-xs h-9 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-zinc-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs px-4 h-9 cursor-pointer"
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={isSaving}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs px-5 h-9 font-bold flex items-center space-x-1.5 cursor-pointer shadow-md"
                >
                  <CheckmarkBadge01Icon size={16} />
                  <span>{isSaving ? 'Saving Changes...' : 'Save Profile Details'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FactoryProfile;
