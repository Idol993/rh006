export type WorkOrderStatus = 'pending' | 'ready' | 'running' | 'paused' | 'completed' | 'closed';
export type EquipmentStatus = 'running' | 'idle' | 'maintenance' | 'fault';
export type MaintenanceStatus = 'pending' | 'processing' | 'completed' | 'verified';
export type FaultLevel = 'minor' | 'major' | 'critical';

export interface WorkOrder {
  id: string;
  workOrderNo: string;
  orderId: string;
  orderNo: string;
  productName: string;
  productCode: string;
  quantity: number;
  completedQuantity: number;
  defectQuantity: number;
  equipmentId: string;
  equipmentName: string;
  workshop: string;
  processName: string;
  processSeq: number;
  operatorId?: string;
  operatorName?: string;
  team?: string;
  plannedStartTime: string;
  plannedEndTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  status: WorkOrderStatus;
  priority: number;
  createTime: string;
  remark?: string;
}

export const workOrderStatusLabels: Record<WorkOrderStatus, string> = {
  pending: '待下发',
  ready: '已就绪',
  running: '执行中',
  paused: '已暂停',
  completed: '已完成',
  closed: '已关闭',
};

export interface Equipment {
  id: string;
  equipmentNo: string;
  equipmentName: string;
  type: string;
  workshop: string;
  location: string;
  status: EquipmentStatus;
  ratedPower: number;
  ratedSpeed: number;
  ratedTemperature: number;
  installDate: string;
  lastMaintenanceTime?: string;
  description?: string;
}

export const equipmentStatusLabels: Record<EquipmentStatus, string> = {
  running: '运行中',
  idle: '待机',
  maintenance: '维护中',
  fault: '故障',
};

export interface EquipmentRealtimeData {
  equipmentId: string;
  equipmentName: string;
  timestamp: string;
  temperature: number;
  rotationSpeed: number;
  vibration: number;
  pressure: number;
  current: number;
  voltage: number;
  power: number;
  runningStatus: EquipmentStatus;
  runningHours: number;
}

export interface MaintenanceOrder {
  id: string;
  orderNo: string;
  equipmentId: string;
  equipmentName: string;
  workshop: string;
  faultType: string;
  faultDescription: string;
  faultLevel: FaultLevel;
  reporter: string;
  reportTime: string;
  status: MaintenanceStatus;
  assignee?: string;
  assigneeName?: string;
  maintenancePerson?: string;
  processTime?: string;
  completeTime?: string;
  repairContent?: string;
  repairStartTime?: string;
  repairEndTime?: string;
  spareParts?: string;
  cost?: number;
  remark?: string;
}

export const maintenanceStatusLabels: Record<MaintenanceStatus, string> = {
  pending: '待处理',
  processing: '维修中',
  completed: '已完成',
  verified: '已验证',
};

export const faultLevelLabels: Record<FaultLevel, string> = {
  minor: '轻微',
  major: '严重',
  critical: '危急',
};

export interface Process {
  id: string;
  processCode: string;
  processName: string;
  seq: number;
  standardTime: number;
  description?: string;
}
