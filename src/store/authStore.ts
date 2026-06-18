import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '@/types/auth';
import { login as mockLogin, getUserById } from '@/services/mock/users';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (employeeNo: string, password: string) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User | null) => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: UserRole | UserRole[]) => boolean;
}

const rolePermissions: Record<UserRole, string[]> = {
  operator: [
    'execution:view',
    'execution:start',
    'execution:report',
    'execution:call',
    'dashboard:view',
    'screen:view',
  ],
  teamLeader: [
    'dashboard:view',
    'order:view',
    'plan:view',
    'execution:view',
    'execution:manage',
    'quality:view',
    'quality:manage',
    'logistics:view',
    'maintenance:view',
    'maintenance:manage',
    'screen:view',
  ],
  workshopDirector: [
    'dashboard:view',
    'order:view',
    'order:manage',
    'bom:view',
    'bom:manage',
    'plan:view',
    'plan:manage',
    'execution:view',
    'execution:manage',
    'quality:view',
    'quality:manage',
    'logistics:view',
    'logistics:manage',
    'energy:view',
    'maintenance:view',
    'maintenance:manage',
    'screen:view',
    'settings:basic',
  ],
  factoryManager: ['*'],
};

export const ROLE_PERMISSIONS = rolePermissions;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (employeeNo: string, password: string) => {
        const user = mockLogin(employeeNo, password);
        if (user) {
          const token = `token_${user.id}_${Date.now()}`;
          set({ user, token, isAuthenticated: true });
          return true;
        }
        return false;
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      setUser: (user) => set({ user }),

      hasPermission: (permission: string) => {
        const { user } = get();
        if (!user) return false;
        const permissions = rolePermissions[user.role];
        if (permissions.includes('*')) return true;
        return permissions.includes(permission);
      },

      hasRole: (role) => {
        const { user } = get();
        if (!user) return false;
        if (Array.isArray(role)) {
          return role.includes(user.role);
        }
        return user.role === role;
      },
    }),
    {
      name: 'mes-auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);
