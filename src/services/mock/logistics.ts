import type { MaterialDelivery, AGV, Warehouse } from '@/types/logistics';

export const mockWarehouses: Warehouse[] = [
  { id: 'W001', warehouseNo: 'WH-001', warehouseName: '原料仓库', type: '原料', area: 2000, locationCount: 500, manager: '仓管员A', description: '主要存放生产原材料' },
  { id: 'W002', warehouseNo: 'WH-002', warehouseName: '半成品仓库', type: '半成品', area: 1500, locationCount: 300, manager: '仓管员B', description: '存放加工完成的半成品' },
  { id: 'W003', warehouseNo: 'WH-003', warehouseName: '成品仓库', type: '成品', area: 1800, locationCount: 400, manager: '仓管员C', description: '存放最终成品等待发货' },
  { id: 'W004', warehouseNo: 'WH-004', warehouseName: '配件仓库', type: '配件', area: 800, locationCount: 200, manager: '仓管员D', description: '存放零配件和工装夹具' },
];

export const mockDeliveries: MaterialDelivery[] = [
  {
    id: 'D001',
    deliveryNo: 'DL-20250618-001',
    workOrderId: 'WO001',
    workOrderNo: 'WO-20250618-001',
    materialId: 'M001',
    materialName: '铝合金板材',
    materialCode: 'MAT-001',
    specification: '2mm*1220mm*2440mm',
    quantity: 10,
    unit: '张',
    fromLocation: '原料仓-A-01-01',
    toLocation: '生产一车间-A区-工位1',
    agvId: 'AGV001',
    agvNo: 'AGV-01',
    status: 'delivering',
    plannedTime: '2025-06-18 10:00:00',
    actualDepartureTime: '2025-06-18 10:05:00',
    operator: '仓管员A',
    remark: 'JIT配送',
  },
  {
    id: 'D002',
    deliveryNo: 'DL-20250618-002',
    workOrderId: 'WO002',
    workOrderNo: 'WO-20250618-002',
    materialId: 'M006',
    materialName: '轴承',
    materialCode: 'MAT-006',
    specification: '6205-2RS',
    quantity: 120,
    unit: '个',
    fromLocation: '配件仓-C-02-01',
    toLocation: '生产一车间-A区-工位2',
    agvId: 'AGV002',
    agvNo: 'AGV-02',
    status: 'arrived',
    plannedTime: '2025-06-18 08:30:00',
    actualDepartureTime: '2025-06-18 08:35:00',
    actualArrivalTime: '2025-06-18 08:42:00',
    operator: '仓管员A',
  },
  {
    id: 'D003',
    deliveryNo: 'DL-20250618-003',
    workOrderId: 'WO003',
    workOrderNo: 'WO-20250618-003',
    materialId: 'M002',
    materialName: '不锈钢棒',
    materialCode: 'MAT-002',
    specification: 'Φ30mm*3000mm',
    quantity: 5,
    unit: '根',
    fromLocation: '原料仓-A-02-03',
    toLocation: '生产二车间-C区-工位1',
    status: 'pending',
    plannedTime: '2025-06-18 13:00:00',
    operator: '仓管员B',
    remark: '待生产进度触发',
  },
  {
    id: 'D004',
    deliveryNo: 'DL-20250618-004',
    workOrderId: 'WO001',
    workOrderNo: 'WO-20250618-001',
    materialId: 'M008',
    materialName: '伺服电机',
    materialCode: 'MAT-008',
    specification: '1kW 220V',
    quantity: 20,
    unit: '台',
    fromLocation: '电气仓-D-01-02',
    toLocation: '装配车间-E区',
    agvId: 'AGV003',
    agvNo: 'AGV-03',
    status: 'confirmed',
    plannedTime: '2025-06-17 14:00:00',
    actualDepartureTime: '2025-06-17 14:10:00',
    actualArrivalTime: '2025-06-17 14:25:00',
    operator: '仓管员C',
  },
  {
    id: 'D005',
    deliveryNo: 'DL-20250618-005',
    workOrderId: 'WO002',
    workOrderNo: 'WO-20250618-002',
    materialId: 'M007',
    materialName: '内六角螺栓',
    materialCode: 'MAT-007',
    specification: 'M8*30mm 8.8级',
    quantity: 1000,
    unit: '个',
    fromLocation: '配件仓-C-03-03',
    toLocation: '生产一车间-A区-工位2',
    status: 'pending',
    plannedTime: '2025-06-18 15:00:00',
    operator: '仓管员A',
  },
];

