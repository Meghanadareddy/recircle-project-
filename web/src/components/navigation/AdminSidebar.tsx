import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  DashboardCircleIcon,
  ShieldKeyIcon,
  Logout01Icon,
  SidebarLeftIcon,
  SidebarRightIcon,
  Activity01Icon,
} from 'hugeicons-react';
import { useAuthStore } from '../../store/authStore';
import { useNavigationStore } from '../../store/navigationStore';
import { Badge } from '../ui/badge';

export const AdminSidebar: React.FC = () => {
  const { isCollapsed, toggleCollapse } = useNavigationStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/auth/sign-in');
  };

  const navSections = [
    {
      title: 'SUPER ADMIN CONTROL',
      items: [
        {
          title: 'Executive Dashboard',
          href: '/admin/dashboard',
          icon: DashboardCircleIcon,
          badge: 'Live',
        },
        {
          title: 'User & Factory Control',
          href: '/admin/management',
          icon: ShieldKeyIcon,
          badge: undefined,
        },
        {
          title: 'System Audit Logs',
          href: '/admin/audit-logs',
          icon: Activity01Icon,
          badge: 'Security',
        },
      ],
    },
  ];

  return (
    <aside
      className={`hidden md:flex sticky top-0 left-0 z-40 h-screen bg-zinc-950 text-white border-r border-zinc-800 flex-col justify-between transition-all duration-300 font-sans shadow-2xl shrink-0 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* 1. Admin Header */}
      {isCollapsed ? (
        <div className="h-14 w-full flex items-center justify-center border-b border-zinc-800 font-mono shrink-0 relative group">
          <button
            onClick={toggleCollapse}
            title="Expand Sidebar"
            className="w-10 h-10 rounded-md flex items-center justify-center hover:bg-emerald-500/10 hover:border hover:border-emerald-500/30 transition-all cursor-pointer relative"
          >
            <div className="group-hover:opacity-0 transition-opacity duration-200 text-emerald-500 font-bold">
              <ShieldKeyIcon size={22} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-emerald-400">
              <SidebarRightIcon size={18} />
            </div>
          </button>
        </div>
      ) : (
        <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-800 font-mono shrink-0">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center font-bold text-white shadow-lg shrink-0">
              <ShieldKeyIcon size={18} />
            </div>
            <div className="truncate">
              <h1 className="font-extrabold text-sm tracking-tight text-white flex items-center gap-1.5">
                ReCircle <span className="text-[9px] text-emerald-400 font-mono px-1 py-0.5 rounded bg-emerald-950/80 border border-emerald-800/50">ADMIN</span>
              </h1>
              <p className="text-[10px] text-zinc-400 truncate">Super Admin Portal</p>
            </div>
          </div>

          <button
            onClick={toggleCollapse}
            className="h-8 w-8 rounded-md text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors flex items-center justify-center cursor-pointer"
            title="Collapse Sidebar"
          >
            <SidebarLeftIcon size={18} />
          </button>
        </div>
      )}

      {/* 2. Navigation Groups */}
      <div className="flex-1 overflow-y-auto p-3 space-y-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {navSections.map((sec, idx) => (
          <div key={idx} className="space-y-2">
            {!isCollapsed && (
              <p className="text-[9px] font-mono font-bold uppercase tracking-wider text-zinc-500 px-2">
                {sec.title}
              </p>
            )}
            <div className="space-y-1">
              {sec.items.map((item, itemIdx) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={itemIdx}
                    to={item.href}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-xs font-bold'
                          : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                      } ${isCollapsed ? 'justify-center px-0' : ''}`
                    }
                  >
                    <Icon size={18} className="shrink-0 text-emerald-500" />
                    {!isCollapsed && (
                      <span className="flex-1 truncate tracking-tight">{item.title}</span>
                    )}
                    {!isCollapsed && item.badge && (
                      <Badge className="text-[9px] font-mono border-emerald-500/40 text-emerald-400 bg-emerald-950/60 px-1.5 py-0">
                        {item.badge}
                      </Badge>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 3. Admin Footer Profile */}
      <div className="p-3 border-t border-zinc-800 space-y-2">
        <div className={`flex items-center space-x-3 p-2 rounded-lg bg-zinc-900/80 border border-zinc-800/80 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white text-xs shrink-0">
            {user?.name ? user.name[0].toUpperCase() : 'A'}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user?.name || 'Super Admin'}</p>
              <p className="text-[10px] text-emerald-400 font-mono truncate">{user?.email || 'admin@recircle.com'}</p>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-bold text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors ${
            isCollapsed ? 'justify-center px-0' : ''
          }`}
          title="Sign Out"
        >
          <Logout01Icon size={16} />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};
