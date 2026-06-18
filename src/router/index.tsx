import { Navigate, useRoutes } from 'react-router-dom';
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

function PrivateRoute({ children, roles }: { children: React.ReactNode; roles?: UserRole[] }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export default function AppRouter() {
  const routes = useRoutes([
    {
      path: '/login',
      element: <Login />,
    },
    {
      path: '/screen',
      element: <WorkshopScreen />,
    },
    {
      path: '/',
      element: (
        <PrivateRoute>
          <MainLayout />
        </PrivateRoute>
      ),
      children: [
        { index: true, element: <Navigate to="/dashboard" replace /> },
        { path: 'dashboard', element: <Dashboard /> },
        {
          path: 'orders',
          children: [
            { index: true, element: <OrderList /> },
            { path: 'bom', element: <BOMList /> },
            { path: 'purchase', element: <PurchaseRequestList /> },
          ],
        },
        {
          path: 'plan',
          children: [
            { index: true, element: <PlanSchedule /> },
            { path: 'work-orders', element: <WorkOrderList /> },
          ],
        },
        {
          path: 'execution',
          children: [
            { index: true, element: <WorkStation /> },
            { path: 'monitor', element: <EquipmentMonitor /> },
            { path: 'maintenance', element: <MaintenanceList /> },
          ],
        },
        {
          path: 'quality',
          children: [
            { index: true, element: <QualityInspection /> },
            { path: 'defects', element: <DefectList /> },
          ],
        },
        {
          path: 'logistics',
          children: [
            { index: true, element: <JITDelivery /> },
            { path: 'agv', element: <AGVSchedule /> },
          ],
        },
        {
          path: 'energy',
          element: <EnergyManagement />,
        },
        {
          path: 'cost',
          children: [
            { index: true, element: <CostAccounting /> },
            { path: 'profit', element: <ProfitAnalysis /> },
          ],
        },
        {
          path: 'settings',
          children: [
            { path: 'users', element: <UserManagement /> },
            { path: 'basic', element: <BasicData /> },
          ],
        },
      ],
    },
    { path: '*', element: <Navigate to="/dashboard" replace /> },
  ]);

  return routes;
}
