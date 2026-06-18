import { create } from 'zustand';
import type { WorkOrder, Equipment, MaintenanceOrder, EquipmentRealtimeData } from '@/types/production';
import {
  mockWorkOrders,
  mockEquipments,
  mockMaintenanceOrders,
  generateRealtimeData,
} from '@/services/mock/production';

interface ProductionState {
  workOrders: WorkOrder[];
  equipments: Equipment[];
  maintenanceOrders: MaintenanceOrder[];
  realtimeData: Record<string, EquipmentRealtimeData>;
  selectedWorkOrder: WorkOrder | null;
  selectedEquipment: Equipment | null;
  loading: boolean;

  fetchWorkOrders: () => void;
  fetchEquipments: () => void;
  fetchMaintenanceOrders: () => void;
  setSelectedWorkOrder: (wo: WorkOrder | null) => void;
  setSelectedEquipment: (eq: Equipment | null) => void;
  updateRealtimeData: () => void;
  startWorkOrder: (id: string, operatorId: string, operatorName: string) => void;
  pauseWorkOrder: (id: string) => void;
  completeWorkOrder: (id: string, completedQty: number, defectQty: number) => void;
  addWorkOrder: (wo: Omit<WorkOrder, 'id' | 'createTime'>) => void;
  createMaintenanceOrder: (data: Omit<MaintenanceOrder, 'id' | 'orderNo' | 'reportTime' | 'status'>) => void;
  updateMaintenanceOrder: (id: string, updates: Partial<MaintenanceOrder>) => void;
  getRunningWorkOrders: () => WorkOrder[];
  getEquipmentStats: () => { running: number; idle: number; maintenance: number; fault: number };
}

export const useProductionStore = create<ProductionState>((set, get) => ({
  workOrders: mockWorkOrders,
  equipments: mockEquipments,
  maintenanceOrders: mockMaintenanceOrders,
  realtimeData: {},
  selectedWorkOrder: null,
  selectedEquipment: null,
  loading: false,

  fetchWorkOrders: () => {
    set({ loading: true });
    set({ workOrders: mockWorkOrders, loading: false });
  },

  fetchEquipments: () => {
    set({ equipments: mockEquipments });
  },

  fetchMaintenanceOrders: () => {
    set({ maintenanceOrders: mockMaintenanceOrders });
  },

  setSelectedWorkOrder: (wo) => set({ selectedWorkOrder: wo }),
  setSelectedEquipment: (eq) => set({ selectedEquipment: eq }),

  updateRealtimeData: () => {
    const { equipments } = get();
    const realtimeData: Record<string, EquipmentRealtimeData> = {};
    equipments.forEach((eq) => {
      realtimeData[eq.id] = generateRealtimeData(eq);
    });
    set({ realtimeData });
  },

  startWorkOrder: (id, operatorId, operatorName) => {
    set((state) => ({
      workOrders: state.workOrders.map((wo) =>
        wo.id === id
          ? {
              ...wo,
              status: 'running',
              operatorId,
              operatorName,
              actualStartTime: new Date().toISOString(),
            }
          : wo
      ),
    }));
  },

  pauseWorkOrder: (id) => {
    set((state) => ({
      workOrders: state.workOrders.map((wo) =>
        wo.id === id ? { ...wo, status: 'paused' } : wo
      ),
    }));
  },

  completeWorkOrder: (id, completedQty, defectQty) => {
    set((state) => ({
      workOrders: state.workOrders.map((wo) =>
        wo.id === id
          ? {
              ...wo,
              status: 'completed',
              completedQuantity: completedQty,
              defectQuantity: defectQty,
              actualEndTime: new Date().toISOString(),
            }
          : wo
      ),
    }));
  },

  addWorkOrder: (wo) => {
    const newWO: WorkOrder = {
      ...wo,
      id: `WO${Date.now()}`,
      createTime: new Date().toISOString(),
    };
    set((state) => ({ workOrders: [newWO, ...state.workOrders] }));
  },

  createMaintenanceOrder: (data) => {
    const newOrder: MaintenanceOrder = {
      ...data,
      id: `MT${Date.now()}`,
      orderNo: `MT-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(Date.now()).slice(-4)}`,
      reportTime: new Date().toISOString(),
      status: 'pending',
    };
    set((state) => ({ maintenanceOrders: [newOrder, ...state.maintenanceOrders] }));
  },

  updateMaintenanceOrder: (id, updates) => {
    set((state) => ({
      maintenanceOrders: state.maintenanceOrders.map((mo) =>
        mo.id === id ? { ...mo, ...updates } : mo
      ),
    }));
  },

  getRunningWorkOrders: () => {
    return get().workOrders.filter((wo) => wo.status === 'running');
  },

  getEquipmentStats: () => {
    const { equipments } = get();
    return {
      running: equipments.filter((e) => e.status === 'running').length,
      idle: equipments.filter((e) => e.status === 'idle').length,
      maintenance: equipments.filter((e) => e.status === 'maintenance').length,
      fault: equipments.filter((e) => e.status === 'fault').length,
    };
  },
}));
