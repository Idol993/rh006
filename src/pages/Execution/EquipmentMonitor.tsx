import { useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { Activity, Thermometer, Gauge, Zap, AlertTriangle, Wrench } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { useProductionStore } from '@/store/productionStore';
import { equipmentStatusLabels } from '@/types/production';
import { cn } from '@/utils/format';

export default function EquipmentMonitor() {
  const { equipments, realtimeData, updateRealtimeData, maintenanceOrders, getEquipmentStats } = useProductionStore();
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(equipments[0]?.id || null);
  const stats = getEquipmentStats();

  useEffect(() => {
    updateRealtimeData();
    const timer = setInterval(updateRealtimeData, 2000);
    return () => clearInterval(timer);
  }, [updateRealtimeData]);

  const selectedEq = equipments.find((e) => e.id === selectedEquipment);
  const selectedRealtime = selectedEquipment ? realtimeData[selectedEquipment] : null;

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      running: 'text-mes-success',
      idle: 'text-mes-text-muted',
      maintenance: 'text-mes-warning',
      fault: 'text-mes-danger',
    };
    return colors[status] || 'text-mes-text-muted';
  };

  const generateTrendData = () => {
    const data = [];
    const now = new Date();
    for (let i = 59; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60 * 1000);
      const baseTemp = selectedEq ? selectedEq.ratedTemperature * 0.7 : 50;
      const temp = baseTemp + 10 + Math.random() * 15 + Math.sin(i / 10) * 5;
      data.push({
        time: time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        temperature: Number(temp.toFixed(1)),
        speed: selectedEq ? (selectedEq.ratedSpeed * 0.75 + Math.random() * 500) : 3000,
        power: selectedEq ? (selectedEq.ratedPower * 0.65 + Math.random() * 3) : 10,
      });
    }
    return data;
  };

  const trendData = generateTrendData();

  const tempTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    legend: {
      data: ['温度', '转速'],
      textStyle: { color: '#94A3B8' },
      top: 0,
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trendData.map((d) => d.time),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', fontSize: 10 },
    },
    yAxis: [
      {
        type: 'value',
        name: '温度(°C)',
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#94A3B8' },
        splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
      },
      {
        type: 'value',
        name: '转速(RPM)',
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#94A3B8' },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: '温度',
        type: 'line',
        smooth: true,
        data: trendData.map((d) => d.temperature),
        yAxisIndex: 0,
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
      {
        name: '转速',
        type: 'line',
        smooth: true,
        data: trendData.map((d) => d.speed),
        yAxisIndex: 1,
        lineStyle: { color: '#3B82F6', width: 2 },
        itemStyle: { color: '#3B82F6' },
      },
    ],
  };

  const powerTrendOption = {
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
      boundaryGap: false,
      data: trendData.map((d) => d.time),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      name: '功率(kW)',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
      splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
    },
    series: [
      {
        name: '功率',
        type: 'line',
        smooth: true,
        data: trendData.map((d) => d.power),
        lineStyle: { color: '#10B981', width: 2 },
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

  const faultOrders = maintenanceOrders.filter((m) => m.status === 'pending' || m.status === 'processing');

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">设备监控</h1>
          <p className="text-mes-text-secondary text-sm mt-1">实时监控设备运行状态和参数</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-mes-success animate-pulse" />
            <span className="text-sm text-mes-text-secondary">实时监控中</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: '运行中', value: stats.running, color: 'success', icon: Activity },
          { label: '待机', value: stats.idle, color: 'muted', icon: Gauge },
          { label: '维护中', value: stats.maintenance, color: 'warning', icon: Wrench },
          { label: '故障', value: stats.fault, color: 'danger', icon: AlertTriangle },
        ].map((item, index) => (
          <div key={index} className="mes-card p-4 flex items-center gap-4">
            <div
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center',
                item.color === 'success' && 'bg-mes-success/20 text-mes-success',
                item.color === 'warning' && 'bg-mes-warning/20 text-mes-warning',
                item.color === 'danger' && 'bg-mes-danger/20 text-mes-danger',
                item.color === 'muted' && 'bg-mes-text-muted/20 text-mes-text-secondary'
              )}
            >
              <item.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-mes-text mono-text">{item.value}</div>
              <div className="text-sm text-mes-text-secondary">{item.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-6 flex-1 overflow-hidden">
        <div className="mes-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-mes-border">
            <h3 className="font-semibold text-mes-text">设备列表</h3>
          </div>
          <div className="flex-1 overflow-auto scrollbar-thin p-3 space-y-2">
            {equipments.map((eq) => {
              const rt = realtimeData[eq.id];
              return (
                <div
                  key={eq.id}
                  onClick={() => setSelectedEquipment(eq.id)}
                  className={cn(
                    'p-3 rounded-lg border cursor-pointer transition-all',
                    selectedEquipment === eq.id
                      ? 'border-mes-primary bg-mes-primary/10'
                      : 'border-mes-border/50 hover:border-mes-border-light hover:bg-mes-bg-lighter/30'
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-mes-text truncate">
                      {eq.equipmentName}
                    </span>
                    <StatusBadge status={eq.status} size="sm" />
                  </div>
                  <div className="text-xs text-mes-text-muted mb-2">{eq.equipmentNo} · {eq.workshop}</div>
                  {rt && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-mes-warning">
                        <Thermometer className="inline w-3 h-3 mr-1" />
                        {rt.temperature}°C
                      </span>
                      <span className="text-mes-primary">
                        <Zap className="inline w-3 h-3 mr-1" />
                        {rt.power}kW
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-3 flex flex-col gap-6 overflow-hidden">
          <div className="mes-card p-6 flex-1 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-mes-text">
                  {selectedEq?.equipmentName || '设备详情'}
                </h3>
                <p className="text-sm text-mes-text-muted mt-1">
                  {selectedEq?.type} · {selectedEq?.location}
                </p>
              </div>
              <StatusBadge status={selectedEq?.status || 'idle'} />
            </div>

            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="p-4 bg-mes-bg/50 rounded-lg text-center">
                <Thermometer className="w-6 h-6 text-mes-warning mx-auto mb-2" />
                <div className="text-xl font-bold text-mes-text mono-text">
                  {selectedRealtime?.temperature || '--'}
                </div>
                <div className="text-xs text-mes-text-muted">温度 (°C)</div>
              </div>
              <div className="p-4 bg-mes-bg/50 rounded-lg text-center">
                <Activity className="w-6 h-6 text-mes-primary mx-auto mb-2" />
                <div className="text-xl font-bold text-mes-text mono-text">
                  {selectedRealtime?.rotationSpeed || '--'}
                </div>
                <div className="text-xs text-mes-text-muted">转速 (RPM)</div>
              </div>
              <div className="p-4 bg-mes-bg/50 rounded-lg text-center">
                <Zap className="w-6 h-6 text-mes-success mx-auto mb-2" />
                <div className="text-xl font-bold text-mes-text mono-text">
                  {selectedRealtime?.power || '--'}
                </div>
                <div className="text-xs text-mes-text-muted">功率 (kW)</div>
              </div>
              <div className="p-4 bg-mes-bg/50 rounded-lg text-center">
                <Gauge className="w-6 h-6 text-mes-info mx-auto mb-2" />
                <div className="text-xl font-bold text-mes-text mono-text">
                  {selectedRealtime?.current || '--'}
                </div>
                <div className="text-xs text-mes-text-muted">电流 (A)</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-mes-text-secondary mb-3">温度/转速趋势</h4>
                <ReactECharts option={tempTrendOption} style={{ height: 200 }} />
              </div>
              <div>
                <h4 className="text-sm font-medium text-mes-text-secondary mb-3">功率趋势</h4>
                <ReactECharts option={powerTrendOption} style={{ height: 200 }} />
              </div>
            </div>
          </div>

          <div className="mes-card p-6 h-64 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-mes-text">设备告警</h3>
              <span className="text-mes-danger text-sm">{faultOrders.length} 条未处理</span>
            </div>
            <div className="space-y-2 overflow-auto max-h-40 scrollbar-thin">
              {faultOrders.map((alert) => (
                <div key={alert.id} className="flex items-center gap-3 p-3 bg-mes-bg/50 rounded-lg">
                  <div
                    className={cn(
                      'w-2 h-2 rounded-full flex-shrink-0',
                      alert.faultLevel === 'critical' ? 'bg-mes-danger' : 'bg-mes-warning'
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-mes-text truncate">
                      {alert.equipmentName} - {alert.faultType}
                    </div>
                    <div className="text-xs text-mes-text-muted">{alert.faultDescription}</div>
                  </div>
                  <StatusBadge status={alert.status} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