export const mockAGVs: AGV[] = [
  {
    id: 'AGV001',
    agvNo: 'AGV-01',
    name: '搬运机器人1号',
    status: 'working',
    battery: 85,
    currentPosition: { x: 45, y: 60 },
    targetPosition: { x: 80, y: 30 },
    currentTaskId: 'D001',
    currentDeliveryNo: 'DL-20250618-001',
    speed: 1.2,
    loadCapacity: 500,
    currentLoad: 280,
    totalWorkshop: '全厂',
    lastMaintenanceDate: '2025-05-20',
  },
  {
    id: 'AGV002',
    agvNo: 'AGV-02',
    name: '搬运机器人2号',
    status: 'idle',
    battery: 92,
    currentPosition: { x: 20, y: 20 },
    speed: 1.2,
    loadCapacity: 500,
    currentLoad: 0,
    totalWorkshop: '全厂',
    lastMaintenanceDate: '2025-05-25',
  },
  {
    id: 'AGV003',
    agvNo: 'AGV-03',
    name: '搬运机器人3号',
    status: 'charging',
    battery: 35,
    currentPosition: { x: 90, y: 90 },
    speed: 0,
    loadCapacity: 500,
    currentLoad: 0,
    totalWorkshop: '全厂',
    lastMaintenanceDate: '2025-06-01',
  },
  {
    id: 'AGV004',
    agvNo: 'AGV-04',
    name: '搬运机器人4号',
    status: 'fault',
    battery: 60,
    currentPosition: { x: 55, y: 45 },
    speed: 0,
    loadCapacity: 500,
    currentLoad: 150,
    totalWorkshop: '全厂',
    lastMaintenanceDate: '2025-04-15',
  },
  {
    id: 'AGV005',
    agvNo: 'AGV-05',
    name: '搬运机器人5号',
    status: 'working',
    battery: 78,
    currentPosition: { x: 30, y: 70 },
    targetPosition: { x: 60, y: 50 },
    currentTaskId: 'D003',
    speed: 1.0,
    loadCapacity: 800,
    currentLoad: 450,
    totalWorkshop: '全厂',
    lastMaintenanceDate: '2025-05-30',
  },
];

export function getDeliveries(): MaterialDelivery[] {
  return mockDeliveries;
}

export function getDeliveryById(id: string): MaterialDelivery | undefined {
  return mockDeliveries.find((d) => d.id === id);
}

export function getAGVs(): AGV[] {
  return mockAGVs;
}

export function getAGVById(id: string): AGV | undefined {
  return mockAGVs.find((a) => a.id === id);
}

export function getWarehouses(): Warehouse[] {
  return mockWarehouses;
}

export function updateAGVPosition(agvId: string): AGV | null {
  const agv = mockAGVs.find((a) => a.id === agvId);
  if (!agv || !agv.targetPosition) return null;

  const dx = agv.targetPosition.x - agv.currentPosition.x;
  const dy = agv.targetPosition.y - agv.currentPosition.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < 2) {
    agv.currentPosition = { ...agv.targetPosition };
    agv.status = 'idle';
    agv.targetPosition = undefined;
    agv.currentTaskId = undefined;
    agv.currentDeliveryNo = undefined;
  } else {
    const speed = 1.5;
    const ratio = speed / dist;
    agv.currentPosition.x += dx * ratio;
    agv.currentPosition.y += dy * ratio;
  }

  return agv;
}
