import type { Order, BOM, BOMItem, Material, Inventory, PurchaseRequest } from '@/types/order';

export const mockMaterials: Material[] = [
  { id: 'M001', materialCode: 'MAT-001', materialName: '铝合金板材', specification: '2mm*1220mm*2440mm', unit: '张', unitPrice: 280, category: '金属材料' },
  { id: 'M002', materialCode: 'MAT-002', materialName: '不锈钢棒', specification: 'Φ30mm*3000mm', unit: '根', unitPrice: 150, category: '金属材料' },
  { id: 'M003', materialCode: 'MAT-003', materialName: '铜排', specification: '10mm*80mm*6000mm', unit: '根', unitPrice: 320, category: '金属材料' },
  { id: 'M004', materialCode: 'MAT-004', materialName: '工程塑料板', specification: '10mm*1000mm*2000mm', unit: '张', unitPrice: 450, category: '塑料材料' },
  { id: 'M005', materialCode: 'MAT-005', materialName: '密封圈', specification: 'Φ50mm NBR', unit: '个', unitPrice: 5.5, category: '密封件' },
  { id: 'M006', materialCode: 'MAT-006', materialName: '轴承', specification: '6205-2RS', unit: '个', unitPrice: 28, category: '传动件' },
  { id: 'M007', materialCode: 'MAT-007', materialName: '内六角螺栓', specification: 'M8*30mm 8.8级', unit: '个', unitPrice: 0.8, category: '紧固件' },
  { id: 'M008', materialCode: 'MAT-008', materialName: '伺服电机', specification: '1kW 220V', unit: '台', unitPrice: 2800, category: '电气件' },
  { id: 'M009', materialCode: 'MAT-009', materialName: 'PLC控制器', specification: '32点输入输出', unit: '台', unitPrice: 4500, category: '电气件' },
  { id: 'M010', materialCode: 'MAT-010', materialName: '触摸屏', specification: '10寸 HMI', unit: '台', unitPrice: 1800, category: '电气件' },
];

export const mockInventories: Inventory[] = [
  { id: 'I001', materialId: 'M001', materialName: '铝合金板材', materialCode: 'MAT-001', warehouse: '原料仓', location: 'A-01-01', quantity: 156, safeStock: 50, updateTime: '2025-06-18 08:30:00' },
  { id: 'I002', materialId: 'M002', materialName: '不锈钢棒', materialCode: 'MAT-002', warehouse: '原料仓', location: 'A-02-03', quantity: 89, safeStock: 30, updateTime: '2025-06-18 08:30:00' },
  { id: 'I003', materialId: 'M003', materialName: '铜排', materialCode: 'MAT-003', warehouse: '原料仓', location: 'A-03-02', quantity: 45, safeStock: 20, updateTime: '2025-06-18 08:30:00' },
  { id: 'I004', materialId: 'M004', materialName: '工程塑料板', materialCode: 'MAT-004', warehouse: '原料仓', location: 'B-01-01', quantity: 72, safeStock: 25, updateTime: '2025-06-18 08:30:00' },
  { id: 'I005', materialId: 'M005', materialName: '密封圈', materialCode: 'MAT-005', warehouse: '配件仓', location: 'C-01-05', quantity: 580, safeStock: 200, updateTime: '2025-06-18 08:30:00' },
  { id: 'I006', materialId: 'M006', materialName: '轴承', materialCode: 'MAT-006', warehouse: '配件仓', location: 'C-02-01', quantity: 320, safeStock: 100, updateTime: '2025-06-18 08:30:00' },
  { id: 'I007', materialId: 'M007', materialName: '内六角螺栓', materialCode: 'MAT-007', warehouse: '配件仓', location: 'C-03-03', quantity: 8500, safeStock: 2000, updateTime: '2025-06-18 08:30:00' },
  { id: 'I008', materialId: 'M008', materialName: '伺服电机', materialCode: 'MAT-008', warehouse: '电气仓', location: 'D-01-02', quantity: 28, safeStock: 10, updateTime: '2025-06-18 08:30:00' },
  { id: 'I009', materialId: 'M009', materialName: 'PLC控制器', materialCode: 'MAT-009', warehouse: '电气仓', location: 'D-02-01', quantity: 15, safeStock: 5, updateTime: '2025-06-18 08:30:00' },
  { id: 'I010', materialId: 'M010', materialName: '触摸屏', materialCode: 'MAT-010', warehouse: '电气仓', location: 'D-02-02', quantity: 22, safeStock: 8, updateTime: '2025-06-18 08:30:00' },
];

