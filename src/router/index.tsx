import { Navigate, useRoutes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import OrderList from '@/pages/Order/OrderList';
import BOMList from '@/pages/Order/BOMList';
import PurchaseRequestList from '@/pages/Order/PurchaseRequestList';
import PlanSchedule from '@/pages/Plan/PlanSchedule';
import WorkOrderList from '@/pages/Plan/WorkOrderList';
import WorkStation from '@/pages/Execution/WorkStation';
import EquipmentMonitor from '@/pages/Execution/EquipmentMonitor';
import MaintenanceList from '@/pages/Execution/MaintenanceList';
import QualityInspection from '@/pages/Quality/QualityInspection';
import DefectList from '@/pages/Quality/DefectList';
import JITDelivery from '@/pages/Logistics/JITDelivery';
import AGVSchedule from '@/pages/Logistics/AGVSchedule';
import EnergyManagement from '@/pages/Energy';
import CostAccounting from '@/pages/Cost';
import ProfitAnalysis from '@/pages/Cost/ProfitAnalysis';
import WorkshopScreen from '@/pages/Screen';
import UserManagement from '@/pages/Settings/UserManagement';
import BasicData from '@/pages/Settings/BasicData';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types/auth';

const ROUTE_PERMISSIONS: Record<string, string> = {
  '/dashboard': 'dashboard:view',
  '/orders': 'order:view',
  '/orders/bom': 'bom:view',
  '/orders/purchase': 'order:view',
  '/plan': 'plan:view',
  '/plan/work-orders': 'plan:view',
  '/execution': 'execution:view',
  '/execution/monitor': 'execution:view',
  '/execution/maintenance': 'maintenance:view',
  '/quality': 'quality:view',
  '/quality/defects': 'quality:view',
  '/logistics': 'logistics:view',
  '/logistics/agv': 'logistics:view',
  '/energy': 'energy:view',
  '/cost': 'cost:view',
  '/cost/profit': 'cost:view',
  '/settings/users': 'settings:users',
  '/settings/basic': 'settings:basic',
};

interface ProtectedContentProps {
  children: React.ReactNode;
  permission?: string;
}

function ProtectedContent({ children, permission }: ProtectedContentProps) {
  const { isAuthenticated, user, hasPermission, logout } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated && permission && !hasPermission(permission)) {
      // eslint-disable-next-line no-console
      console.warn(
        `[权限拦截] 用户 ${user?.name}(${user?.role}) 尝试访问需要权限 [${permission}] 的路径: ${location.pathname}`
      );
    }
  }, [isAuthenticated, permission, hasPermission, user, location.pathname]);

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to="/403" replace state={{ deniedPath: location.pathname, requiredPermission: permission }} />;
  }

  return <>{children}</>;
}

