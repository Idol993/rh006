import type { CostRecord, CostSummary, ProductProfit, WorkshopCost } from '@/types/cost';
import { mockOrders } from './orders';
import { mockWorkOrders } from './production';

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const COST_SEED_BASE = 20250600;

function buildCostRecords(): CostRecord[] {
  const records: CostRecord[] = [];
  const completedWorkOrders = mockWorkOrders.filter(
    (wo) => wo.status === 'completed' || wo.status === 'closed'
  );

  completedWorkOrders.forEach((wo, index) => {
    const rng = seededRandom(COST_SEED_BASE + index * 37 + parseInt(wo.id.replace(/\D/g, '') || '0', 10));
    const quantity = wo.completedQuantity || wo.quantity;

    const materialCost = quantity * (500 + rng() * 300);
    const laborCost = quantity * (80 + rng() * 40);
    const energyCost = quantity * (30 + rng() * 20);
    const equipmentCost = quantity * (50 + rng() * 30);
    const otherCost = quantity * (20 + rng() * 10);
    const totalCost = materialCost + laborCost + energyCost + equipmentCost + otherCost;
    const unitPrice = (totalCost / quantity) * (1.2 + rng() * 0.3);
    const revenue = quantity * unitPrice;
    const profit = revenue - totalCost;
    const profitRate = revenue > 0 ? (profit / revenue) * 100 : 0;

    records.push({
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
      unitCost: Number((totalCost / Math.max(quantity, 1)).toFixed(2)),
      unitPrice: Number(unitPrice.toFixed(2)),
      revenue: Number(revenue.toFixed(2)),
      profit: Number(profit.toFixed(2)),
      profitRate: Number(profitRate.toFixed(2)),
      settleTime: `2025-06-${10 + index} 17:30:00`,
      workshop: wo.workshop,
      team: wo.team || '甲组',
    });
  });

  return records;
}

export const mockCostRecords: CostRecord[] = buildCostRecords();

const PERIOD_MULTIPLIERS: Record<string, { revenue: number; cost: number; count: number }> = {
  month: { revenue: 1.0, cost: 1.0, count: 1 },
  quarter: { revenue: 3.2, cost: 3.1, count: 3 },
  year: { revenue: 12.8, cost: 12.5, count: 12 },
};

export function getCostRecords(): CostRecord[] {
  return mockCostRecords;
}

export function getCostSummary(period: 'month' | 'quarter' | 'year' = 'month'): CostSummary {
  const mult = PERIOD_MULTIPLIERS[period] || PERIOD_MULTIPLIERS.month;
  const records = mockCostRecords;

  const baseRevenue = records.reduce((sum, r) => sum + r.revenue, 0);
  const baseCost = records.reduce((sum, r) => sum + r.totalCost, 0);
  const baseProfit = records.reduce((sum, r) => sum + r.profit, 0);
  const baseMaterial = records.reduce((sum, r) => sum + r.materialCost, 0);
  const baseLabor = records.reduce((sum, r) => sum + r.laborCost, 0);
  const baseEnergy = records.reduce((sum, r) => sum + r.energyCost, 0);
  const baseEquipment = records.reduce((sum, r) => sum + r.equipmentCost, 0);
  const baseOther = records.reduce((sum, r) => sum + r.otherCost, 0);
  const baseQuantity = records.reduce((sum, r) => sum + r.quantity, 0);

  const totalRevenue = baseRevenue * mult.revenue;
  const totalCost = baseCost * mult.cost;
  const totalProfit = Math.max(0, totalRevenue - totalCost);
  const profitRate = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  return {
    period: period === 'month' ? '2025年6月' : period === 'quarter' ? '2025年Q2' : '2025年',
    totalRevenue: Number(totalRevenue.toFixed(2)),
    totalCost: Number(totalCost.toFixed(2)),
    totalProfit: Number(totalProfit.toFixed(2)),
    profitRate: Number(profitRate.toFixed(2)),
    materialCost: Number((baseMaterial * mult.cost).toFixed(2)),
    laborCost: Number((baseLabor * mult.cost).toFixed(2)),
    energyCost: Number((baseEnergy * mult.cost).toFixed(2)),
    equipmentCost: Number((baseEquipment * mult.cost).toFixed(2)),
    otherCost: Number((baseOther * mult.cost).toFixed(2)),
    orderCount: Math.max(1, Math.round(records.length * mult.count)),
    outputQuantity: Math.round(baseQuantity * mult.count),
  };
}

