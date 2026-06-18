export interface CostRecord {
  id: string;
  workOrderId: string;
  workOrderNo: string;
  productName: string;
  productCode: string;
  quantity: number;
  materialCost: number;
  laborCost: number;
  energyCost: number;
  equipmentCost: number;
  otherCost: number;
  totalCost: number;
  unitCost: number;
  unitPrice: number;
  revenue: number;
  profit: number;
  profitRate: number;
  settleTime: string;
  workshop: string;
  team: string;
}

export interface CostSummary {
  period: string;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitRate: number;
  materialCost: number;
  laborCost: number;
  energyCost: number;
  equipmentCost: number;
  otherCost: number;
  orderCount: number;
  outputQuantity: number;
}

export interface ProductProfit {
  productName: string;
  productCode: string;
  quantity: number;
  revenue: number;
  cost: number;
  profit: number;
  profitRate: number;
  unitProfit: number;
}

export interface WorkshopCost {
  workshop: string;
  totalCost: number;
  materialCost: number;
  laborCost: number;
  energyCost: number;
  equipmentCost: number;
  otherCost: number;
  outputValue: number;
  costRate: number;
}
