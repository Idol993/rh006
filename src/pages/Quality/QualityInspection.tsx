import { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { ShieldCheck, Search, Eye, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { mockInspections, getPassRateTrend, getDefectTypeStats } from '@/services/mock/quality';
import { defectTypes } from '@/types/quality';
import { cn, formatDateTime } from '@/utils/format';

export default function QualityInspection() {
  const [searchText, setSearchText] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');
  const passRateTrend = getPassRateTrend(7);
  const defectStats = getDefectTypeStats();

  const filtered = mockInspections.filter((ins) => {
    const matchSearch = ins.inspectionNo.toLowerCase().includes(searchText.toLowerCase()) ||
      ins.productName.toLowerCase().includes(searchText.toLowerCase());
    const matchMethod = methodFilter === 'all' || ins.method === methodFilter;
    return matchSearch && matchMethod;
  });

  const passRateOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
      formatter: '{b}<br/>合格率: {c}%',
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      data: passRateTrend.map((d) => d.date.slice(5)),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8' },
    },
    yAxis: {
      type: 'value',
      min: 85,
      max: 100,
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94A3B8', formatter: '{value}%' },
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
          data: [{ yAxis: 95, lineStyle: { color: '#F97316', type: 'dashed' }, label: { color: '#F97316', formatter: '目标 95%' } }],
        },
      },
    ],
  };

  const defectPieOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#F1F5F9' },
      formatter: '{b}: {c} ({d}%)',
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
        data: defectStats.map((d, index) => ({
          value: d.count,
          name: d.name,
          itemStyle: {
            color: ['#3B82F6', '#10B981', '#F97316', '#EF4444', '#8B5CF6', '#06B6D4', '#F43F5E', '#EAB308'][index % 8],
          },
        })),
      },
    ],
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">质量管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">质量检验记录和质量数据分析</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-success/20 rounded-xl flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-mes-success" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">96.8%</div>
            <div className="text-sm text-mes-text-secondary">今日合格率</div>
          </div>
        </div>
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-danger/20 rounded-xl flex items-center justify-center">
            <XCircle className="w-6 h-6 text-mes-danger" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">12</div>
            <div className="text-sm text-mes-text-secondary">今日不良数</div>
          </div>
        </div>
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-primary/20 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-mes-primary" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">156</div>
            <div className="text-sm text-mes-text-secondary">今日检验数</div>
          </div>
        </div>
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-warning/20 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-mes-warning" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">3</div>
            <div className="text-sm text-mes-text-secondary">待处理不合格品</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="col-span-2 mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">合格率趋势（近7天）</h3>
          <ReactECharts option={passRateOption} style={{ height: 250 }} />
        </div>
        <div className="mes-card p-6">
          <h3 className="text-lg font-semibold text-mes-text mb-4">缺陷类型分布</h3>
          <ReactECharts option={defectPieOption} style={{ height: 250 }} />
        </div>
      </div>

      <div className="mes-card flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-mes-border flex items-center justify-between">
          <h3 className="font-semibold text-mes-text">检验记录</h3>
          <div className="flex items-center gap-4">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mes-text-muted" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索检验单号、产品..."
                className="mes-input pl-9 text-sm"
              />
            </div>
            <div className="w-32">
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="mes-select text-sm"
              >
                <option value="all">全部方式</option>
                <option value="vision">视觉检测</option>
                <option value="manual">人工检验</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto scrollbar-thin">
          <table className="mes-table">
            <thead className="sticky top-0 z-10">
              <tr>
                <th>检验单号</th>
                <th>产品名称</th>
                <th>批次号</th>
                <th>检验方式</th>
                <th>数量</th>
                <th>合格数</th>
                <th>不合格数</th>
                <th>合格率</th>
                <th>结果</th>
                <th>检验时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ins) => (
                <tr key={ins.id} className="hover:bg-mes-bg-lighter/30">
                  <td className="font-mono text-mes-primary">{ins.inspectionNo}</td>
                  <td className="text-mes-text">{ins.productName}</td>
                  <td className="text-mes-text-secondary">{ins.batchNo}</td>
                  <td>
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded',
                      ins.method === 'vision'
                        ? 'bg-mes-purple/20 text-mes-purple'
                        : 'bg-mes-info/20 text-mes-info'
                    )}>
                      {ins.method === 'vision' ? '机器视觉' : '人工检验'}
                    </span>
                  </td>
                  <td className="mono-text">{ins.totalQuantity}</td>
                  <td className="mono-text text-mes-success">{ins.passQuantity}</td>
                  <td className="mono-text text-mes-danger">{ins.defectQuantity}</td>
                  <td>
                    <span className={cn(
                      'font-medium mono-text',
                      ins.passRate >= 95 ? 'text-mes-success' : ins.passRate >= 90 ? 'text-mes-warning' : 'text-mes-danger'
                    )}>
                      {ins.passRate}%
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={ins.result} type="quality" />
                  </td>
                  <td className="text-mes-text-muted text-xs">{formatDateTime(ins.inspectTime)}</td>
                  <td>
                    <button className="text-mes-primary text-sm hover:underline flex items-center gap-1">
                      <Eye className="w-4 h-4" /> 详情
                    </button>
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
