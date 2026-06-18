import { useState } from 'react';
import { Wrench, Search, Clock, CheckCircle, AlertTriangle, User } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { mockMaintenanceOrders } from '@/services/mock/production';
import { maintenanceStatusLabels, faultLevelLabels } from '@/types/production';
import { cn, formatDateTime } from '@/utils/format';

export default function MaintenanceList() {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');

  const filtered = mockMaintenanceOrders.filter((mo) => {
    const matchSearch = mo.orderNo.toLowerCase().includes(searchText.toLowerCase()) ||
      mo.equipmentName.toLowerCase().includes(searchText.toLowerCase()) ||
      mo.faultType.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'all' || mo.status === statusFilter;
    const matchLevel = levelFilter === 'all' || mo.faultLevel === levelFilter;
    return matchSearch && matchStatus && matchLevel;
  });

  const stats = [
    { label: '待处理', value: mockMaintenanceOrders.filter((m) => m.status === 'pending').length, color: 'warning' },
    { label: '维修中', value: mockMaintenanceOrders.filter((m) => m.status === 'processing').length, color: 'primary' },
    { label: '已完成', value: mockMaintenanceOrders.filter((m) => m.status === 'completed' || m.status === 'verified').length, color: 'success' },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">维修工单管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">设备故障报修和维修工单跟踪</p>
        </div>
        <button className="mes-btn-primary flex items-center gap-2">
          <Wrench className="w-4 h-4" />
          新建报修
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="mes-card p-4 flex items-center gap-4">
            <div className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center',
              stat.color === 'primary' && 'bg-mes-primary/20 text-mes-primary',
              stat.color === 'success' && 'bg-mes-success/20 text-mes-success',
              stat.color === 'warning' && 'bg-mes-warning/20 text-mes-warning',
            )}>
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-mes-text mono-text">{stat.value}</div>
              <div className="text-sm text-mes-text-secondary">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mes-card flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-mes-border flex items-center justify-between">
          <h3 className="font-semibold text-mes-text">维修工单列表</h3>
          <div className="flex items-center gap-4">
            <div className="relative w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mes-text-muted" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索工单号、设备、故障..."
                className="mes-input pl-9 text-sm"
              />
            </div>
            <div className="w-32">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="mes-select text-sm"
              >
                <option value="all">全部状态</option>
                {Object.entries(maintenanceStatusLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div className="w-32">
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="mes-select text-sm"
              >
                <option value="all">全部等级</option>
                {Object.entries(faultLevelLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto scrollbar-thin">
          <table className="mes-table">
            <thead className="sticky top-0 z-10">
              <tr>
                <th>工单号</th>
                <th>设备名称</th>
                <th>故障类型</th>
                <th>故障描述</th>
                <th>故障等级</th>
                <th>报修人</th>
                <th>报修时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((mo) => (
                <tr key={mo.id} className="hover:bg-mes-bg-lighter/30">
                  <td className="font-mono text-mes-primary">{mo.orderNo}</td>
                  <td>
                    <div className="text-mes-text">{mo.equipmentName}</div>
                    <div className="text-xs text-mes-text-muted">{mo.workshop}</div>
                  </td>
                  <td className="text-mes-text-secondary">{mo.faultType}</td>
                  <td className="text-mes-text-secondary text-sm max-w-[200px] truncate">
                    {mo.faultDescription}
                  </td>
                  <td>
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded font-medium',
                      mo.faultLevel === 'critical' && 'bg-mes-danger/20 text-mes-danger',
                      mo.faultLevel === 'major' && 'bg-mes-warning/20 text-mes-warning',
                      mo.faultLevel === 'minor' && 'bg-mes-info/20 text-mes-info',
                    )}>
                      {faultLevelLabels[mo.faultLevel]}
                    </span>
                  </td>
                  <td className="text-mes-text-secondary">{mo.reporter}</td>
                  <td className="text-mes-text-muted text-xs">{formatDateTime(mo.reportTime)}</td>
                  <td>
                    <StatusBadge status={mo.status} />
                  </td>
                  <td>
                    <div className="flex gap-2">
                      {mo.status === 'pending' && (
                        <button className="text-mes-primary text-sm hover:underline">派工</button>
                      )}
                      {mo.status === 'processing' && (
                        <button className="text-mes-success text-sm hover:underline">完成</button>
                      )}
                      <button className="text-mes-text-secondary text-sm hover:underline">详情</button>
                    </div>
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
