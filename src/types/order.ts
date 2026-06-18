export type OrderStatus = 'pending' | 'planned' | 'producing' | 'completed' | 'closed';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Order {
  id: string;
  orderNo: string;
  productName: string;
  productCode: string;
  quantity: number;
  unit: string;
  deliveryDate: string;
  customer: string;
  status: OrderStatus;
  bomId: string;
  priority: Priority;
  createTime: string;
  remark?: string;
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: '待排产',
  planned: '已排产',
  producing: '生产中',
  completed: '已完成',
  closed: '已结案',
};

export const priorityLabels: Record<Priority, string> = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急',
};

export interface BOM {
  id: string;
  bomNo: string;
  productName: string;
  productCode: string;
  version: string;
  status: 'draft' | 'approved' | 'obsolete';
  items: BOMItem[];
  createTime: string;
}

export interface BOMItem {
  id: string;
  materialId: string;
  materialName: string;
  materialCode: string;
  specification?: string;
  quantity: number;
  unit: string;
  level: number;
  parentId?: string;
  remark?: string;
}

export interface Material {
  id: string;
  materialCode: string;
  materialName: string;
  specification: string;
  unit: string;
  unitPrice: number;
  category: string;
}

export interface Inventory {
  id: string;
  materialId: string;
  materialName: string;
  materialCode: string;
  warehouse: string;
  location: string;
  quantity: number;
  safeStock: number;
  updateTime: string;
}

export interface PurchaseRequest {
  id: string;
  requestNo: string;
  orderId: string;
  orderNo: string;
  materialId: string;
  materialName: string;
  materialCode: string;
  specification?: string;
  quantity: number;
  unit: string;
  reason: string;
  status: 'pending' | 'approved' | 'purchasing' | 'received';
  createTime: string;
}

export const purchaseStatusLabels: Record<string, string> = {
  pending: '待审批',
  approved: '已批准',
  purchasing: '采购中',
  received: '已到货',
};
