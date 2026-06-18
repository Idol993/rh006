import type { QualityInspection, DefectRecord } from '@/types/quality';

export const mockInspections: QualityInspection[] = [
  {
    id: 'QI001',
    inspectionNo: 'QI-20250618-001',
    workOrderId: 'WO001',
    workOrderNo: 'WO-20250618-001',
    productName: '智能输送线模组',
    batchNo: 'B20250618001',
    inspectTime: '2025-06-18 10:30:00',
    inspector: '质检员A',
    method: 'vision',
    totalQuantity: 20,
    passQuantity: 19,
    defectQuantity: 1,
    passRate: 95,
    result: 'pass',
    defectRecords: [
      {
        id: 'DR001',
        inspectionId: 'QI001',
        defectType: 'surface_scratch',
        defectDescription: '表面轻微划痕',
        defectLevel: 'minor',
        quantity: 1,
        position: '右侧面',
        isLocked: false,
        cause: '搬运过程中摩擦',
        measure: '抛光处理',
      },
    ],
  },
  {
    id: 'QI002',
    inspectionNo: 'QI-20250618-002',
    workOrderId: 'WO003',
    workOrderNo: 'WO-20250618-003',
    productName: '精密机械臂关节',
    batchNo: 'B20250618002',
    inspectTime: '2025-06-18 09:15:00',
    inspector: '质检员B',
    method: 'vision',
    totalQuantity: 15,
    passQuantity: 15,
    defectQuantity: 0,
    passRate: 100,
    result: 'pass',
    defectRecords: [],
  },
  {
    id: 'QI003',
    inspectionNo: 'QI-20250617-001',
    workOrderId: 'WO003',
    workOrderNo: 'WO-20250618-003',
    productName: '精密机械臂关节',
    batchNo: 'B20250617001',
    inspectTime: '2025-06-17 16:45:00',
    inspector: '质检员A',
    method: 'manual',
    totalQuantity: 10,
    passQuantity: 8,
    defectQuantity: 2,
    passRate: 80,
    result: 'rework',
    defectRecords: [
      {
        id: 'DR002',
        inspectionId: 'QI003',
        defectType: 'dimension_error',
        defectDescription: '直径尺寸超差0.02mm',
        defectLevel: 'major',
        quantity: 1,
        position: '内孔',
        isLocked: true,
        cause: '刀具磨损',
        measure: '更换刀具后返工',
      },
      {
        id: 'DR003',
        inspectionId: 'QI003',
        defectType: 'surface_scratch',
        defectDescription: '表面划痕',
        defectLevel: 'minor',
        quantity: 1,
        position: '外圆',
        isLocked: false,
        cause: '装夹不当',
        measure: '抛光',
      },
    ],
  },
  {
    id: 'QI004',
    inspectionNo: 'QI-20250616-001',
    workOrderId: 'WO001',
    workOrderNo: 'WO-20250618-001',
    productName: '智能输送线模组',
    batchNo: 'B20250616001',
    inspectTime: '2025-06-16 14:20:00',
    inspector: '质检员B',
    method: 'vision',
    totalQuantity: 25,
    passQuantity: 23,
    defectQuantity: 2,
    passRate: 92,
    result: 'pass',
    defectRecords: [
      {
        id: 'DR004',
        inspectionId: 'QI004',
        defectType: 'assembly_error',
        defectDescription: '装配间隙过大',
        defectLevel: 'major',
        quantity: 1,
        position: '连接处',
        isLocked: true,
        cause: '配件尺寸偏差',
        measure: '更换配件',
      },
      {
        id: 'DR005',
        inspectionId: 'QI004',
        defectType: 'contamination',
        defectDescription: '表面油污',
        defectLevel: 'minor',
        quantity: 1,
        position: '顶面',
        isLocked: false,
        cause: '清洁不彻底',
        measure: '重新清洁',
      },
    ],
  },
];

export const mockDefectRecords: DefectRecord[] = [
  {
    id: 'DR006',
    inspectionId: 'QI005',
    defectType: 'welding_defect',
    defectDescription: '焊接气孔',
    defectLevel: 'critical',
    quantity: 1,
    position: '焊缝A区',
    isLocked: true,
    handler: '质量工程师',
    handleTime: '2025-06-17 10:00:00',
    cause: '焊接参数不当',
    measure: '报废处理，优化焊接参数',
  },
  {
    id: 'DR007',
    inspectionId: 'QI006',
    defectType: 'crack',
    defectDescription: '微裂纹',
    defectLevel: 'critical',
    quantity: 1,
    position: '应力集中处',
    isLocked: true,
    cause: '材料内应力',
    measure: '热处理工艺调整',
  },
  {
    id: 'DR008',
    inspectionId: 'QI007',
    defectType: 'deformation',
    defectDescription: '轻微变形',
    defectLevel: 'minor',
    quantity: 2,
    position: '边缘',
    isLocked: false,
    cause: '热处理变形',
    measure: '校正处理',
  },
];

export function getInspections(): QualityInspection[] {
  return mockInspections;
}

export function getInspectionById(id: string): QualityInspection | undefined {
  return mockInspections.find((i) => i.id === id);
}

export function getDefectRecords(): DefectRecord[] {
  return [
    ...mockInspections.flatMap((i) => i.defectRecords),
    ...mockDefectRecords,
  ];
}

export function getPassRateTrend(days: number = 7): { date: string; passRate: number; total: number; defect: number }[] {
  const trend = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const baseRate = 92 + Math.random() * 6;
    trend.push({
      date: dateStr,
      passRate: Number(baseRate.toFixed(1)),
      total: Math.floor(80 + Math.random() * 80),
      defect: Math.floor(2 + Math.random() * 10),
    });
  }
  return trend;
}

export function getDefectTypeStats(): { type: string; name: string; count: number; percentage: number }[] {
  const stats = [
    { type: 'surface_scratch', name: '表面划痕', count: 15 },
    { type: 'dimension_error', name: '尺寸超差', count: 8 },
    { type: 'assembly_error', name: '装配错误', count: 5 },
    { type: 'welding_defect', name: '焊接缺陷', count: 3 },
    { type: 'contamination', name: '污染/异物', count: 10 },
    { type: 'crack', name: '裂纹', count: 2 },
    { type: 'deformation', name: '变形', count: 4 },
    { type: 'material_defect', name: '材料缺陷', count: 3 },
  ];
  const total = stats.reduce((sum, s) => sum + s.count, 0);
  return stats.map((s) => ({ ...s, percentage: Number(((s.count / total) * 100).toFixed(1)) }));
}
