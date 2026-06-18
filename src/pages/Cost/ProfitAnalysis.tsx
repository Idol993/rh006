import { useState, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { TrendingUp, DollarSign, Package, BarChart2, PieChart } from 'lucide-react';
import DataCard from '@/components/business/DataCard';
import { getCostSummary, getProductProfit, getWorkshopCosts, getCostTrend } from '@/services/mock/cost';
import { cn, formatCurrency } from '@/utils/format';

export default function ProfitAnalysis() {
  const [period, setPeriod] = useState<'month' | 'quarter' | 'year'>('month');
  const costSummary = useMemo(() => getCostSummary(period), [period]);
  const productProfit = useMemo(() => getProductProfit(), []);
  const workshopCosts = useMemo(() => getWorkshopCosts(), []);
  const costTrend = useMemo(() => getCostTrend(12), []);

  const profitRankOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
    },
    grid: { left: '3%', right: '10%', bottom: '3%', top: '5%', containLabel: true },
    xAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
      splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      data: productProfit.map((p) => p.productName).reverse(),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
    },
    series: [
      {
        type: 'bar',
        data: productProfit.map((p) => p.profitRate).reverse(),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 1, y2: 0,
            colorStops: [
              { offset: 0, color: '#10B981' },
              { offset: 1, color: '#3B82F6' },
            ],
          },
          borderRadius: [0, 4, 4, 0],
        },
        label: {
          show: true,
          position: 'right',
          color: '#F1F5F9',
          formatter: '{c}%',
        },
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
      data: ['利润率', '利润'],
      textStyle: { color: '#94A3B8' },
      top: 0,
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: {
      type: 'category',
      data: costTrend.map((d) => d.month),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
    },
    yAxis: [
      {
        type: 'value',
        name: '利润率(%)',
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#94A3B8' },
        splitLine: { lineStyle: { color: '#334155', type: 'dashed' } },
      },
      {
        type: 'value',
        name: '利润(万)',
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#94A3B8' },
      },
    ],
    series: [
      {
        name: '利润率',
        type: 'line',
        smooth: true,
        yAxisIndex: 0,
        data: costTrend.map((d) => ((d.profit / d.revenue) * 100).toFixed(1)),
        lineStyle: { color: '#10B981', width: 3 },
        itemStyle: { color: '#10B981' },
      },
      {
        name: '利润',
        type: 'bar',
        yAxisIndex: 1,
        data: costTrend.map((d) => (d.profit / 10000).toFixed(1)),
        itemStyle: { color: '#3B82F6' },
        barWidth: 16,
      },
    ],
  };

  const workshopPieOption = {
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
        data: workshopCosts.map((ws, index) => ({
          value: ws.totalCost,
          name: ws.workshop,
          itemStyle: {
            color: ['#3B82F6', '#10B981', '#F97316'][index % 3],
          },
        })),
      },
    ],
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">利润分析</h1>
          <p className="text-mes-text-secondary text-sm mt-1">产品盈利分析和成本构成分析</p>
        </div>
        <div className="flex gap-2">
          {(['month', 'quarter', 'year'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                'px-4 py-2 text-sm rounded-md transition-colors',
                period === p
                  ? 'bg-mes-primary text-white'
                  : 'bg-mes-bg-light text-mes-text-secondary hover:text-mes-text border border-mes-border'
              )}
            >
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
          trend={{ value: 8.5, isUp: true, label: '同比增长' }}
        />
        <DataCard
          title="总成本"
          value={formatCurrency(costSummary.totalCost).slice(1)}
          unit="元"
          icon={<Package className="w-6 h-6" />}
          color="warning"
          trend={{ value: 3.2, isUp: false, label: '同比下降' }}
        />
        <DataCard
          title="总利润"
          value={formatCurrency(costSummary.totalProfit).slice(1)}
          unit="元"
          icon={<TrendingUp className="w-6 h-6" />}
          color="success"
          trend={{ value: 12.8, isUp: true, label: '同比增长' }}
        />
        <DataCard
          title="平均利润率"
          value={costSummary.profitRate}
          unit="%"
          icon={<BarChart2 className="w-6 h-6" />}
          color="purple"
          trend={{ value: 2.1, isUp: true, label: '同比提升' }}
        />
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="col-span-2 mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">利润趋势</h3>
          <ReactECharts option={profitTrendOption} style={{ height: 280 }} />
        </div>

        <div className="mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">车间成本占比</h3>
          <ReactECharts option={workshopPieOption} style={{ height: 280 }} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 flex-1 overflow-hidden">
        <div className="mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">产品利润率排名</h3>
          <ReactECharts option={profitRankOption} style={{ height: 'calc(100% - 32px)' }} />
        </div>

        <div className="mes-card p-6 overflow-auto scrollbar-thin">
          <h3 className="text-lg font-semibold text-mes-text mb-4">产品盈利明细</h3>
          <table className="mes-table">
            <thead>
              <tr>
                <th>产品名称</th>
                <th>产量</th>
                <th>营收</th>
                <th>成本</th>
                <th>利润</th>
                <th>利润率</th>
              </tr>
            </thead>
            <tbody>
              {productProfit.map((p) => (
                <tr key={p.productCode}>
                  <td>
                    <div className="text-mes-text font-medium">{p.productName}</div>
                    <div className="text-xs text-mes-text-muted">{p.productCode}</div>
                  </td>
                  <td className="mono-text">{p.quantity}</td>
                  <td className="mono-text text-mes-primary">{formatCurrency(p.revenue)}</td>
                  <td className="mono-text text-mes-warning">{formatCurrency(p.cost)}</td>
                  <td className="mono-text text-mes-success font-medium">{formatCurrency(p.profit)}</td>
                  <td>
                    <span className={cn(
                      'font-medium',
                      p.profitRate >= 20 ? 'text-mes-success' : p.profitRate >= 10 ? 'text-mes-warning' : 'text-mes-danger'
                    )}>
                      {p.profitRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 className="text-lg font-semibold text-mes-text mt-6 mb-4">车间成本明细</h3>
          <table className="mes-table">
            <thead>
              <tr>
                <th>车间</th>
                <th>材料</th>
                <th>人工</th>
                <th>能耗</th>
                <th>总成本</th>
                <th>成本率</th>
              </tr>
            </thead>
            <tbody>
              {workshopCosts.map((ws, index) => (
                <tr key={index}>
                  <td className="text-mes-text">{ws.workshop}</td>
                  <td className="mono-text text-sm">{formatCurrency(ws.materialCost)}</td>
                  <td className="mono-text text-sm">{formatCurrency(ws.laborCost)}</td>
                  <td className="mono-text text-sm">{formatCurrency(ws.energyCost)}</td>
                  <td className="mono-text text-mes-primary font-medium">{formatCurrency(ws.totalCost)}</td>
                  <td>
                    <span className="text-mes-text-secondary">{ws.costRate}%</span>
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
