import React from 'react';
import { useAuthStore } from '../store/authStore';
import { Unauthorized } from './Unauthorized';

interface RoleRouteProps {
  roles: Array<'user' | 'factory' | 'admin'>;
  children: React.ReactNode;
}

export const RoleRoute: React.FC<RoleRouteProps> = ({ roles, children }) => {
  const { user } = useAuthStore();

  if (!user || !roles.includes(user.role as any)) {
    return <Unauthorized />;
  }

  return <>{children}</>;
};
