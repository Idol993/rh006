import { useState, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { DollarSign, TrendingUp, Package, BarChart2, PieChart, Calendar } from 'lucide-react';
import DataCard from '@/components/business/DataCard';
import { getCostSummary, getProductProfit, getWorkshopCosts, getCostTrend, mockCostRecords } from '@/services/mock/cost';
import { cn, formatCurrency, formatNumber } from '@/utils/format';

export default function CostAccounting() {
  const [period, setPeriod] = useState<'month' | 'quarter' | 'year'>('month');
  const costSummary = useMemo(() => getCostSummary(period), [period]);
  const productProfit = useMemo(() => getProductProfit(), []);
  const workshopCosts = useMemo(() => getWorkshopCosts(), []);
  const costTrend = useMemo(() => getCostTrend(6), []);

  const costPieOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
      formatter: '{b}: ¥{c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      textStyle: { color: '#94A3B8', fontSize: 12 },
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#F1F5F9' },
        },
        labelLine: { show: false },
        data: [
          { value: costSummary.materialCost, name: '材料成本', itemStyle: { color: '#3B82F6' } },
          { value: costSummary.laborCost, name: '人工成本', itemStyle: { color: '#10B981' } },
          { value: costSummary.energyCost, name: '能耗成本', itemStyle: { color: '#F97316' } },
          { value: costSummary.equipmentCost, name: '设备成本', itemStyle: { color: '#8B5CF6' } },
          { value: costSummary.otherCost, name: '其他成本', itemStyle: { color: '#64748B' } },
        ],
      },
    ],
  };

  const profitTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    legend: {
      data: ['收入', '成本', '利润'],
      textStyle: { color: '#94A3B8' },
      top: 0,
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: {
      type: 'category',
      data: costTrend.map((d) => d.month.slice(5)),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
    },
    yAxis: {
      type: 'value',
      name: '金额(万元)',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
      splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
    },
    series: [
      {
        name: '收入',
        type: 'bar',
        data: costTrend.map((d) => (d.revenue / 10000).toFixed(1)),
        itemStyle: { color: '#3B82F6' },
        barWidth: 20,
      },
      {
        name: '成本',
        type: 'bar',
        data: costTrend.map((d) => (d.cost / 10000).toFixed(1)),
        itemStyle: { color: '#F97316' },
        barWidth: 20,
      },
      {
        name: '利润',
        type: 'line',
        smooth: true,
        data: costTrend.map((d) => (d.profit / 10000).toFixed(1)),
        lineStyle: { color: '#10B981', width: 3 },
        itemStyle: { color: '#10B981' },
      },
    ],
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">工单成本核算</h1>
          <p className="text-mes-text-secondary text-sm mt-1">自动核算工单成本，分析盈利情况</p>
        </div>
        <div className="flex gap-2">
          {(['month', 'quarter', 'year'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                'px-4 py-2 text-sm rounded-md transition-colors flex items-center gap-2',
                period === p
                  ? 'bg-mes-primary text-white'
                  : 'bg-mes-bg-light text-mes-text-secondary hover:text-mes-text border border-mes-border'
              )}
            >
              <Calendar className="w-4 h-4" />
              {p === 'month' ? '本月' : p === 'quarter' ? '本季度' : '本年'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-6">
        <DataCard
          title="总营收"
          value={formatCurrency(costSummary.totalRevenue).slice(1)}
          unit="元"
          icon={<DollarSign className="w-6 h-6" />}
          color="primary"
          trend={{ value: 8.5, isUp: true, label: '同比' }}
        />
        <DataCard
          title="总成本"
          value={formatCurrency(costSummary.totalCost).slice(1)}
          unit="元"
          icon={<Package className="w-6 h-6" />}
          color="warning"
          trend={{ value: 3.2, isUp: false, label: '同比' }}
        />
        <DataCard
          title="总利润"
          value={formatCurrency(costSummary.totalProfit).slice(1)}
          unit="元"
          icon={<TrendingUp className="w-6 h-6" />}
          color="success"
          trend={{ value: 12.8, isUp: true, label: '同比' }}
        />
        <DataCard
          title="利润率"
          value={costSummary.profitRate}
          unit="%"
          icon={<BarChart2 className="w-6 h-6" />}
          color="purple"
          trend={{ value: 2.1, isUp: true, label: '同比' }}
        />
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">成本构成</h3>
          <ReactECharts option={costPieOption} style={{ height: 240 }} />
        </div>

        <div className="col-span-2 mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">营收利润趋势</h3>
          <ReactECharts option={profitTrendOption} style={{ height: 240 }} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 flex-1 overflow-hidden">
        <div className="mes-card p-6 overflow-auto scrollbar-thin">
          <h3 className="text-lg font-semibold text-mes-text mb-4">产品盈利分析</h3>
          <div className="space-y-4">
            {productProfit.map((p) => (
              <div key={p.productCode} className="p-4 bg-mes-bg/50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-mes-text font-medium">{p.productName}</div>
                    <div className="text-xs text-mes-text-muted">{p.productCode}</div>
                  </div>
                  <div className="text-right">
                    <div className={cn(
                      'font-bold mono-text',
                      p.profitRate >= 20 ? 'text-mes-success' : p.profitRate >= 10 ? 'text-mes-warning' : 'text-mes-danger'
                    )}>
                      {p.profitRate}%
                    </div>
                    <div className="text-xs text-mes-text-muted">利润率</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-mes-text-muted text-xs">产量</div>
                    <div className="text-mes-text font-medium mono-text">{p.quantity}</div>
                  </div>
                  <div>
                    <div className="text-mes-text-muted text-xs">营收</div>
                    <div className="text-mes-primary font-medium mono-text">
                      {formatCurrency(p.revenue)}
                    </div>
                  </div>
                  <div>
                    <div className="text-mes-text-muted text-xs">单位利润</div>
                    <div className="text-mes-success font-medium mono-text">
                      {formatCurrency(p.unitProfit)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mes-card p-6 overflow-auto scrollbar-thin">
          <h3 className="text-lg font-semibold text-mes-text mb-4">工单成本明细</h3>
          <table className="mes-table">
            <thead>
              <tr>
                <th>工单号</th>
                <th>产品</th>
                <th>数量</th>
                <th>总成本</th>
                <th>单位成本</th>
                <th>利润</th>
                <th>利润率</th>
              </tr>
            </thead>
            <tbody>
              {mockCostRecords.map((c) => (
                <tr key={c.id}>
                  <td className="font-mono text-mes-primary text-sm">{c.workOrderNo}</td>
                  <td className="text-mes-text">{c.productName}</td>
                  <td className="mono-text">{c.quantity}</td>
                  <td className="mono-text text-mes-warning">{formatCurrency(c.totalCost)}</td>
                  <td className="mono-text">{formatCurrency(c.unitCost)}</td>
                  <td className="mono-text text-mes-success">{formatCurrency(c.profit)}</td>
                  <td>
                    <span className={cn(
                      'font-medium',
                      c.profitRate >= 20 ? 'text-mes-success' : c.profitRate >= 10 ? 'text-mes-warning' : 'text-mes-danger'
                    )}>
                      {c.profitRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
