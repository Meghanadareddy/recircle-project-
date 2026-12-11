import React from 'react';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { ShieldKeyIcon, UserIcon, CancelCircleIcon } from 'hugeicons-react';

interface UsersTableProps {
  users: any[];
  onSuspendClick: (user: any) => void;
}

export const UsersTable: React.FC<UsersTableProps> = ({ users, onSuspendClick }) => {
  return (
    <Card className="p-0 overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs font-mono text-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-400 uppercase tracking-wide">
              <th className="p-3">User Profile</th>
              <th className="p-3">Email Address</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
            {users.map((u, idx) => {
              const name = u?.name || 'Registered Recycler';
              const email = u?.email || 'user@recircle.org';
              const role = (u?.role || 'user').toUpperCase();
              const isBanned = u?.is_suspended || u?.banned;

              return (
                <tr key={idx} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/50 transition-colors">
                  <td className="p-3 font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center border border-emerald-500/40 text-xs">
                      {name.substring(0, 2).toUpperCase()}
                    </div>
                    <span>{name}</span>
                  </td>

                  <td className="p-3 text-zinc-600 dark:text-zinc-400">{email}</td>

                  <td className="p-3">
                    <Badge variant="outline" className="text-[9px] border-zinc-300 dark:border-zinc-700">
                      <UserIcon size={10} className="mr-1" /> {role}
                    </Badge>
                  </td>

                  <td className="p-3">
                    {isBanned ? (
                      <Badge className="bg-red-500/20 text-red-400 border border-red-500/40 text-[9px]">
                        SUSPENDED
                      </Badge>
                    ) : (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px]">
                        <ShieldKeyIcon size={10} className="mr-1" /> ACTIVE
                      </Badge>
                    )}
                  </td>

                  <td className="p-3 text-right">
                    <Button
                      onClick={() => onSuspendClick(u)}
                      variant="outline"
                      size="sm"
                      className="h-7 text-[10px] border-red-500/30 text-red-500 hover:bg-red-500/10 font-bold cursor-pointer"
                    >
                      <CancelCircleIcon size={12} className="mr-1" /> Suspend
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
