import type { CostRecord, CostSummary, ProductProfit, WorkshopCost } from '@/types/cost';
import { mockOrders } from './orders';
import { mockWorkOrders, mockEquipments } from './production';

export const mockCostRecords: CostRecord[] = mockWorkOrders
  .filter((wo) => wo.status === 'completed' || wo.status === 'closed')
  .map((wo, index) => {
    const order = mockOrders.find((o) => o.id === wo.orderId);
    const quantity = wo.completedQuantity || wo.quantity;
    const materialCost = quantity * (500 + Math.random() * 300);
    const laborCost = quantity * (80 + Math.random() * 40);
    const energyCost = quantity * (30 + Math.random() * 20);
    const equipmentCost = quantity * (50 + Math.random() * 30);
    const otherCost = quantity * (20 + Math.random() * 10);
    const totalCost = materialCost + laborCost + energyCost + equipmentCost + otherCost;
    const unitPrice = totalCost / quantity * (1.2 + Math.random() * 0.3);
    const revenue = quantity * unitPrice;
    const profit = revenue - totalCost;
    const profitRate = (profit / revenue) * 100;

    return {
      id: `CR-${wo.id}`,
      workOrderId: wo.id,
      workOrderNo: wo.workOrderNo,
      productName: wo.productName,
      productCode: wo.productCode,
      quantity,
      materialCost: Number(materialCost.toFixed(2)),
      laborCost: Number(laborCost.toFixed(2)),
      energyCost: Number(energyCost.toFixed(2)),
      equipmentCost: Number(equipmentCost.toFixed(2)),
      otherCost: Number(otherCost.toFixed(2)),
      totalCost: Number(totalCost.toFixed(2)),
      unitCost: Number((totalCost / quantity).toFixed(2)),
      unitPrice: Number(unitPrice.toFixed(2)),
      revenue: Number(revenue.toFixed(2)),
      profit: Number(profit.toFixed(2)),
      profitRate: Number(profitRate.toFixed(2)),
      settleTime: `2025-06-${10 + index} 17:30:00`,
      workshop: wo.workshop,
      team: wo.team || '甲组',
    };
  });

export function getCostRecords(): CostRecord[] {
  return mockCostRecords;
}

export function getCostSummary(period: 'month' | 'quarter' | 'year' = 'month'): CostSummary {
  const records = mockCostRecords;
  const totalRevenue = records.reduce((sum, r) => sum + r.revenue, 0);
  const totalCost = records.reduce((sum, r) => sum + r.totalCost, 0);
  const totalProfit = records.reduce((sum, r) => sum + r.profit, 0);
  const materialCost = records.reduce((sum, r) => sum + r.materialCost, 0);
  const laborCost = records.reduce((sum, r) => sum + r.laborCost, 0);
  const energyCost = records.reduce((sum, r) => sum + r.energyCost, 0);
  const equipmentCost = records.reduce((sum, r) => sum + r.equipmentCost, 0);
  const otherCost = records.reduce((sum, r) => sum + r.otherCost, 0);
  const totalQuantity = records.reduce((sum, r) => sum + r.quantity, 0);

  return {
    period: period === 'month' ? '2025年6月' : period === 'quarter' ? '2025年Q2' : '2025年',
    totalRevenue: Number(totalRevenue.toFixed(2)),
    totalCost: Number(totalCost.toFixed(2)),
    totalProfit: Number(totalProfit.toFixed(2)),
    profitRate: Number(((totalProfit / totalRevenue) * 100).toFixed(2)),
    materialCost: Number(materialCost.toFixed(2)),
    laborCost: Number(laborCost.toFixed(2)),
    energyCost: Number(energyCost.toFixed(2)),
    equipmentCost: Number(equipmentCost.toFixed(2)),
    otherCost: Number(otherCost.toFixed(2)),
    orderCount: records.length,
    outputQuantity: totalQuantity,
  };
}

