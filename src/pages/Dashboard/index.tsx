import { useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Factory,
  Package,
  AlertTriangle,
  Zap,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  Clock,
  Wrench,
  CheckCircle,
} from 'lucide-react';
import DataCard from '@/components/business/DataCard';
import StatusBadge from '@/components/business/StatusBadge';
import { useProductionStore } from '@/store/productionStore';
import { useOrderStore } from '@/store/orderStore';
import { cn, formatNumber, formatDateTime } from '@/utils/format';
import { mockEnergyAlerts, getRealtimePower } from '@/services/mock/energy';
import { getPassRateTrend } from '@/services/mock/quality';

export default function Dashboard() {
  const { equipments, workOrders, realtimeData, updateRealtimeData, getEquipmentStats, getRunningWorkOrders } = useProductionStore();
  const { orders } = useOrderStore();
  const equipmentStats = getEquipmentStats();
  const runningWO = getRunningWorkOrders();
  const realtimePower = getRealtimePower();
  const passRateTrend = getPassRateTrend(7);
  const energyAlerts = mockEnergyAlerts.slice(0, 5);

  useEffect(() => {
    updateRealtimeData();
    const timer = setInterval(() => {
      updateRealtimeData();
    }, 3000);
    return () => clearInterval(timer);
  }, [updateRealtimeData]);

  const todayProduction = {
    target: 500,
    actual: 342,
    rate: 68.4,
  };

  const oeeValue = 78.5;

  const outputTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    legend: {
      data: ['计划产量', '实际产量'],
      textStyle: { color: '#94A3B8' },
      top: 0,
      right: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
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
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(100, 116, 139, 0.2)' },
              { offset: 1, color: 'rgba(100, 116, 139, 0)' },
            ],
          },
        },
      },
      {
        name: '实际产量',
        type: 'line',
        smooth: true,
        data: [45, 110, 195, 260, 342, null, null, null],
        lineStyle: { color: '#3B82F6', width: 3 },
        itemStyle: { color: '#3B82F6' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0)' },
            ],
          },
        },
      },
    ],
  };

  const equipmentDistOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      textStyle: { color: '#94A3B8' },
      itemWidth: 12,
      itemHeight: 12,
    },
    series: [
      {
        type: 'pie',
        radius: ['50%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        label: { show: false },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold',
            color: '#F1F5F9',
          },
        },
        labelLine: { show: false },
        data: [
          { value: equipmentStats.running, name: '运行中', itemStyle: { color: '#10B981' } },
          { value: equipmentStats.idle, name: '待机', itemStyle: { color: '#64748B' } },
          { value: equipmentStats.maintenance, name: '维护中', itemStyle: { color: '#F97316' } },
          { value: equipmentStats.fault, name: '故障', itemStyle: { color: '#EF4444' } },
        ],
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">工作台</h1>
          <p className="text-mes-text-secondary text-sm mt-1">欢迎使用MES系统，以下是今日生产概览</p>
        </div>
        <div className="flex items-center gap-2 text-mes-text-secondary text-sm">
          <Clock className="w-4 h-4" />
          {formatDateTime(new Date())}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <DataCard
          title="今日产量"
          value={todayProduction.actual}
          unit="件"
          icon={<Package className="w-6 h-6" />}
          color="primary"
          trend={{ value: todayProduction.rate, isUp: true, label: '目标达成率' }}
        />
        <DataCard
          title="设备OEE"
          value={oeeValue}
          unit="%"
          icon={<Factory className="w-6 h-6" />}
          color="success"
          trend={{ value: 2.3, isUp: true, label: '较昨日' }}
        />
        <DataCard
          title="运行设备"
          value={`${equipmentStats.running}/${equipments.length}`}
          unit="台"
          icon={<Zap className="w-6 h-6" />}
          color="warning"
          trend={{ value: 0, isUp: false, label: '故障率 12.5%' }}
        />
        <DataCard
          title="质量合格率"
          value={passRateTrend[passRateTrend.length - 1]?.passRate || 96.5}
          unit="%"
          icon={<CheckCircle className="w-6 h-6" />}
          color="info"
          trend={{ value: 0.5, isUp: true, label: '较昨日' }}
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 mes-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-mes-text">今日产量趋势</h3>
            <div className="flex items-center gap-2 text-mes-text-secondary text-sm">
              <span className="text-mes-primary font-medium">{todayProduction.actual}</span>
              <span>/ {todayProduction.target} 件</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
          <ReactECharts option={outputTrendOption} style={{ height: 280 }} />
        </div>

        <div className="mes-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-mes-text">设备状态分布</h3>
            <span className="text-mes-text-secondary text-sm">共 {equipments.length} 台</span>
          </div>
          <ReactECharts option={equipmentDistOption} style={{ height: 240 }} />
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-mes-success" />
              <span className="text-sm text-mes-text-secondary">运行 {equipmentStats.running}台</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-mes-text-muted" />
              <span className="text-sm text-mes-text-secondary">待机 {equipmentStats.idle}台</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-mes-warning" />
              <span className="text-sm text-mes-text-secondary">维护 {equipmentStats.maintenance}台</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-mes-danger" />
              <span className="text-sm text-mes-text-secondary">故障 {equipmentStats.fault}台</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="mes-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-mes-text">执行中工单</h3>
            <span className="text-mes-primary text-sm cursor-pointer hover:underline">
              查看全部 <ChevronRight className="inline w-4 h-4" />
            </span>
          </div>
          <div className="space-y-3">
            {runningWO.slice(0, 4).map((wo) => (
              <div key={wo.id} className="p-3 bg-mes-bg/50 rounded-lg hover:bg-mes-bg transition-colors cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-mes-text">{wo.workOrderNo}</span>
                  <StatusBadge status={wo.status} size="sm" />
                </div>
                <div className="text-xs text-mes-text-secondary mb-2">{wo.productName}</div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-mes-text-muted">
                    {wo.completedQuantity}/{wo.quantity} 件
                  </span>
                  <span className="text-mes-primary">
                    {Math.round((wo.completedQuantity / wo.quantity) * 100)}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 bg-mes-bg-lighter rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-mes-primary to-mes-info rounded-full transition-all"
                    style={{ width: `${(wo.completedQuantity / wo.quantity) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mes-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-mes-text">待办事项</h3>
            <span className="text-mes-danger text-sm">5 项待处理</span>
          </div>
          <div className="space-y-3">
            {[
              { icon: Wrench, text: '维修工单 MT-2025-0603 待处理', type: 'warning' },
              { icon: AlertTriangle, text: '铣床1号 主轴故障需维修', type: 'danger' },
              { icon: Package, text: '采购申请 PR-2025-0602 待审批', type: 'warning' },
              { icon: Zap, text: '数控加工中心1号 功率超标预警', type: 'warning' },
              { icon: CheckCircle, text: '工单 WO-20250618-003 待质检', type: 'info' },
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-3 p-2 hover:bg-mes-bg rounded-lg cursor-pointer transition-colors">
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                    item.type === 'danger' ? 'bg-mes-danger/20 text-mes-danger' :
                    item.type === 'warning' ? 'bg-mes-warning/20 text-mes-warning' :
                    'bg-mes-info/20 text-mes-info'
                  )}
                >
                  <item.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-mes-text truncate">{item.text}</p>
                  <p className="text-xs text-mes-text-muted mt-1">
                    {formatDateTime(new Date(Date.now() - index * 30 * 60 * 1000))}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mes-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-mes-text">能耗预警</h3>
            <span className="text-mes-primary text-sm cursor-pointer hover:underline">
              全部 <ChevronRight className="inline w-4 h-4" />
            </span>
          </div>
          <div className="space-y-3">
            {energyAlerts.slice(0, 4).map((alert) => (
              <div key={alert.id} className="flex items-center justify-between p-3 bg-mes-bg/50 rounded-lg hover:bg-mes-bg transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-2 h-2 rounded-full',
                      alert.alertLevel === 'danger' ? 'bg-mes-danger' : 'bg-mes-warning'
                    )}
                  />
                  <div>
                    <div className="text-sm text-mes-text">{alert.equipmentName}</div>
                    <div className="text-xs text-mes-text-muted">{alert.description}</div>
                  </div>
                </div>
                {!alert.handled && (
                  <span className="text-xs px-2 py-0.5 bg-mes-danger/20 text-mes-danger rounded">
                    未处理
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
