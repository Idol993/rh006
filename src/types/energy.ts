export interface EnergyData {
  id: string;
  equipmentId: string;
  equipmentName: string;
  timestamp: string;
  power: number;
  voltage: number;
  current: number;
  energyConsumption: number;
  powerFactor: number;
}

export interface EnergySummary {
  date: string;
  totalEnergy: number;
  peakEnergy: number;
  valleyEnergy: number;
  flatEnergy: number;
  cost: number;
  peakCost: number;
  valleyCost: number;
  flatCost: number;
  equipmentCount: number;
  avgPower: number;
  maxPower: number;
}

export interface EquipmentEnergyStats {
  equipmentId: string;
  equipmentName: string;
  workshop: string;
  totalEnergy: number;
  cost: number;
  runtime: number;
  avgPower: number;
  maxPower: number;
  rank?: number;
  trend?: 'up' | 'down' | 'flat';
}

export interface EnergyAlert {
  id: string;
  equipmentId: string;
  equipmentName: string;
  alertType: string;
  alertLevel: 'warning' | 'danger';
  value: number;
  threshold: number;
  unit: string;
  alertTime: string;
  handled: boolean;
  handler?: string;
  handleTime?: string;
  description: string;
}

export const energyAlertTypeLabels: Record<string, string> = {
  power_overload: '功率超标',
  current_overload: '电流超标',
  voltage_abnormal: '电压异常',
  energy_exceed: '能耗超标',
  power_factor_low: '功率因数偏低',
};