export const mockBOMs: BOM[] = [
  {
    id: 'B001',
    bomNo: 'BOM-2025-001',
    productName: '智能输送线模组',
    productCode: 'PROD-001',
    version: 'V1.2',
    status: 'approved',
    createTime: '2025-03-15',
    items: [
      { id: 'BI001', materialId: 'M001', materialName: '铝合金板材', materialCode: 'MAT-001', specification: '2mm*1220mm*2440mm', quantity: 2, unit: '张', level: 1 },
      { id: 'BI002', materialId: 'M006', materialName: '轴承', materialCode: 'MAT-006', specification: '6205-2RS', quantity: 8, unit: '个', level: 1 },
      { id: 'BI003', materialId: 'M008', materialName: '伺服电机', materialCode: 'MAT-008', specification: '1kW 220V', quantity: 2, unit: '台', level: 1 },
      { id: 'BI004', materialId: 'M007', materialName: '内六角螺栓', materialCode: 'MAT-007', specification: 'M8*30mm 8.8级', quantity: 48, unit: '个', level: 1 },
      { id: 'BI005', materialId: 'M005', materialName: '密封圈', materialCode: 'MAT-005', specification: 'Φ50mm NBR', quantity: 4, unit: '个', level: 2, parentId: 'BI002' },
    ],
  },
  {
    id: 'B002',
    bomNo: 'BOM-2025-002',
    productName: '精密机械臂关节',
    productCode: 'PROD-002',
    version: 'V2.0',
    status: 'approved',
    createTime: '2025-04-20',
    items: [
      { id: 'BI006', materialId: 'M002', materialName: '不锈钢棒', materialCode: 'MAT-002', specification: 'Φ30mm*3000mm', quantity: 1, unit: '根', level: 1 },
      { id: 'BI007', materialId: 'M003', materialName: '铜排', materialCode: 'MAT-003', specification: '10mm*80mm*6000mm', quantity: 0.5, unit: '根', level: 1 },
      { id: 'BI008', materialId: 'M004', materialName: '工程塑料板', materialCode: 'MAT-004', specification: '10mm*1000mm*2000mm', quantity: 0.5, unit: '张', level: 1 },
      { id: 'BI009', materialId: 'M009', materialName: 'PLC控制器', materialCode: 'MAT-009', specification: '32点输入输出', quantity: 1, unit: '台', level: 1 },
      { id: 'BI010', materialId: 'M010', materialName: '触摸屏', materialCode: 'MAT-010', specification: '10寸 HMI', quantity: 1, unit: '台', level: 1 },
    ],
  },
];

export const mockOrders: Order[] = [
  {
    id: 'O001',
    orderNo: 'SO-20250618-001',
    productName: '智能输送线模组',
    productCode: 'PROD-001',
    quantity: 50,
    unit: '台',
    deliveryDate: '2025-07-15',
    customer: '华星科技有限公司',
    status: 'producing',
    bomId: 'B001',
    priority: 'high',
    createTime: '2025-06-10 09:30:00',
    remark: '加急订单，需提前交付',
  },
  {
    id: 'O002',
    orderNo: 'SO-20250618-002',
    productName: '精密机械臂关节',
    productCode: 'PROD-002',
    quantity: 30,
    unit: '套',
    deliveryDate: '2025-07-25',
    customer: '盛达机器人股份有限公司',
    status: 'planned',
    bomId: 'B002',
    priority: 'medium',
    createTime: '2025-06-12 14:20:00',
    remark: '标准订单',
  },
  {
    id: 'O003',
    orderNo: 'SO-20250618-003',
    productName: '智能输送线模组',
    productCode: 'PROD-001',
    quantity: 100,
    unit: '台',
    deliveryDate: '2025-08-10',
    customer: '联创自动化设备有限公司',
    status: 'pending',
    bomId: 'B001',
    priority: 'medium',
    createTime: '2025-06-15 10:00:00',
  },
  {
    id: 'O004',
    orderNo: 'SO-20250618-004',
    productName: '精密机械臂关节',
    productCode: 'PROD-002',
    quantity: 20,
    unit: '套',
    deliveryDate: '2025-07-05',
    customer: '恒泰重工集团',
    status: 'completed',
    bomId: 'B002',
    priority: 'urgent',
    createTime: '2025-05-20 08:00:00',
    remark: '已完成，等待验收',
  },
  {
    id: 'O005',
    orderNo: 'SO-20250618-005',
    productName: '智能输送线模组',
    productCode: 'PROD-001',
    quantity: 80,
    unit: '台',
    deliveryDate: '2025-07-30',
    customer: '新海智能制造有限公司',
    status: 'pending',
    bomId: 'B001',
    priority: 'low',
    createTime: '2025-06-17 16:45:00',
  },
  {
    id: 'O006',
    orderNo: 'SO-20250618-006',
    productName: '精密机械臂关节',
    productCode: 'PROD-002',
    quantity: 50,
    unit: '套',
    deliveryDate: '2025-08-20',
    customer: '远景科技股份有限公司',
    status: 'closed',
    bomId: 'B002',
    priority: 'medium',
    createTime: '2025-04-10 09:00:00',
    remark: '已结案',
  },
];

