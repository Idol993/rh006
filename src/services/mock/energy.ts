import type { EnergyData, EnergySummary, EquipmentEnergyStats, EnergyAlert } from '@/types/energy';
import { mockEquipments } from './production';

export function generateEnergyData(equipmentId: string, hours: number = 24): EnergyData[] {
  const equipment = mockEquipments.find((e) => e.id === equipmentId);
  if (!equipment) return [];

  const data: EnergyData[] = [];
  const now = new Date();

  for (let i = hours * 60; i >= 0; i -= 5) {
    const time = new Date(now.getTime() - i * 60 * 1000);
    const hour = time.getHours();
    const isWorkHour = hour >= 8 && hour <= 18;
    const basePower = isWorkHour ? equipment.ratedPower * 0.7 : equipment.ratedPower * 0.1;
    const powerVariation = Math.random() * equipment.ratedPower * 0.3;
    const power = basePower + powerVariation;

    data.push({
      id: `ED-${equipmentId}-${i}`,
      equipmentId,
      equipmentName: equipment.equipmentName,
      timestamp: time.toISOString(),
      power: Number(power.toFixed(2)),
      voltage: Number((380 + Math.random() * 10 - 5).toFixed(1)),
      current: Number((power / 0.38 / Math.sqrt(3) / 0.85).toFixed(2)),
      energyConsumption: Number((power * (5 / 60)).toFixed(4)),
      powerFactor: Number((0.82 + Math.random() * 0.1).toFixed(2)),
    });
  }

  return data;
}

export function getEnergySummary(days: number = 7): EnergySummary[] {
  const summaries: EnergySummary[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    const baseEnergy = 2500 + Math.random() * 500;
    const peakRatio = 0.4 + Math.random() * 0.1;
    const valleyRatio = 0.2 + Math.random() * 0.1;
    const flatRatio = 1 - peakRatio - valleyRatio;

    const peakPrice = 1.2;
    const valleyPrice = 0.4;
    const flatPrice = 0.8;

    const peakEnergy = baseEnergy * peakRatio;
    const valleyEnergy = baseEnergy * valleyRatio;
    const flatEnergy = baseEnergy * flatRatio;

    const cost = peakEnergy * peakPrice + valleyEnergy * valleyPrice + flatEnergy * flatPrice;

    summaries.push({
      date: dateStr,
      totalEnergy: Number(baseEnergy.toFixed(1)),
      peakEnergy: Number(peakEnergy.toFixed(1)),
      valleyEnergy: Number(valleyEnergy.toFixed(1)),
      flatEnergy: Number(flatEnergy.toFixed(1)),
      cost: Number(cost.toFixed(2)),
      peakCost: Number((peakEnergy * peakPrice).toFixed(2)),
      valleyCost: Number((valleyEnergy * valleyPrice).toFixed(2)),
      flatCost: Number((flatEnergy * flatPrice).toFixed(2)),
      equipmentCount: 8,
      avgPower: Number((baseEnergy / 24).toFixed(2)),
      maxPower: Number((baseEnergy / 24 * 2.5).toFixed(2)),
    });
  }

  return summaries;
}

export function getEquipmentEnergyStats(days: number = 30): EquipmentEnergyStats[] {
  const stats: EquipmentEnergyStats[] = [];

  mockEquipments.forEach((eq, index) => {
    const baseEnergy = eq.ratedPower * 8 * days * 0.7;
    const energy = baseEnergy * (0.8 + Math.random() * 0.4);
    const cost = energy * 0.8;
    const trends: ('up' | 'down' | 'flat')[] = ['up', 'down', 'flat'];

    stats.push({
      equipmentId: eq.id,
      equipmentName: eq.equipmentName,
      workshop: eq.workshop,
      totalEnergy: Number(energy.toFixed(1)),
      cost: Number(cost.toFixed(2)),
      runtime: Math.floor(8 * days * (0.6 + Math.random() * 0.3)),
      avgPower: Number(eq.ratedPower * (0.6 + Math.random() * 0.2)).toFixed(2) as unknown as number,
      maxPower: Number(eq.ratedPower * 1.2).toFixed(2) as unknown as number,
      rank: index + 1,
      trend: trends[Math.floor(Math.random() * 3)],
    });
  });

  return stats.sort((a, b) => b.totalEnergy - a.totalEnergy).map((s, i) => ({ ...s, rank: i + 1 }));
}

export const mockEnergyAlerts: EnergyAlert[] = [
  {
    id: 'EA001',
    equipmentId: 'EQ001',
    equipmentName: '数控加工中心1号',
    alertType: 'power_overload',
    alertLevel: 'warning',
    value: 18.5,
    threshold: 15,
    unit: 'kW',
    alertTime: '2025-06-18 09:30:00',
    handled: false,
    description: '设备功率超过额定值，建议检查负载',
  },
  {
    id: 'EA002',
    equipmentId: 'EQ005',
    equipmentName: '铣床1号',
    alertType: 'energy_exceed',
    alertLevel: 'danger',
    value: 320,
    threshold: 300,
    unit: 'kWh',
    alertTime: '2025-06-18 08:00:00',
    handled: false,
    description: '今日能耗已超出月度日均目标',
  },
  {
    id: 'EA003',
    equipmentId: 'EQ007',
    equipmentName: '焊接机器人1号',
    alertType: 'current_overload',
    alertLevel: 'warning',
    value: 38.5,
    threshold: 35,
    unit: 'A',
    alertTime: '2025-06-18 10:15:00',
    handled: true,
    handler: '电工班',
    handleTime: '2025-06-18 10:45:00',
    description: '焊接电流偏高，已检查焊接参数',
  },
  {
    id: 'EA004',
    equipmentId: 'EQ003',
    equipmentName: '数控车床1号',
    alertType: 'power_factor_low',
    alertLevel: 'warning',
    value: 0.72,
    threshold: 0.8,
    unit: '',
    alertTime: '2025-06-18 07:50:00',
    handled: false,
    description: '功率因数偏低，建议补偿电容',
  },
];

export function getEnergyAlerts(): EnergyAlert[] {
  return mockEnergyAlerts;
}

export function getRealtimePower(): { timestamp: string; totalPower: number; equipments: { id: string; name: string; power: number }[] } {
  const equipments = mockEquipments.map((eq) => {
    const isRunning = eq.status === 'running';
    const power = isRunning ? eq.ratedPower * (0.6 + Math.random() * 0.3) : eq.ratedPower * 0.05;
    return {
      id: eq.id,
      name: eq.equipmentName,
      power: Number(power.toFixed(2)),
    };
  });

  const totalPower = equipments.reduce((sum, e) => sum + e.power, 0);

  return {
    timestamp: new Date().toISOString(),
    totalPower: Number(totalPower.toFixed(2)),
    equipments,
  };
}