export function getProductProfit(): ProductProfit[] {
  const products = [
    { name: '智能输送线模组', code: 'PROD-001' },
    { name: '精密机械臂关节', code: 'PROD-002' },
  ];

  return products.map(({ name, code }) => {
    const records = mockCostRecords.filter((r) => r.productName === name);

    if (records.length === 0) {
      return {
        productName: name,
        productCode: code,
        quantity: 0,
        revenue: 0,
        cost: 0,
        profit: 0,
        profitRate: 0,
        unitProfit: 0,
      };
    }

    const quantity = records.reduce((sum, r) => sum + r.quantity, 0);
    const revenue = records.reduce((sum, r) => sum + r.revenue, 0);
    const cost = records.reduce((sum, r) => sum + r.totalCost, 0);
    const profit = revenue - cost;
    const profitRate = revenue > 0 ? (profit / revenue) * 100 : 0;

    return {
      productName: name,
      productCode: code,
      quantity,
      revenue: Number(revenue.toFixed(2)),
      cost: Number(cost.toFixed(2)),
      profit: Number(profit.toFixed(2)),
      profitRate: Number(profitRate.toFixed(2)),
      unitProfit: quantity > 0 ? Number((profit / quantity).toFixed(2)) : 0,
    };
  });
}

export function getWorkshopCosts(): WorkshopCost[] {
  const workshops = [
    { name: '生产一车间', seed: 1 },
    { name: '生产二车间', seed: 2 },
    { name: '装配车间', seed: 3 },
  ];

  return workshops.map(({ name: ws, seed }) => {
    const rng = seededRandom(COST_SEED_BASE + seed * 101);
    const records = mockCostRecords.filter((r) => r.workshop === ws);
    const baseTotal = records.reduce((sum, r) => sum + r.totalCost, 0);
    const totalCost = baseTotal + 50000 + rng() * 10000;

    const materialCost = totalCost * 0.5;
    const laborCost = totalCost * 0.2;
    const energyCost = totalCost * 0.1;
    const equipmentCost = totalCost * 0.15;
    const otherCost = totalCost * 0.05;
    const outputValue = totalCost * 1.3;
    const costRate = outputValue > 0 ? (totalCost / outputValue) * 100 : 0;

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

const CACHED_TREND_6 = (() => {
  const result = [];
  const now = new Date(2025, 5, 18);
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const rng = seededRandom(COST_SEED_BASE + 500 + i * 17);
    const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const baseRevenue = 800000 + rng() * 400000;
    const costRatio = 0.65 + rng() * 0.15;
    result.push({
      month: monthStr,
      revenue: Math.round(baseRevenue),
      cost: Math.round(baseRevenue * costRatio),
      profit: Math.round(baseRevenue * (1 - costRatio)),
    });
  }
  return result;
})();

const CACHED_TREND_12 = (() => {
  const result = [];
  const now = new Date(2025, 5, 18);
  for (let i = 11; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const rng = seededRandom(COST_SEED_BASE + 700 + i * 23);
    const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const baseRevenue = 750000 + rng() * 450000;
    const costRatio = 0.65 + rng() * 0.15;
    result.push({
      month: monthStr,
      revenue: Math.round(baseRevenue),
      cost: Math.round(baseRevenue * costRatio),
      profit: Math.round(baseRevenue * (1 - costRatio)),
    });
  }
  return result;
})();

export function getCostTrend(months: number = 6): { month: string; revenue: number; cost: number; profit: number }[] {
  return months <= 6 ? CACHED_TREND_6 : CACHED_TREND_12;
}

export function calculateWorkOrderCost(workOrderId: string): CostRecord | null {
  const workOrder = mockWorkOrders.find((wo) => wo.id === workOrderId);
  if (!workOrder) return null;

  const rng = seededRandom(COST_SEED_BASE + 9999 + parseInt(workOrderId.replace(/\D/g, '') || '0', 10));
  const quantity = workOrder.completedQuantity || workOrder.quantity;

  const materialCost = quantity * (500 + rng() * 300);
  const laborCost = quantity * (80 + rng() * 40);
  const energyCost = quantity * (30 + rng() * 20);
  const equipmentCost = quantity * (50 + rng() * 30);
  const otherCost = quantity * (20 + rng() * 10);
  const totalCost = materialCost + laborCost + energyCost + equipmentCost + otherCost;
  const unitPrice = (totalCost / Math.max(quantity, 1)) * 1.3;
  const revenue = quantity * unitPrice;
  const profit = revenue - totalCost;
  const profitRate = revenue > 0 ? (profit / revenue) * 100 : 0;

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
    unitCost: Number((totalCost / Math.max(quantity, 1)).toFixed(2)),
    unitPrice: Number(unitPrice.toFixed(2)),
    revenue: Number(revenue.toFixed(2)),
    profit: Number(profit.toFixed(2)),
    profitRate: Number(profitRate.toFixed(2)),
    settleTime: new Date().toISOString(),
    workshop: workOrder.workshop,
    team: workOrder.team || '甲组',
  };
}
