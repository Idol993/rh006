import { useState } from 'react';
import { ShoppingCart, Plus, Search, AlertTriangle, CheckCircle, Clock, Package } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { useOrderStore } from '@/store/orderStore';
import { purchaseStatusLabels } from '@/types/order';
import { cn, formatDateTime } from '@/utils/format';

export default function PurchaseRequestList() {
  const { purchaseRequests } = useOrderStore();
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = purchaseRequests.filter(
    (pr) => {
      const matchSearch = pr.requestNo.toLowerCase().includes(searchText.toLowerCase()) ||
        pr.materialName.toLowerCase().includes(searchText.toLowerCase()) ||
        pr.orderNo.toLowerCase().includes(searchText.toLowerCase());
      const matchStatus = statusFilter === 'all' || pr.status === statusFilter;
      return matchSearch && matchStatus;
    }
  );

  const stats = [
    { label: '待审批', value: purchaseRequests.filter(p => p.status === 'pending').length, color: 'warning', icon: Clock },
    { label: '已批准', value: purchaseRequests.filter(p => p.status === 'approved').length, color: 'info', icon: CheckCircle },
    { label: '采购中', value: purchaseRequests.filter(p => p.status === 'purchasing').length, color: 'primary', icon: Package },
    { label: '已到货', value: purchaseRequests.filter(p => p.status === 'received').length, color: 'success', icon: CheckCircle },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">采购申请</h1>
          <p className="text-mes-text-secondary text-sm mt-1">订单缺料自动生成采购申请</p>
        </div>
        <button className="mes-btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          新建申请
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="mes-card p-4 flex items-center gap-4">
            <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center',
              stat.color === 'primary' && 'bg-mes-primary/20 text-mes-primary',
              stat.color === 'success' && 'bg-mes-success/20 text-mes-success',
              stat.color === 'warning' && 'bg-mes-warning/20 text-mes-warning',
              stat.color === 'info' && 'bg-mes-info/20 text-mes-info',
            )}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-mes-text mono-text">{stat.value}</div>
              <div className="text-sm text-mes-text-secondary">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mes-card p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-mes-text-muted" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="搜索申请号、物料名称、订单号..."
              className="mes-input pl-10"
            />
          </div>
          <div className="w-40">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="mes-select"
            >
              <option value="all">全部状态</option>
              {Object.entries(purchaseStatusLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mes-card flex-1 overflow-auto scrollbar-thin">
        <table className="mes-table">
          <thead className="sticky top-0 z-10">
            <tr>
              <th>申请单号</th>
              <th>关联订单</th>
              <th>物料名称</th>
              <th>规格型号</th>
              <th>申请数量</th>
              <th>申请原因</th>
              <th>状态</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((pr) => (
              <tr key={pr.id} className="hover:bg-mes-bg-lighter/30">
                <td className="font-mono text-mes-primary">{pr.requestNo}</td>
                <td className="text-mes-text-secondary">{pr.orderNo}</td>
                <td>
                  <div className="text-mes-text">{pr.materialName}</div>
                  <div className="text-xs text-mes-text-muted">{pr.materialCode}</div>
                </td>
                <td className="text-mes-text-secondary text-sm">{pr.specification || '-'}</td>
                <td className="mono-text text-mes-text">
                  {pr.quantity} {pr.unit}
                </td>
                <td className="text-mes-text-secondary text-sm">{pr.reason}</td>
                <td>
                  <StatusBadge status={pr.status} />
                </td>
                <td className="text-mes-text-muted text-xs">{formatDateTime(pr.createTime)}</td>
                <td>
                  <div className="flex gap-2">
                    {pr.status === 'pending' && (
                      <>
                        <button className="text-mes-success text-sm hover:underline">批准</button>
                        <button className="text-mes-danger text-sm hover:underline">拒绝</button>
                      </>
                    )}
                    {pr.status === 'purchasing' && (
                      <button className="text-mes-primary text-sm hover:underline">确认到货</button>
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
  );
}
