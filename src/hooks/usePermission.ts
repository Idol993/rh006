import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import type { UserRole } from '@/types/auth';

export function usePermission() {
  const { user, hasPermission, hasRole } = useAuthStore();

  const checkPermission = useCallback(
    (permission: string) => {
      return hasPermission(permission);
    },
    [hasPermission]
  );

  const checkRole = useCallback(
    (role: UserRole | UserRole[]) => {
      return hasRole(role);
    },
    [hasRole]
  );

  return {
    user,
    hasPermission: checkPermission,
    hasRole: checkRole,
  };
}
