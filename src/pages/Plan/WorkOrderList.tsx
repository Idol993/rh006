import { useState } from 'react';
import { Plus, Calendar, Clock, Settings2, ChevronRight } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { useProductionStore } from '@/store/productionStore';
import { useOrderStore } from '@/store/orderStore';
import { workOrderStatusLabels } from '@/types/production';
import { cn, formatDateTime } from '@/utils/format';

export default function WorkOrderList() {
  const { workOrders, equipments } = useProductionStore();
  const { orders } = useOrderStore();
  const [activeTab, setActiveTab] = useState('all');
  const [searchText, setSearchText] = useState('');

  const tabs = [
    { key: 'all', label: '全部', count: workOrders.length },
    { key: 'pending', label: '待下发', count: workOrders.filter(w => w.status === 'pending').length },
    { key: 'ready', label: '已就绪', count: workOrders.filter(w => w.status === 'ready').length },
    { key: 'running', label: '执行中', count: workOrders.filter(w => w.status === 'running').length },
    { key: 'completed', label: '已完成', count: workOrders.filter(w => w.status === 'completed' || w.status === 'closed').length },
  ];

  const filteredWO = workOrders.filter(wo => {
    const matchTab = activeTab === 'all' || wo.status === activeTab ||
      (activeTab === 'completed' && (wo.status === 'completed' || wo.status === 'closed'));
    const matchSearch = wo.workOrderNo.toLowerCase().includes(searchText.toLowerCase()) ||
      wo.productName.toLowerCase().includes(searchText.toLowerCase()) ||
      wo.equipmentName.toLowerCase().includes(searchText.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">工单管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">生产工单的下发、跟踪和管理</p>
        </div>
        <div className="flex gap-2">
          <button className="mes-btn-outline flex items-center gap-2">
            <Settings2 className="w-4 h-4" />
            排程设置
          </button>
          <button className="mes-btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            新建工单
          </button>
        </div>
      </div>

      <div className="mes-card mb-6">
        <div className="flex border-b border-mes-border">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-6 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
                activeTab === tab.key
                  ? 'border-mes-primary text-mes-primary'
                  : 'border-transparent text-mes-text-secondary hover:text-mes-text'
              )}
            >
              {tab.label}
              <span className="ml-2 px-2 py-0.5 text-xs bg-mes-bg-lighter rounded-full">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="p-4 border-b border-mes-border/50">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                placeholder="搜索工单号、产品、设备..."
                className="mes-input pl-10"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-mes-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div className="w-40">
              <select className="mes-select">
                <option>全部车间</option>
                <option>生产一车间</option>
                <option>生产二车间</option>
                <option>装配车间</option>
              </select>
            </div>
            <div className="w-40">
              <select className="mes-select">
                <option>全部设备</option>
                {equipments.map(eq => (
                  <option key={eq.id} value={eq.id}>{eq.equipmentName}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-auto max-h-[500px] scrollbar-thin">
          <table className="mes-table">
            <thead className="sticky top-0 z-10">
              <tr>
                <th>工单号</th>
                <th>关联订单</th>
                <th>产品名称</th>
                <th>工序</th>
                <th>设备</th>
                <th>数量</th>
                <th>进度</th>
                <th>状态</th>
                <th>计划时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredWO.map(wo => (
                <tr key={wo.id} className="hover:bg-mes-bg-lighter/30">
                  <td className="font-mono text-mes-primary">{wo.workOrderNo}</td>
                  <td className="text-mes-text-secondary text-sm">{wo.orderNo}</td>
                  <td>
                    <div className="text-mes-text">{wo.productName}</div>
                    <div className="text-xs text-mes-text-muted">{wo.productCode}</div>
                  </td>
                  <td className="text-mes-text-secondary">
                    {wo.processSeq} - {wo.processName}
                  </td>
                  <td className="text-mes-text-secondary">{wo.equipmentName}</td>
                  <td className="mono-text">
                    {wo.completedQuantity}/{wo.quantity}
                  </td>
                  <td className="w-32">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-mes-bg-lighter rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-mes-primary to-mes-info rounded-full"
                          style={{ width: `${(wo.completedQuantity / wo.quantity) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-mes-text-secondary w-10 text-right">
                        {Math.round((wo.completedQuantity / wo.quantity) * 100)}%
                      </span>
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={wo.status} />
                  </td>
                  <td className="text-xs text-mes-text-muted">
                    <div>{wo.plannedStartTime?.split(' ')[0] || '-'}</div>
                    <div>{wo.plannedEndTime?.split(' ')[0] || '-'}</div>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      {wo.status === 'pending' && (
                        <button className="text-mes-success text-sm hover:underline">下发</button>
                      )}
                      {wo.status === 'ready' && (
                        <button className="text-mes-primary text-sm hover:underline">开工</button>
                      )}
                      <button className="text-mes-text-secondary text-sm hover:underline">
                        详情
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-mes-border/50 flex items-center justify-between">
          <span className="text-sm text-mes-text-muted">共 {filteredWO.length} 条记录</span>
          <div className="flex items-center gap-2">
            <button className="mes-btn-outline text-sm py-1">上一页</button>
            <button className="mes-btn-primary text-sm py-1">1</button>
            <button className="mes-btn-outline text-sm py-1">2</button>
            <button className="mes-btn-outline text-sm py-1">下一页</button>
          </div>
        </div>
      </div>
    </div>
  );
}
