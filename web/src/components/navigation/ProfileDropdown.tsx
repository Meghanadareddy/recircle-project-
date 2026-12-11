import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserIcon,
  Settings01Icon,
  Logout01Icon,
  ShieldKeyIcon,
} from 'hugeicons-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'react-hot-toast';

export const ProfileDropdown: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Successfully logged out.');
    navigate('/auth/sign-in');
  };

  const name = user?.full_name || user?.name || 'Enterprise User';
  const email = user?.email || 'user@recircle.org';
  const role = user?.role || 'user';
  const avatar = user?.avatar || user?.avatar_url;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus:outline-hidden cursor-pointer">
        <div className="flex items-center space-x-2 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
          <Avatar className="h-8 w-8 border border-emerald-500/40">
            <AvatarImage src={avatar} alt={name} />
            <AvatarFallback className="bg-emerald-500/20 text-emerald-400 font-mono font-bold text-xs">
              {name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 bg-zinc-950 border border-zinc-800 font-mono text-xs text-white">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal p-3 border-b border-zinc-800">
            <div className="flex flex-col space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm truncate">{name}</span>
                <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px] uppercase">
                  {role}
                </Badge>
              </div>
              <span className="text-[11px] text-zinc-400 truncate">{email}</span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <div className="p-1 space-y-1">
          <DropdownMenuItem
            onClick={() => navigate('/app/account/profile')}
            className="flex items-center space-x-2 px-2 py-1.5 rounded hover:bg-zinc-900 cursor-pointer text-white"
          >
            <UserIcon size={14} className="text-emerald-400" />
            <span>User Profile</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => navigate('/app/account/profile/edit')}
            className="flex items-center space-x-2 px-2 py-1.5 rounded hover:bg-zinc-900 cursor-pointer text-white"
          >
            <Settings01Icon size={14} className="text-emerald-400" />
            <span>Edit Account</span>
          </DropdownMenuItem>

          {role === 'admin' && (
            <DropdownMenuItem
              onClick={() => navigate('/admin/dashboard')}
              className="flex items-center space-x-2 px-2 py-1.5 rounded hover:bg-zinc-900 cursor-pointer text-amber-400"
            >
              <ShieldKeyIcon size={14} />
              <span>Super Admin</span>
            </DropdownMenuItem>
          )}
        </div>

        <DropdownMenuSeparator className="bg-zinc-800" />

        <DropdownMenuItem
          onClick={handleLogout}
          className="flex items-center space-x-2 p-2 rounded text-red-400 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
        >
          <Logout01Icon size={14} />
          <span>Log Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
