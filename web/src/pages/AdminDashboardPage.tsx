import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api';
import type { User } from '../types';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input, Textarea } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { TableSkeleton } from '../components/ui/skeleton';
import { ShieldKeyIcon, UserGroupIcon, Megaphone01Icon } from 'hugeicons-react';
import toast from 'react-hot-toast';

export const AdminDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await adminApi.getDashboard();
      return res.data;
    },
  });

  const { data: users = [], isLoading: isLoadingUsers } = useQuery<User[]>({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const res = await adminApi.getUsers();
      return res.data || [];
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: number; isActive: boolean }) =>
      adminApi.updateUserStatus(userId, isActive),
    onSuccess: () => {
      toast.success('User status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  const broadcastMutation = useMutation({
    mutationFn: () => adminApi.broadcastAnnouncement({ title: broadcastTitle, body: broadcastBody }),
    onSuccess: () => {
      toast.success('Platform announcement broadcasted');
      setIsBroadcastOpen(false);
      setBroadcastTitle('');
      setBroadcastBody('');
    },
  });

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
            <ShieldKeyIcon className="text-emerald-500" size={28} />
            Enterprise Admin Governance
          </h1>
          <p className="text-xs text-zinc-500">System oversight, user management & broadcast announcements</p>
        </div>

        <Button onClick={() => setIsBroadcastOpen(true)} leftIcon={<Megaphone01Icon size={16} />}>
          Broadcast Announcement
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1">
          <span className="text-[11px] font-semibold text-zinc-400 uppercase">Total Users</span>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">{stats?.total_users || 0}</p>
        </Card>
        <Card className="p-4 space-y-1">
          <span className="text-[11px] font-semibold text-zinc-400 uppercase">Recycling Factories</span>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{stats?.total_factories || 0}</p>
        </Card>
        <Card className="p-4 space-y-1">
          <span className="text-[11px] font-semibold text-zinc-400 uppercase">Active Pickups</span>
          <p className="text-2xl font-extrabold text-sky-600 dark:text-sky-400">{stats?.active_pickups || 0}</p>
        </Card>
        <Card className="p-4 space-y-1">
          <span className="text-[11px] font-semibold text-zinc-400 uppercase">Total Recycled (kg)</span>
          <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">{stats?.total_waste_recycled_kg || 0}</p>
        </Card>
      </div>

      <Card title="User Management & System Status">
        {isLoadingUsers ? (
          <TableSkeleton rows={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-bold uppercase">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {users.map((u: User) => (
                  <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
                    <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                      <UserGroupIcon size={16} className="text-zinc-400" />
                      <span>{u.name}</span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <Badge variant="outline" className="capitalize">
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={u.is_active ? 'emerald' : 'red'}>
                        {u.is_active ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        size="sm"
                        variant={u.is_active ? 'destructive' : 'default'}
                        onClick={() => toggleStatusMutation.mutate({ userId: u.id, isActive: !u.is_active })}
                      >
                        {u.is_active ? 'Suspend' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal isOpen={isBroadcastOpen} onClose={() => setIsBroadcastOpen(false)} title="Broadcast Platform Announcement">
        <div className="space-y-4">
          <Input
            label="Announcement Title"
            placeholder="e.g. Scheduled System Maintenance"
            value={broadcastTitle}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBroadcastTitle(e.target.value)}
          />

          <Textarea
            label="Message Content"
            rows={3}
            placeholder="ReCircle platform updates and maintenance announcements..."
            value={broadcastBody}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setBroadcastBody(e.target.value)}
          />

          <div className="pt-2 flex justify-end space-x-3">
            <Button variant="ghost" onClick={() => setIsBroadcastOpen(false)}>
              Cancel
            </Button>
            <Button
              isLoading={broadcastMutation.isPending}
              onClick={() => broadcastMutation.mutate()}
            >
              Send Broadcast
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDashboardPage;
