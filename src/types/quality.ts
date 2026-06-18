export type InspectionResult = 'pass' | 'fail' | 'rework';
export type DefectLevel = 'minor' | 'major' | 'critical';

export interface QualityInspection {
  id: string;
  inspectionNo: string;
  workOrderId: string;
  workOrderNo: string;
  productName: string;
  batchNo: string;
  inspectTime: string;
  inspector: string;
  method: 'manual' | 'vision';
  totalQuantity: number;
  passQuantity: number;
  defectQuantity: number;
  passRate: number;
  result: InspectionResult;
  imageUrl?: string;
  defectRecords: DefectRecord[];
  remark?: string;
}

export const inspectionResultLabels: Record<InspectionResult, string> = {
  pass: '合格',
  fail: '不合格',
  rework: '返工',
};

export interface DefectRecord {
  id: string;
  inspectionId: string;
  defectType: string;
  defectDescription: string;
  defectLevel: DefectLevel;
  quantity: number;
  cause?: string;
  measure?: string;
  position?: string;
  isLocked: boolean;
  handler?: string;
  handleTime?: string;
  imageUrl?: string;
}

export const defectLevelLabels: Record<DefectLevel, string> = {
  minor: '轻微',
  major: '严重',
  critical: '致命',
};

export const defectTypes = [
  { code: 'surface_scratch', name: '表面划痕' },
  { code: 'dimension_error', name: '尺寸超差' },
  { code: 'material_defect', name: '材料缺陷' },
  { code: 'assembly_error', name: '装配错误' },
  { code: 'welding_defect', name: '焊接缺陷' },
  { code: 'paint_defect', name: '涂装缺陷' },
  { code: 'contamination', name: '污染/异物' },
  { code: 'crack', name: '裂纹' },
  { code: 'deformation', name: '变形' },
  { code: 'missing_part', name: '缺件' },
];
