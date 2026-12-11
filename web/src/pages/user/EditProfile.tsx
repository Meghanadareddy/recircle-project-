import React, { useState, useEffect } from 'react';
import { useUserProfile, useUpdateProfile } from '../../hooks/useAuth';
import { EditProfileHeader } from '../../components/profile-edit/EditProfileHeader';
import { AvatarUploadSection } from '../../components/profile-edit/AvatarUploadSection';
import { PersonalInfoFormSection } from '../../components/profile-edit/PersonalInfoFormSection';
import { AddressFormSection } from '../../components/profile-edit/AddressFormSection';
import { PreferencesFormSection } from '../../components/profile-edit/PreferencesFormSection';
import { DangerZoneSection } from '../../components/profile-edit/DangerZoneSection';
import { StickySaveBar } from '../../components/profile-edit/StickySaveBar';
import { EditProfileSkeleton } from '../../components/profile-edit/EditProfileSkeleton';
import { EditProfileErrorState } from '../../components/profile-edit/EditProfileErrorState';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export const EditProfile: React.FC = () => {
  const navigate = useNavigate();
  const { data: user, isLoading, isError, refetch } = useUserProfile();
  const updateMutation = useUpdateProfile();

  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    latitude: null as number | null,
    longitude: null as number | null,
  });

  useEffect(() => {
    if (user) {
      const u = user as any;
      setFormState({
        name: typeof u.name === 'string' ? u.name : (typeof u.full_name === 'string' ? u.full_name : ''),
        phone: typeof u.phone === 'string' ? u.phone : (typeof u.phone_number === 'string' ? u.phone_number : ''),
        email: typeof u.email === 'string' ? u.email : '',
        address: typeof u.address === 'string' ? u.address : (typeof u.address === 'object' && u.address !== null ? (u.address.address || u.address.full_address || '') : ''),
        latitude: u.latitude ? Number(u.latitude) : null,
        longitude: u.longitude ? Number(u.longitude) : null,
      });
    }
  }, [user]);

  const handleFieldChange = (field: string, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddressChange = (addr: string, lat?: number | null, lng?: number | null) => {
    setFormState((prev) => ({
      ...prev,
      address: typeof addr === 'string' ? addr : '',
      latitude: lat !== undefined ? lat : prev.latitude,
      longitude: lng !== undefined ? lng : prev.longitude,
    }));
  };

  const handleReset = () => {
    if (user) {
      const u = user as any;
      setFormState({
        name: typeof u.name === 'string' ? u.name : (typeof u.full_name === 'string' ? u.full_name : ''),
        phone: typeof u.phone === 'string' ? u.phone : (typeof u.phone_number === 'string' ? u.phone_number : ''),
        email: typeof u.email === 'string' ? u.email : '',
        address: typeof u.address === 'string' ? u.address : (typeof u.address === 'object' && u.address !== null ? (u.address.address || u.address.full_address || '') : ''),
        latitude: u.latitude ? Number(u.latitude) : null,
        longitude: u.longitude ? Number(u.longitude) : null,
      });
      toast.success('Form fields reset to saved values');
    }
  };

  const handleSave = () => {
    const payload: any = {};
    if (formState.name?.trim()) payload.name = formState.name.trim();
    if (formState.phone?.trim()) payload.phone = formState.phone.trim();
    if (formState.address?.trim()) payload.address = formState.address.trim();
    if (formState.latitude !== null && formState.latitude !== undefined) payload.latitude = formState.latitude;
    if (formState.longitude !== null && formState.longitude !== undefined) payload.longitude = formState.longitude;

    updateMutation.mutate(
      payload,
      {
        onSuccess: () => {
          toast.success('Profile settings & location updated successfully!');
          navigate('/app/account/profile');
        },
        onError: (err: any) => {
          const detail = err?.response?.data?.detail || err?.response?.data?.message || 'Failed to update profile settings.';
          toast.error(typeof detail === 'string' ? detail : 'Validation error on update.');
        },
      }
    );
  };

  if (isLoading) {
    return <EditProfileSkeleton />;
  }

  if (isError) {
    return (
      <EditProfileErrorState
        title="Failed to load profile editor"
        message="An error occurred while retrieving your user settings."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 font-sans">
      {/* 1. Header Profile Hero Banner */}
      <EditProfileHeader user={user} />

      {/* 2. Main Workspace Layout Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column (4 cols on Large Desktop): Avatar, Preferences, Danger Zone */}
        <div className="xl:col-span-4 space-y-6">
          <AvatarUploadSection user={user} />
          <PreferencesFormSection />
          <DangerZoneSection />
        </div>

        {/* Right Column (8 cols on Large Desktop): Personal Information & Address Form */}
        <div className="xl:col-span-8 space-y-6">
          <PersonalInfoFormSection
            formState={formState}
            onChange={handleFieldChange}
          />
          <AddressFormSection
            address={formState.address}
            latitude={formState.latitude}
            longitude={formState.longitude}
            onAddressChange={handleAddressChange}
          />
        </div>
      </div>

      {/* 3. Sticky Save Changes Action Bar */}
      <StickySaveBar
        onSave={handleSave}
        onReset={handleReset}
        isSubmitting={updateMutation.isPending}
      />
    </div>
  );
};

export default EditProfile;