export const mockPurchaseRequests: PurchaseRequest[] = [
  {
    id: 'PR001',
    requestNo: 'PR-2025-0601',
    orderId: 'O003',
    orderNo: 'SO-20250618-003',
    materialId: 'M008',
    materialName: '伺服电机',
    materialCode: 'MAT-008',
    specification: '1kW 220V',
    quantity: 172,
    unit: '台',
    reason: '生产订单需求，库存不足',
    status: 'approved',
    createTime: '2025-06-16 10:30:00',
  },
  {
    id: 'PR002',
    requestNo: 'PR-2025-0602',
    orderId: 'O003',
    orderNo: 'SO-20250618-003',
    materialId: 'M009',
    materialName: 'PLC控制器',
    materialCode: 'MAT-009',
    quantity: 85,
    unit: '台',
    reason: '生产订单需求，库存不足',
    status: 'pending',
    createTime: '2025-06-17 14:20:00',
  },
  {
    id: 'PR003',
    requestNo: 'PR-2025-0603',
    orderId: 'O005',
    orderNo: 'SO-20250618-005',
    materialId: 'M001',
    materialName: '铝合金板材',
    materialCode: 'MAT-001',
    quantity: 4,
    unit: '张',
    reason: '安全库存补充',
    status: 'purchasing',
    createTime: '2025-06-15 09:00:00',
  },
  {
    id: 'PR004',
    requestNo: 'PR-2025-0604',
    orderId: 'O002',
    orderNo: 'SO-20250618-002',
    materialId: 'M010',
    materialName: '触摸屏',
    materialCode: 'MAT-010',
    quantity: 8,
    unit: '台',
    reason: '订单需求，库存低于安全线',
    status: 'received',
    createTime: '2025-06-12 16:00:00',
  },
];

export function getOrders(): Order[] {
  return mockOrders;
}

export function getOrderById(id: string): Order | undefined {
  return mockOrders.find((o) => o.id === id);
}

export function getBOMs(): BOM[] {
  return mockBOMs;
}

export function getBOMById(id: string): BOM | undefined {
  return mockBOMs.find((b) => b.id === id);
}

export function getInventories(): Inventory[] {
  return mockInventories;
}

export function getInventoryByMaterialId(materialId: string): Inventory | undefined {
  return mockInventories.find((i) => i.materialId === materialId);
}

export function getPurchaseRequests(): PurchaseRequest[] {
  return mockPurchaseRequests;
}

export function calculateMaterialRequirement(bomId: string, quantity: number): BOMItem[] {
  const bom = getBOMById(bomId);
  if (!bom) return [];
  return bom.items.map((item) => ({
    ...item,
    quantity: Number((item.quantity * quantity).toFixed(2)),
  }));
}

export function checkInventorySufficiency(bomId: string, quantity: number): { sufficient: boolean; shortages: { material: BOMItem; required: number; available: number; shortage: number }[] } {
  const requirements = calculateMaterialRequirement(bomId, quantity);
  const shortages: { material: BOMItem; required: number; available: number; shortage: number }[] = [];

  for (const req of requirements) {
    const inventory = getInventoryByMaterialId(req.materialId);
    const available = inventory?.quantity || 0;
    if (available < req.quantity) {
      shortages.push({
        material: req,
        required: req.quantity,
        available,
        shortage: Number((req.quantity - available).toFixed(2)),
      });
    }
  }

  return {
    sufficient: shortages.length === 0,
    shortages,
  };
}
