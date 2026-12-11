import React, { useState } from 'react';
import { useAdminUsers, useVerifyFactoryMutation, useSuspendUserMutation } from '../../hooks/useAdmin';
import { useFactories } from '../../hooks/useFactory';
import { ManagementHero } from '../../components/admin/management/ManagementHero';
import { ManagementToolbar } from '../../components/admin/management/ManagementToolbar';
import type { ManagementTab } from '../../components/admin/management/ManagementToolbar';
import { UsersTable } from '../../components/admin/management/UsersTable';
import { FactoriesTable } from '../../components/admin/management/FactoriesTable';
import { BanUserDialog } from '../../components/admin/management/BanUserDialog';
import { VerifyFactoryDialog } from '../../components/admin/management/VerifyFactoryDialog';
import { ManagementSkeleton } from '../../components/admin/management/ManagementSkeleton';
import { ManagementErrorState } from '../../components/admin/management/ManagementErrorState';
import { ManagementEmptyState } from '../../components/admin/management/ManagementEmptyState';
import { toast } from 'react-hot-toast';

export const UserFactoryMgmt: React.FC = () => {
  const { data: users = [], isLoading: isUsersLoading, isError: isUsersError, refetch: refetchUsers } = useAdminUsers();
  const { data: factories = [], isLoading: isFactLoading, isError: isFactError, refetch: refetchFact } = useFactories();

  const [activeTab, setActiveTab] = useState<ManagementTab>('users');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isBanOpen, setIsBanOpen] = useState(false);

  const [selectedFactory, setSelectedFactory] = useState<any>(null);
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);

  const suspendMutation = useSuspendUserMutation();
  const verifyMutation = useVerifyFactoryMutation();

  const filteredUsers = users.filter((u: any) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
  });

  const filteredFactories = factories.filter((f: any) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (f.name || '').toLowerCase().includes(q) || (f.address || '').toLowerCase().includes(q);
  });

  const handleConfirmSuspend = (reason: string) => {
    if (!selectedUser) return;
    suspendMutation.mutate(
      { id: selectedUser.id, reason },
      {
        onSuccess: () => {
          toast.success(`Account for ${selectedUser.name} suspended.`);
          setIsBanOpen(false);
          setSelectedUser(null);
        },
        onError: () => {
          toast.error('Failed to suspend user account.');
        },
      }
    );
  };

  const handleConfirmVerify = () => {
    if (!selectedFactory) return;
    const newStatus = !selectedFactory.is_verified;
    verifyMutation.mutate(
      { id: selectedFactory.id, is_verified: newStatus },
      {
        onSuccess: () => {
          toast.success(`Verification status updated for ${selectedFactory.name}.`);
          setIsVerifyOpen(false);
          setSelectedFactory(null);
        },
        onError: () => {
          toast.error('Failed to update factory verification.');
        },
      }
    );
  };

  if (isUsersLoading || isFactLoading) {
    return <ManagementSkeleton />;
  }

  if (isUsersError || isFactError) {
    return (
      <ManagementErrorState
        title="Unable to load management stream"
        message="A network or server error occurred while fetching user or factory records."
        onRetry={() => {
          refetchUsers();
          refetchFact();
        }}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Management Hero Banner */}
      <ManagementHero totalUsers={users.length} totalFactories={factories.length} />

      {/* 2. Management Toolbar */}
      <ManagementToolbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* 3. Main Data Table Display */}
      {activeTab === 'users' ? (
        filteredUsers.length === 0 ? (
          <ManagementEmptyState onResetFilters={() => setSearchQuery('')} />
        ) : (
          <UsersTable
            users={filteredUsers}
            onSuspendClick={(user) => {
              setSelectedUser(user);
              setIsBanOpen(true);
            }}
          />
        )
      ) : filteredFactories.length === 0 ? (
        <ManagementEmptyState onResetFilters={() => setSearchQuery('')} />
      ) : (
        <FactoriesTable
          factories={filteredFactories}
          onVerifyClick={(fact) => {
            setSelectedFactory(fact);
            setIsVerifyOpen(true);
          }}
        />
      )}

      {/* Account Moderation Modal */}
      <BanUserDialog
        user={selectedUser}
        isOpen={isBanOpen}
        onClose={() => setIsBanOpen(false)}
        onConfirm={handleConfirmSuspend}
        isSubmitting={suspendMutation.isPending}
      />

      {/* Factory Verification Modal */}
      <VerifyFactoryDialog
        factory={selectedFactory}
        isOpen={isVerifyOpen}
        onClose={() => setIsVerifyOpen(false)}
        onConfirm={handleConfirmVerify}
        isSubmitting={verifyMutation.isPending}
      />
    </div>
  );
};

export default UserFactoryMgmt;
