import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  Settings02Icon,
  UserCircleIcon,
  SidebarLeftIcon,
  SidebarRightIcon,
  Logout01Icon,
  SparklesIcon,
} from "hugeicons-react";

import { AppLogo } from "./common/AppLogo";
import { Badge } from "./ui/badge";
import { useAuthStore } from "../store/authStore";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "./ui/sidebar";

import { NAVIGATION_CONFIG } from "../config/navigation.config";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, toggleSidebar, isMobile, setOpenMobile } = useSidebar();
  const { user, logout, fetchMe } = useAuthStore();

  React.useEffect(() => {
    if (!user) {
      fetchMe();
    }
  }, [user, fetchMe]);

  const handleLogout = async () => {
    try {
      if (isMobile) setOpenMobile(false);
      await logout();
      toast.success("Logged out successfully");
      navigate("/login");
    } catch {
      toast.error("Logout failed");
    }
  };

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const userRole = (typeof user?.role === 'string' ? user.role : 'user') as 'user' | 'factory' | 'admin';
  const u = user as any;
  const displayName = typeof u?.factory_name === 'string' ? u.factory_name : (typeof user?.name === 'string' ? user.name : (typeof u?.full_name === 'string' ? u.full_name : "Member User"));
  const displayEmail = typeof user?.email === 'string' ? user.email : "";
  const displayRole = userRole === 'factory' ? 'RECYCLING FACTORY' : userRole === 'admin' ? 'SUPER ADMIN' : 'RECYCLER';
  const rewardPoints = typeof user?.reward_points === 'number' ? user.reward_points : 0;
  const profileUrl = userRole === 'factory' ? '/factory/profile' : '/app/account/profile';

  // Dynamically map navigation sections based on active user role from NAVIGATION_CONFIG
  const navSections = NAVIGATION_CONFIG.filter((group) =>
    group.roles.includes(userRole)
  ).map((group) => ({
    title: group.groupTitle,
    items: group.items
      .filter((item) => item.roles.includes(userRole))
      .map((item) => ({
        title: item.title,
        url: item.href,
        icon: item.icon,
      })),
  })).filter((group) => group.items.length > 0);

  const avatarInitials = displayName
    .split(" ")
    .filter(Boolean)
    .map((n: string) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase() || "U";

  const isExpanded = state === "expanded" || isMobile;

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur-md transition-all duration-300"
      {...props}
    >
      {/* Header — Height h-14 (56px) on mobile / h-16 (64px) on desktop to pixel-perfect match Navbar height & border */}
      <SidebarHeader
        className={`h-14 md:h-16 flex items-center justify-between shrink-0 border-b border-zinc-200 dark:border-zinc-800 transition-all ${
          isExpanded ? "px-4" : "px-0 justify-center"
        }`}
      >
        {isExpanded ? (
          <div className="flex items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-2 min-w-0">
              <AppLogo size={28} animated showText showSubtitle={false} />
              <Badge
                variant="outline"
                className="text-[10px] font-mono px-1.5 py-0.5 border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 bg-zinc-100/50 dark:bg-zinc-900/50 rounded-md shrink-0"
              >
                v2.4.0
              </Badge>
            </div>

            {/* Sidebar Close Button */}
            <button
              type="button"
              onClick={toggleSidebar}
              className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-all cursor-pointer shrink-0"
              title="Close Sidebar"
            >
              <SidebarLeftIcon size={18} strokeWidth={2} />
            </button>
          </div>
        ) : (
          /* Collapsed State: Perfectly Centered Logo Button with Hover to Expand */
          <div className="flex items-center justify-center w-full">
            <button
              type="button"
              onClick={toggleSidebar}
              className="relative group w-9 h-9 rounded-md flex items-center justify-center hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              title="Open Sidebar"
            >
              {/* App Logo */}
              <div className="transition-all duration-200 group-hover:opacity-0 group-hover:scale-75 group-hover:rotate-12 flex items-center justify-center">
                <AppLogo size={22} animated showText={false} />
              </div>

              {/* Sidebar Open Icon on Hover */}
              <div className="absolute inset-0 flex items-center justify-center text-emerald-500 opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200">
                <SidebarRightIcon size={18} strokeWidth={2.5} />
              </div>
            </button>
          </div>
        )}
      </SidebarHeader>

      {/* Navigation Content */}
      <SidebarContent className={isExpanded ? "px-2 py-3 space-y-1" : "px-0 py-3 space-y-1"}>
        {navSections.map((group) => (
          <SidebarGroup key={group.title} className={isExpanded ? "py-1 px-2" : "py-1 px-0"}>
            {isExpanded && (
              <SidebarGroupLabel className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-bold px-2 py-1">
                {group.title}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className={!isExpanded ? "items-center" : ""}>
                {group.items.map((item) => {
                  const isActive = location.pathname === item.url;
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.title} className={!isExpanded ? "flex justify-center w-full" : ""}>
                      <SidebarMenuButton
                        render={<Link to={item.url} onClick={handleNavClick} />}
                        isActive={isActive}
                        tooltip={item.title}
                        className={`relative rounded-md text-xs font-semibold transition-all duration-150 ${
                          isExpanded
                            ? `w-full flex items-center space-x-3 px-3 py-2 ${
                                isActive
                                  ? "bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1 before:bg-emerald-500 before:rounded-r-full"
                                  : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-900/80 hover:text-zinc-900 dark:hover:text-white"
                              }`
                            : `w-9 h-9 flex items-center justify-center p-0 ${
                                isActive
                                  ? "bg-emerald-500/15 text-emerald-500 font-bold ring-1 ring-emerald-500/30 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-500 before:rounded-r-full"
                                  : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white"
                              }`
                        }`}
                      >
                        <Icon
                          size={18}
                          className={`shrink-0 ${
                            isActive
                              ? "text-emerald-500"
                              : "text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300"
                          }`}
                        />
                        {isExpanded && <span className="truncate">{item.title}</span>}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* Profile Card Footer */}
      <SidebarFooter className={isExpanded ? "p-3 border-t border-zinc-200 dark:border-zinc-800 mt-auto bg-zinc-100/50 dark:bg-zinc-900/40" : "p-0 py-3 flex flex-col items-center justify-center gap-2.5 border-t border-zinc-200 dark:border-zinc-800 mt-auto"}>
        {isExpanded ? (
          <div className="p-3 bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-xs space-y-2.5 transition-all hover:border-emerald-500/30">
            {/* Top row: Avatar, Name, Role badge, Settings Shortcut */}
            <div className="flex items-center gap-2.5">
              <div className="relative shrink-0">
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={displayName}
                    className="w-9 h-9 rounded-md object-cover ring-2 ring-emerald-500/20"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-md bg-emerald-500 text-white font-mono font-bold text-xs flex items-center justify-center shadow-xs">
                    {avatarInitials}
                  </div>
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900 animate-pulse" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate tracking-tight">
                    {displayName}
                  </h4>
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono truncate">
                  {displayEmail || `${displayRole} ROLE`}
                </p>
              </div>

              <Link
                to="/settings"
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="Account Settings"
              >
                <Settings02Icon size={16} />
              </Link>
            </div>

            {/* Wallet Balance Pill */}
            {user && (
              <div className="flex items-center justify-between text-[10px] px-2 py-1 bg-emerald-50 dark:bg-emerald-950/60 rounded-md text-emerald-700 dark:text-emerald-300 font-mono font-bold">
                <span className="flex items-center gap-1">
                  <SparklesIcon size={12} className="text-emerald-500" />
                  Points:
                </span>
                <span>+{rewardPoints.toLocaleString()} PTS</span>
              </div>
            )}

            {/* Footer row: Profile link & Logout button */}
            <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-[11px]">
              <Link
                to={profileUrl}
                className="text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold transition-colors flex items-center gap-1.5"
              >
                <UserCircleIcon size={14} /> Profile
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-semibold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Logout01Icon size={14} /> Logout
              </button>
            </div>
          </div>
        ) : (
          /* Collapsed mode: Perfectly Centered Avatar + Logout Icon Button */
          <div className="flex flex-col items-center justify-center gap-2.5 w-full">
            <button
              type="button"
              onClick={() => navigate(profileUrl)}
              className="relative w-9 h-9 rounded-md bg-emerald-500 text-white font-mono font-bold text-xs flex items-center justify-center shadow-xs hover:ring-2 hover:ring-emerald-500/50 transition-all cursor-pointer shrink-0"
              title={`${displayName} (${displayEmail})`}
            >
              {avatarInitials}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-9 h-9 rounded-md flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
              title="Logout"
            >
              <Logout01Icon size={16} />
            </button>
          </div>
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

export default AppSidebar;
