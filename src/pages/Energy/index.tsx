import { useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { Zap, TrendingUp, AlertTriangle, Activity, BarChart3 } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import DataCard from '@/components/business/DataCard';
import { getEnergySummary, getEquipmentEnergyStats, mockEnergyAlerts, getRealtimePower } from '@/services/mock/energy';
import { cn, formatNumber, formatCurrency } from '@/utils/format';

export default function EnergyManagement() {
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('day');
  const [realtimePower, setRealtimePower] = useState(getRealtimePower());
  const energySummary = getEnergySummary(7);
  const equipmentStats = getEquipmentEnergyStats(30);

  useEffect(() => {
    const timer = setInterval(() => {
      setRealtimePower(getRealtimePower());
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const energyTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    legend: {
      data: ['峰时', '平时', '谷时'],
      textStyle: { color: '#94A3B8' },
      top: 0,
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: {
      type: 'category',
      data: energySummary.map((d) => d.date.slice(5)),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
    },
    yAxis: {
      type: 'value',
      name: '能耗(kWh)',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
      splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
    },
    series: [
      {
        name: '峰时',
        type: 'bar',
        stack: 'total',
        data: energySummary.map((d) => d.peakEnergy),
        itemStyle: { color: '#EF4444' },
      },
      {
        name: '平时',
        type: 'bar',
        stack: 'total',
        data: energySummary.map((d) => d.flatEnergy),
        itemStyle: { color: '#F97316' },
      },
      {
        name: '谷时',
        type: 'bar',
        stack: 'total',
        data: energySummary.map((d) => d.valleyEnergy),
        itemStyle: { color: '#3B82F6' },
      },
    ],
  };

  const costTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      data: energySummary.map((d) => d.date.slice(5)),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
    },
    yAxis: {
      type: 'value',
      name: '电费(元)',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
      splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
    },
    series: [
      {
        type: 'line',
        smooth: true,
        data: energySummary.map((d) => d.cost),
        lineStyle: { color: '#10B981', width: 3 },
        itemStyle: { color: '#10B981' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0)' },
            ],
          },
        },
      },
    ],
  };

  const topEnergyEquipments = equipmentStats.slice(0, 5);

  const energyRankOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    grid: { left: '3%', right: '15%', bottom: '3%', top: '5%', containLabel: true },
    xAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
      splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      data: topEnergyEquipments.map((e) => e.equipmentName).reverse(),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', fontSize: 12 },
    },
    series: [
      {
        type: 'bar',
        data: topEnergyEquipments.map((e) => e.totalEnergy).reverse(),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 1, y2: 0,
            colorStops: [
              { offset: 0, color: '#3B82F6' },
              { offset: 1, color: '#06B6D4' },
            ],
          },
          borderRadius: [0, 4, 4, 0],
        },
        label: {
          show: true,
          position: 'right',
          color: '#F1F5F9',
          formatter: '{c} kWh',
          fontSize: 12,
        },
      },
    ],
  };

  const totalEnergy = energySummary.reduce((sum, d) => sum + d.totalEnergy, 0);
  const totalCost = energySummary.reduce((sum, d) => sum + d.cost, 0);

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">能耗管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">实时监控设备能耗，分析用电成本</p>
        </div>
        <div className="flex gap-2">
          {(['day', 'week', 'month'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={cn(
                'px-4 py-2 text-sm rounded-md transition-colors',
                timeRange === range
                  ? 'bg-mes-primary text-white'
                  : 'bg-mes-bg-light text-mes-text-secondary hover:text-mes-text border border-mes-border'
              )}
            >
              {range === 'day' ? '今日' : range === 'week' ? '本周' : '本月'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-6">
        <DataCard
          title="当前总功率"
          value={formatNumber(realtimePower.totalPower, 1)}
          unit="kW"
          icon={<Zap className="w-6 h-6" />}
          color="primary"
          trend={{ value: 3.2, isUp: true, label: '较昨日' }}
        />
        <DataCard
          title="累计用电量"
          value={formatNumber(totalEnergy, 0)}
          unit="kWh"
          icon={<Activity className="w-6 h-6" />}
          color="warning"
          trend={{ value: -2.1, isUp: false, label: '较上周' }}
        />
        <DataCard
          title="用电成本"
          value={formatCurrency(totalCost).slice(1)}
          unit="元"
          icon={<BarChart3 className="w-6 h-6" />}
          color="success"
          trend={{ value: -1.5, isUp: false, label: '较上周' }}
        />
        <DataCard
          title="能耗预警"
          value={mockEnergyAlerts.filter((a) => !a.handled).length}
          unit="条"
          icon={<AlertTriangle className="w-6 h-6" />}
          color="danger"
        />
      </div>

      <div className="grid grid-cols-3 gap-6 flex-1 overflow-hidden">
        <div className="col-span-2 mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">能耗趋势（分时）</h3>
          <ReactECharts option={energyTrendOption} style={{ height: 280 }} />
        </div>

        <div className="mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">设备能耗排名</h3>
          <ReactECharts option={energyRankOption} style={{ height: 280 }} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mt-6">
        <div className="mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">电费趋势</h3>
          <ReactECharts option={costTrendOption} style={{ height: 200 }} />
        </div>

        <div className="col-span-2 mes-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-mes-text">能耗预警</h3>
            <span className="text-mes-danger text-sm">
              {mockEnergyAlerts.filter((a) => !a.handled).length} 条未处理
            </span>
          </div>
          <div className="space-y-3 max-h-48 overflow-auto scrollbar-thin">
            {mockEnergyAlerts.map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  'p-3 rounded-lg border flex items-center justify-between',
                  alert.alertLevel === 'danger'
                    ? 'bg-mes-danger/10 border-mes-danger/30'
                    : 'bg-mes-warning/10 border-mes-warning/30',
                  alert.handled && 'opacity-60'
                )}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle
                    className={cn(
                      'w-5 h-5',
                      alert.alertLevel === 'danger' ? 'text-mes-danger' : 'text-mes-warning'
                    )}
                  />
                  <div>
                    <div className="text-mes-text font-medium text-sm">{alert.equipmentName}</div>
                    <div className="text-mes-text-muted text-xs">{alert.description}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={cn(
                    'font-mono font-bold',
                    alert.alertLevel === 'danger' ? 'text-mes-danger' : 'text-mes-warning'
                  )}>
                    {alert.value} {alert.unit}
                  </div>
                  <div className="text-xs text-mes-text-muted">
                    阈值: {alert.threshold} {alert.unit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