export function getProductProfit(): ProductProfit[] {
  const products = ['智能输送线模组', '精密机械臂关节'];
  return products.map((name) => {
    const records = mockCostRecords.filter((r) => r.productName === name);
    const quantity = records.reduce((sum, r) => sum + r.quantity, 0);
    const revenue = records.reduce((sum, r) => sum + r.revenue, 0);
    const cost = records.reduce((sum, r) => sum + r.totalCost, 0);
    const profit = revenue - cost;
    const profitRate = (profit / revenue) * 100;

    return {
      productName: name,
      productCode: name === '智能输送线模组' ? 'PROD-001' : 'PROD-002',
      quantity,
      revenue: Number(revenue.toFixed(2)),
      cost: Number(cost.toFixed(2)),
      profit: Number(profit.toFixed(2)),
      profitRate: Number(profitRate.toFixed(2)),
      unitProfit: Number((profit / quantity).toFixed(2)),
    };
  });
}

export function getWorkshopCosts(): WorkshopCost[] {
  const workshops = ['生产一车间', '生产二车间', '装配车间'];
  return workshops.map((ws) => {
    const records = mockCostRecords.filter((r) => r.workshop === ws);
    const totalCost = records.reduce((sum, r) => sum + r.totalCost, 0) + 50000;
    const materialCost = totalCost * 0.5;
    const laborCost = totalCost * 0.2;
    const energyCost = totalCost * 0.1;
    const equipmentCost = totalCost * 0.15;
    const otherCost = totalCost * 0.05;
    const outputValue = totalCost * 1.3;
    const costRate = (totalCost / outputValue) * 100;

    return {
      workshop: ws,
      totalCost: Number(totalCost.toFixed(2)),
      materialCost: Number(materialCost.toFixed(2)),
      laborCost: Number(laborCost.toFixed(2)),
      energyCost: Number(energyCost.toFixed(2)),
      equipmentCost: Number(equipmentCost.toFixed(2)),
      otherCost: Number(otherCost.toFixed(2)),
      outputValue: Number(outputValue.toFixed(2)),
      costRate: Number(costRate.toFixed(2)),
    };
  });
}

export function getCostTrend(months: number = 6): { month: string; revenue: number; cost: number; profit: number }[] {
  const trend = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const baseRevenue = 800000 + Math.random() * 400000;
    const costRatio = 0.65 + Math.random() * 0.15;

    trend.push({
      month: monthStr,
      revenue: Math.round(baseRevenue),
      cost: Math.round(baseRevenue * costRatio),
      profit: Math.round(baseRevenue * (1 - costRatio)),
    });
  }

  return trend;
}

export function calculateWorkOrderCost(workOrderId: string): CostRecord | null {
  const workOrder = mockWorkOrders.find((wo) => wo.id === workOrderId);
  if (!workOrder) return null;

  const order = mockOrders.find((o) => o.id === workOrder.orderId);
  const quantity = workOrder.completedQuantity || workOrder.quantity;

  const materialCost = quantity * (500 + Math.random() * 300);
  const laborCost = quantity * (80 + Math.random() * 40);
  const energyCost = quantity * (30 + Math.random() * 20);
  const equipmentCost = quantity * (50 + Math.random() * 30);
  const otherCost = quantity * (20 + Math.random() * 10);
  const totalCost = materialCost + laborCost + energyCost + equipmentCost + otherCost;
  const unitPrice = totalCost / quantity * 1.3;
  const revenue = quantity * unitPrice;
  const profit = revenue - totalCost;
  const profitRate = (profit / revenue) * 100;

  return {
    id: `CR-${workOrderId}`,
    workOrderId,
    workOrderNo: workOrder.workOrderNo,
    productName: workOrder.productName,
    productCode: workOrder.productCode,
    quantity,
    materialCost: Number(materialCost.toFixed(2)),
    laborCost: Number(laborCost.toFixed(2)),
    energyCost: Number(energyCost.toFixed(2)),
    equipmentCost: Number(equipmentCost.toFixed(2)),
    otherCost: Number(otherCost.toFixed(2)),
    totalCost: Number(totalCost.toFixed(2)),
    unitCost: Number((totalCost / quantity).toFixed(2)),
    unitPrice: Number(unitPrice.toFixed(2)),
    revenue: Number(revenue.toFixed(2)),
    profit: Number(profit.toFixed(2)),
    profitRate: Number(profitRate.toFixed(2)),
    settleTime: new Date().toISOString(),
    workshop: workOrder.workshop,
    team: workOrder.team || '甲组',
  };
}
