export type DeliveryStatus = 'pending' | 'delivering' | 'arrived' | 'confirmed';
export type AGVStatus = 'idle' | 'working' | 'charging' | 'fault';

export interface MaterialDelivery {
  id: string;
  deliveryNo: string;
  workOrderId: string;
  workOrderNo: string;
  materialId: string;
  materialName: string;
  materialCode: string;
  specification?: string;
  quantity: number;
  unit: string;
  fromLocation: string;
  toLocation: string;
  agvId?: string;
  agvNo?: string;
  status: DeliveryStatus;
  plannedTime: string;
  actualDepartureTime?: string;
  actualArrivalTime?: string;
  operator?: string;
  remark?: string;
}

export const deliveryStatusLabels: Record<DeliveryStatus, string> = {
  pending: '待配送',
  delivering: '配送中',
  arrived: '已送达',
  confirmed: '已确认',
};

export interface AGV {
  id: string;
  agvNo: string;
  name: string;
  status: AGVStatus;
  battery: number;
  currentPosition: { x: number; y: number };
  targetPosition?: { x: number; y: number };
  currentTaskId?: string;
  currentDeliveryNo?: string;
  speed: number;
  loadCapacity: number;
  currentLoad: number;
  totalWorkshop: string;
  lastMaintenanceDate: string;
}

export const agvStatusLabels: Record<AGVStatus, string> = {
  idle: '空闲',
  working: '作业中',
  charging: '充电中',
  fault: '故障',
};

export interface Warehouse {
  id: string;
  warehouseNo: string;
  warehouseName: string;
  type: string;
  area: number;
  locationCount: number;
  manager: string;
  description?: string;
}
