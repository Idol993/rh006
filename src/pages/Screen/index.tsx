import { useState, useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Activity,
  Package,
  AlertTriangle,
  Zap,
  Factory,
  TrendingUp,
  Clock,
  ChevronDown,
} from 'lucide-react';
import ScreenHeader from '@/components/layout/ScreenLayout';
import StatusBadge from '@/components/business/StatusBadge';
import { useProductionStore } from '@/store/productionStore';
import { getPassRateTrend } from '@/services/mock/quality';
import { getRealtimePower, mockEnergyAlerts } from '@/services/mock/energy';
import { cn, formatNumber } from '@/utils/format';
import GaugeChart from '@/components/business/GaugeChart';

export default function WorkshopScreen() {
  const { equipments, realtimeData, workOrders, updateRealtimeData, getEquipmentStats } = useProductionStore();
  const [realtimePower, setRealtimePower] = useState(getRealtimePower());
  const [drillLevel, setDrillLevel] = useState<'overview' | 'workshop' | 'process' | 'equipment'>('overview');
  const [selectedWorkshop, setSelectedWorkshop] = useState<string | null>(null);
  const equipmentStats = getEquipmentStats();
  const passRateTrend = getPassRateTrend(7);
  const chartRef = useRef<ReactECharts>(null);

  useEffect(() => {
    updateRealtimeData();
    const timer = setInterval(() => {
      updateRealtimeData();
      setRealtimePower(getRealtimePower());
    }, 2000);
    return () => clearInterval(timer);
  }, [updateRealtimeData]);

  const todayOutput = {
    target: 500,
    actual: 342,
    rate: 68.4,
  };

  const oeeValue = 78.5;

  const defectRate = 3.2;

  const outputTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9', fontSize: 14 },
    },
    legend: {
      data: ['计划产量', '实际产量'],
      textStyle: { color: '#94A3B8', fontSize: 14 },
      top: 10,
      right: 20,
    },
    grid: { left: '3%', right: '4%', bottom: '8%', top: '20%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', fontSize: 12 },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', fontSize: 12 },
      splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
    },
    series: [
      {
        name: '计划产量',
        type: 'line',
        smooth: true,
        data: [50, 120, 200, 280, 360, 420, 480, 500],
        lineStyle: { color: '#64748B', width: 2, type: 'dashed' },
        itemStyle: { color: '#64748B' },
      },
      {
        name: '实际产量',
        type: 'line',
        smooth: true,
        data: [45, 110, 195, 260, 342, null, null, null],
        lineStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 1, y2: 0,
            colorStops: [
              { offset: 0, color: '#3B82F6' },
              { offset: 1, color: '#06B6D4' },
            ],
          },
          width: 3,
        },
        itemStyle: { color: '#3B82F6' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.4)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0)' },
            ],
          },
        },
      },
    ],
  };

  const qualityTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    grid: { left: '3%', right: '4%', bottom: '8%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      data: passRateTrend.map((d) => d.date.slice(5)),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', fontSize: 12 },
    },
    yAxis: {
      type: 'value',
      min: 90,
      max: 100,
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', fontSize: 12, formatter: '{value}%' },
      splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
    },
    series: [
      {
        type: 'line',
        smooth: true,
        data: passRateTrend.map((d) => d.passRate),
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
        markLine: {
          silent: true,
          data: [{ yAxis: 95, lineStyle: { color: '#F97316', type: 'dashed' } }],
        },
      },
    ],
  };

  const workshops = ['生产一车间', '生产二车间', '装配车间'];

  const workshopStats = workshops.map((ws) => {
    const eqList = equipments.filter((e) => e.workshop === ws);
    const running = eqList.filter((e) => e.status === 'running').length;
    return {
      name: ws,
      total: eqList.length,
      running,
      oee: (70 + Math.random() * 20).toFixed(1),
      output: Math.floor(100 + Math.random() * 150),
      passRate: (92 + Math.random() * 7).toFixed(1),
    };
  });

  const energyTrendData = Array.from({ length: 24 }, (_, i) => ({
    time: `${String(i).padStart(2, '0')}:00`,
    power: 50 + Math.sin(i / 3) * 20 + Math.random() * 10,
  }));

  const energyTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    grid: { left: '3%', right: '4%', bottom: '8%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      data: energyTrendData.map((d) => d.time),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      name: 'kW',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', fontSize: 11 },
      splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
    },
    series: [
      {
        type: 'line',
        smooth: true,
        data: energyTrendData.map((d) => d.power.toFixed(1)),
        lineStyle: { color: '#F97316', width: 2 },
        itemStyle: { color: '#F97316' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(249, 115, 22, 0.3)' },
              { offset: 1, color: 'rgba(249, 115, 22, 0)' },
            ],
          },
        },
      },
    ],
  };

  const runningWO = workOrders.filter((w) => w.status === 'running');

  const alerts = [
    { type: '设备故障', content: '铣床1号主轴故障', level: 'danger', time: '10:32' },
    { type: '质量异常', content: '批次B001不良率超标', level: 'warning', time: '09:45' },
    { type: '能耗预警', content: '加工中心1号功率超标', level: 'warning', time: '09:30' },
    { type: '物料缺料', content: '铝合金板材库存不足', level: 'info', time: '08:50' },
  ];

  return (
    <div className="h-screen w-full bg-mes-bg flex flex-col overflow-hidden">
      <ScreenHeader />

      <div className="flex-1 p-6 overflow-hidden flex flex-col gap-6">
        <div className="grid grid-cols-5 gap-4">
          <div className="mes-card p-5 bg-gradient-to-br from-mes-primary/20 to-mes-primary/5 border-mes-primary/40">
            <div className="flex items-center justify-between mb-3">
              <span className="text-mes-text-secondary text-sm">设备综合效率 OEE</span>
              <Activity className="w-6 h-6 text-mes-primary" />
            </div>
            <div className="text-4xl font-bold text-mes-primary mono-text data-glow mb-1">
              {oeeValue}%
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-mes-success" />
              <span className="text-mes-success">+2.3%</span>
              <span className="text-mes-text-muted">较昨日</span>
            </div>
          </div>

          <div className="mes-card p-5 bg-gradient-to-br from-mes-success/20 to-mes-success/5 border-mes-success/40">
            <div className="flex items-center justify-between mb-3">
              <span className="text-mes-text-secondary text-sm">今日产量</span>
              <Package className="w-6 h-6 text-mes-success" />
            </div>
            <div className="text-4xl font-bold text-mes-success mono-text data-glow mb-1">
              {todayOutput.actual}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-mes-text-muted">目标: {todayOutput.target}</span>
              <span className="text-mes-success font-medium">{todayOutput.rate}%</span>
            </div>
          </div>

          <div className="mes-card p-5 bg-gradient-to-br from-mes-danger/20 to-mes-danger/5 border-mes-danger/40">
            <div className="flex items-center justify-between mb-3">
              <span className="text-mes-text-secondary text-sm">不良率</span>
              <AlertTriangle className="w-6 h-6 text-mes-danger" />
            </div>
            <div className="text-4xl font-bold text-mes-danger mono-text data-glow mb-1">
              {defectRate}%
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-mes-text-muted">目标 ≤ 2%</span>
            </div>
          </div>

          <div className="mes-card p-5 bg-gradient-to-br from-mes-warning/20 to-mes-warning/5 border-mes-warning/40">
            <div className="flex items-center justify-between mb-3">
              <span className="text-mes-text-secondary text-sm">运行设备</span>
              <Factory className="w-6 h-6 text-mes-warning" />
            </div>
            <div className="text-4xl font-bold text-mes-warning mono-text data-glow mb-1">
              {equipmentStats.running}/{equipments.length}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-mes-text-muted">稼动率</span>
              <span className="text-mes-warning font-medium">
                {Math.round((equipmentStats.running / equipments.length) * 100)}%
              </span>
            </div>
          </div>

          <div className="mes-card p-5 bg-gradient-to-br from-mes-purple/20 to-mes-purple/5 border-mes-purple/40">
            <div className="flex items-center justify-between mb-3">
              <span className="text-mes-text-secondary text-sm">实时功率</span>
              <Zap className="w-6 h-6 text-mes-purple" />
            </div>
            <div className="text-4xl font-bold text-mes-purple mono-text data-glow mb-1">
              {formatNumber(realtimePower.totalPower, 1)}
            </div>
            <div className="text-sm text-mes-text-muted">
              总功率 kW
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6 flex-1 min-h-0">
          <div className="col-span-2 mes-card p-5 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-mes-text">产量趋势</h3>
              <div className="flex items-center gap-2 text-mes-text-secondary text-sm">
                <Clock className="w-4 h-4" />
                今日
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <ReactECharts option={outputTrendOption} style={{ height: '100%' }} />
            </div>
          </div>

          <div className="mes-card p-5 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-mes-text">设备状态</h3>
              <StatusBadge status="running" />
            </div>
            <div className="flex-1 overflow-auto scrollbar-thin space-y-2">
              {equipments.map((eq) => {
                const rt = realtimeData[eq.id];
                return (
                  <div
                    key={eq.id}
                    onClick={() => {
                      setSelectedWorkshop(eq.workshop);
                      setDrillLevel('equipment');
                    }}
                    className="p-3 bg-mes-bg/50 rounded-lg hover:bg-mes-bg cursor-pointer transition-colors border border-transparent hover:border-mes-primary/30"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-mes-text font-medium">{eq.equipmentName}</span>
                      <StatusBadge status={eq.status} size="sm" />
                    </div>
                    {rt && (
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-mes-text-muted">温度</span>
                          <div className="text-mes-warning mono-text">{rt.temperature}°C</div>
                        </div>
                        <div>
                          <span className="text-mes-text-muted">转速</span>
                          <div className="text-mes-primary mono-text">{rt.rotationSpeed}</div>
                        </div>
                        <div>
                          <span className="text-mes-text-muted">功率</span>
                          <div className="text-mes-success mono-text">{rt.power}kW</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-6 overflow-hidden">
            <div className="mes-card p-5 flex-1 flex flex-col overflow-hidden">
              <h3 className="text-lg font-semibold text-mes-text mb-4">执行中工单</h3>
              <div className="flex-1 overflow-auto scrollbar-thin space-y-3">
                {runningWO.map((wo) => (
                  <div key={wo.id} className="p-3 bg-mes-bg/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-mes-primary font-mono">{wo.workOrderNo}</span>
                      <StatusBadge status="running" size="sm" />
                    </div>
                    <div className="text-sm text-mes-text mb-2">{wo.productName}</div>
                    <div className="flex items-center justify-between text-xs text-mes-text-muted mb-2">
                      <span>{wo.equipmentName}</span>
                      <span>
                        {wo.completedQuantity}/{wo.quantity}
                      </span>
                    </div>
                    <div className="h-1.5 bg-mes-bg-lighter rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-mes-primary to-mes-info rounded-full"
                        style={{ width: `${(wo.completedQuantity / wo.quantity) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mes-card p-5 h-60 flex flex-col overflow-hidden">
              <h3 className="text-lg font-semibold text-mes-text mb-4">实时告警</h3>
              <div className="flex-1 overflow-auto scrollbar-thin space-y-2">
                {alerts.map((alert, index) => (
                  <div
                    key={index}
                    className={cn(
                      'p-2.5 rounded-lg border-l-4 flex items-start gap-3',
                      alert.level === 'danger' && 'bg-mes-danger/10 border-mes-danger',
                      alert.level === 'warning' && 'bg-mes-warning/10 border-mes-warning',
                      alert.level === 'info' && 'bg-mes-info/10 border-mes-info'
                    )}
                  >
                    <AlertTriangle
                      className={cn(
                        'w-4 h-4 mt-0.5 flex-shrink-0',
                        alert.level === 'danger' && 'text-mes-danger',
                        alert.level === 'warning' && 'text-mes-warning',
                        alert.level === 'info' && 'text-mes-info'
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-mes-text">{alert.content}</div>
                      <div className="text-xs text-mes-text-muted mt-0.5">{alert.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 h-56">
          <div className="mes-card p-5">
            <h3 className="text-lg font-semibold text-mes-text mb-3">合格率趋势</h3>
            <ReactECharts option={qualityTrendOption} style={{ height: 160 }} />
          </div>

          <div className="mes-card p-5">
            <h3 className="text-lg font-semibold text-mes-text mb-3">能耗趋势</h3>
            <ReactECharts option={energyTrendOption} style={{ height: 160 }} />
          </div>

          <div className="mes-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-mes-text">车间概览</h3>
              <button
                onClick={() => setDrillLevel('overview')}
                className="text-xs text-mes-primary hover:underline flex items-center gap-1"
              >
                返回总览 <ChevronDown className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-2">
              {workshopStats.map((ws, index) => (
                <div
                  key={index}
                  onClick={() => {
                    setSelectedWorkshop(ws.name);
                    setDrillLevel('workshop');
                  }}
                  className="p-3 bg-mes-bg/50 rounded-lg hover:bg-mes-bg cursor-pointer transition-colors flex items-center justify-between"
                >
                  <div>
                    <div className="text-mes-text font-medium text-sm">{ws.name}</div>
                    <div className="text-xs text-mes-text-muted">
                      设备 {ws.running}/{ws.total} 台
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-mes-primary font-bold mono-text">{ws.oee}%</div>
                    <div className="text-xs text-mes-text-muted">OEE</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
