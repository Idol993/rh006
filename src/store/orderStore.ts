import { create } from 'zustand';
import type { Order, BOM, Inventory, PurchaseRequest } from '@/types/order';
import {
  mockOrders,
  mockBOMs,
  mockInventories,
  mockPurchaseRequests,
  checkInventorySufficiency,
  calculateMaterialRequirement,
} from '@/services/mock/orders';

interface OrderState {
  orders: Order[];
  boms: BOM[];
  inventories: Inventory[];
  purchaseRequests: PurchaseRequest[];
  selectedOrder: Order | null;
  loading: boolean;

  fetchOrders: () => void;
  fetchBOMs: () => void;
  fetchInventories: () => void;
  fetchPurchaseRequests: () => void;
  setSelectedOrder: (order: Order | null) => void;
  addOrder: (order: Omit<Order, 'id' | 'createTime'>) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  checkInventory: (bomId: string, quantity: number) => ReturnType<typeof checkInventorySufficiency>;
  calculateRequirements: (bomId: string, quantity: number) => ReturnType<typeof calculateMaterialRequirement>;
  createPurchaseRequest: (data: Omit<PurchaseRequest, 'id' | 'createTime'>) => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: mockOrders,
  boms: mockBOMs,
  inventories: mockInventories,
  purchaseRequests: mockPurchaseRequests,
  selectedOrder: null,
  loading: false,

  fetchOrders: () => {
    set({ loading: true });
    set({ orders: mockOrders, loading: false });
  },

  fetchBOMs: () => {
    set({ boms: mockBOMs });
  },

  fetchInventories: () => {
    set({ inventories: mockInventories });
  },

  fetchPurchaseRequests: () => {
    set({ purchaseRequests: mockPurchaseRequests });
  },

  setSelectedOrder: (order) => set({ selectedOrder: order }),

  addOrder: (order) => {
    const newOrder: Order = {
      ...order,
      id: `O${Date.now()}`,
      createTime: new Date().toISOString(),
    };
    set((state) => ({ orders: [newOrder, ...state.orders] }));
  },

  updateOrder: (id, updates) => {
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? { ...o, ...updates } : o)),
    }));
  },

  deleteOrder: (id) => {
    set((state) => ({
      orders: state.orders.filter((o) => o.id !== id),
    }));
  },

  checkInventory: (bomId, quantity) => {
    return checkInventorySufficiency(bomId, quantity);
  },

  calculateRequirements: (bomId, quantity) => {
    return calculateMaterialRequirement(bomId, quantity);
  },

  createPurchaseRequest: (data) => {
    const newRequest: PurchaseRequest = {
      ...data,
      id: `PR${Date.now()}`,
      createTime: new Date().toISOString(),
    };
    set((state) => ({ purchaseRequests: [newRequest, ...state.purchaseRequests] }));
  },
}));