function ForbiddenPage() {
  const location = useLocation();
  const { user } = useAuthStore();
  const state = location.state as { deniedPath?: string; requiredPermission?: string } | null;

  return (
    <div className="h-full flex items-center justify-center bg-mes-bg p-6">
      <div className="mes-card w-full max-w-md p-8 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-mes-danger/10 flex items-center justify-center">
          <svg className="w-10 h-10 text-mes-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-mes-text mb-2">403</h1>
        <h2 className="text-lg font-semibold text-mes-text-secondary mb-4">访问被拒绝</h2>
        <p className="text-sm text-mes-text-muted mb-6">
          当前账号 <span className="text-mes-primary font-medium">{user?.name}</span>
          {user?.role && (
            <>
              （角色：
              <span className="text-mes-info">
                {user.role === 'operator' && '操作工'}
                {user.role === 'teamLeader' && '班组长'}
                {user.role === 'workshopDirector' && '车间主任'}
                {user.role === 'factoryManager' && '厂长'}
              </span>
              ）
            </>
          )}
          <br />
          没有访问该页面的权限
        </p>

        {state?.deniedPath && (
          <div className="mb-4 p-3 bg-mes-bg rounded-lg border border-mes-border/50 text-left text-xs space-y-1">
            <div className="text-mes-text-muted">
              访问路径: <span className="mono-text text-mes-text-secondary">{state.deniedPath}</span>
            </div>
            <div className="text-mes-text-muted">
              需要权限: <span className="mono-text text-mes-warning">{state.requiredPermission || '未指定'}</span>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <a
            href="/dashboard"
            className="flex-1 py-2.5 bg-mes-primary text-white rounded-lg hover:bg-mes-primary-dark transition-colors inline-flex items-center justify-center text-sm"
          >
            前往工作台
          </a>
          <a
            href="/execution"
            className="flex-1 py-2.5 bg-mes-bg-lighter text-mes-text rounded-lg hover:bg-mes-border/50 transition-colors inline-flex items-center justify-center text-sm"
          >
            进入工位
          </a>
        </div>
      </div>
    </div>
  );
}

export default function AppRouter() {
  const routes = useRoutes([
    {
      path: '/login',
      element: <Login />,
    },
    {
      path: '/screen',
      element: <ProtectedContent permission="screen:view"><WorkshopScreen /></ProtectedContent>,
    },
    {
      path: '/403',
      element: <ForbiddenPage />,
    },
    {
      path: '/',
      element: (
        <ProtectedContent>
          <MainLayout />
        </ProtectedContent>
      ),
      children: [
        { index: true, element: <Navigate to="/dashboard" replace /> },
        {
          path: 'dashboard',
          element: (
            <ProtectedContent permission="dashboard:view">
              <Dashboard />
            </ProtectedContent>
          ),
        },
        {
          path: 'orders',
          children: [
            {
              index: true,
              element: (
                <ProtectedContent permission="order:view">
                  <OrderList />
                </ProtectedContent>
              ),
            },
            {
              path: 'bom',
              element: (
                <ProtectedContent permission="bom:view">
                  <BOMList />
                </ProtectedContent>
              ),
            },
            {
              path: 'purchase',
              element: (
                <ProtectedContent permission="order:view">
                  <PurchaseRequestList />
                </ProtectedContent>
              ),
            },
          ],
        },
        {
          path: 'plan',
          children: [
            {
              index: true,
              element: (
                <ProtectedContent permission="plan:view">
                  <PlanSchedule />
                </ProtectedContent>
              ),
            },
            {
              path: 'work-orders',
              element: (
                <ProtectedContent permission="plan:view">
                  <WorkOrderList />
                </ProtectedContent>
              ),
            },
          ],
        },
        {
          path: 'execution',
          children: [
            {
              index: true,
              element: (
                <ProtectedContent permission="execution:view">
                  <WorkStation />
                </ProtectedContent>
              ),
            },
            {
              path: 'monitor',
              element: (
                <ProtectedContent permission="execution:view">
                  <EquipmentMonitor />
                </ProtectedContent>
              ),
            },
            {
              path: 'maintenance',
              element: (
                <ProtectedContent permission="maintenance:view">
                  <MaintenanceList />
                </ProtectedContent>
              ),
            },
          ],
        },
        {
          path: 'quality',
          children: [
            {
              index: true,
              element: (
                <ProtectedContent permission="quality:view">
                  <QualityInspection />
                </ProtectedContent>
              ),
            },
            {
              path: 'defects',
              element: (
                <ProtectedContent permission="quality:view">
                  <DefectList />
                </ProtectedContent>
              ),
            },
          ],
        },
        {
          path: 'logistics',
          children: [
            {
              index: true,
              element: (
                <ProtectedContent permission="logistics:view">
                  <JITDelivery />
                </ProtectedContent>
              ),
            },
            {
              path: 'agv',
              element: (
                <ProtectedContent permission="logistics:view">
                  <AGVSchedule />
                </ProtectedContent>
              ),
            },
          ],
        },
        {
          path: 'energy',
          element: (
            <ProtectedContent permission="energy:view">
              <EnergyManagement />
            </ProtectedContent>
          ),
        },
        {
          path: 'cost',
          children: [
            {
              index: true,
              element: (
                <ProtectedContent permission="cost:view">
                  <CostAccounting />
                </ProtectedContent>
              ),
            },
            {
              path: 'profit',
              element: (
                <ProtectedContent permission="cost:view">
                  <ProfitAnalysis />
                </ProtectedContent>
              ),
            },
          ],
        },
        {
          path: 'settings',
          children: [
            {
              path: 'users',
              element: (
                <ProtectedContent permission="settings:users">
                  <UserManagement />
                </ProtectedContent>
              ),
            },
            {
              path: 'basic',
              element: (
                <ProtectedContent permission="settings:basic">
                  <BasicData />
                </ProtectedContent>
              ),
            },
          ],
        },
      ],
    },
    { path: '*', element: <Navigate to="/dashboard" replace /> },
  ]);

  return routes;
}
