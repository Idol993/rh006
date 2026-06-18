import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WorkOrder, Equipment, MaintenanceOrder, EquipmentRealtimeData } from '@/types/production';
import {
  mockWorkOrders,
  mockEquipments,
  mockMaintenanceOrders,
  generateRealtimeData,
} from '@/services/mock/production';

interface NewMaintenanceOrderInput {
  equipmentId: string;
  equipmentName: string;
  workshop: string;
  faultType: string;
  faultDescription: string;
  faultLevel: 'minor' | 'major' | 'critical';
  reporter: string;
}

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
  createMaintenanceOrder: (data: NewMaintenanceOrderInput) => MaintenanceOrder;
  updateMaintenanceOrder: (id: string, updates: Partial<MaintenanceOrder>) => void;
  getRunningWorkOrders: () => WorkOrder[];
  getEquipmentStats: () => { running: number; idle: number; maintenance: number; fault: number };
}

let mtSequence = 0;

export const useProductionStore = create<ProductionState>()(
  persist(
    (set, get) => ({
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
        mtSequence += 1;
        const now = new Date();
        const timestamp = now.getTime();
        const pad4 = (n: number) => String(n).padStart(4, '0');
        const pad2 = (n: number) => String(n).padStart(2, '0');

        const newOrder: MaintenanceOrder = {
          ...data,
          id: `MT-${timestamp}-${mtSequence}`,
          orderNo: `MT-${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${pad4(
            Math.floor((timestamp / 1000) % 10000) + mtSequence
          )}`,
          reportTime: now.toISOString(),
          status: 'pending',
        };

        set((state) => ({
          maintenanceOrders: [newOrder, ...state.maintenanceOrders],
        }));

        return newOrder;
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
    }),
    {
      name: 'mes-production-storage',
      partialize: (state) => ({
        workOrders: state.workOrders,
        maintenanceOrders: state.maintenanceOrders,
      }),
    }
  )
);
