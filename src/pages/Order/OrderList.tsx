import { useState } from 'react';
import { Plus, Search, Filter, ChevronRight, Package, AlertTriangle, CheckCircle } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { useOrderStore } from '@/store/orderStore';
import { orderStatusLabels, priorityLabels } from '@/types/order';
import { cn, formatDateTime } from '@/utils/format';

export default function OrderList() {
  const { orders, setSelectedOrder } = useOrderStore();
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const filteredOrders = orders.filter((order) => {
    const matchSearch =
      order.orderNo.toLowerCase().includes(searchText.toLowerCase()) ||
      order.productName.toLowerCase().includes(searchText.toLowerCase()) ||
      order.customer.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'text-mes-text-muted',
      medium: 'text-mes-info',
      high: 'text-mes-warning',
      urgent: 'text-mes-danger',
    };
    return colors[priority] || 'text-mes-text-muted';
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">订单管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">管理生产订单，查看订单状态和详情</p>
        </div>
        <button className="mes-btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          新建订单
        </button>
      </div>

      <div className="mes-card p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-mes-text-muted" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="搜索订单号、产品名称、客户..."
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
              {Object.entries(orderStatusLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <button className="mes-btn-outline flex items-center gap-2">
            <Filter className="w-4 h-4" />
            高级筛选
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: '全部订单', value: orders.length, color: 'primary', icon: Package },
          { label: '待排产', value: orders.filter(o => o.status === 'pending').length, color: 'warning', icon: AlertTriangle },
          { label: '生产中', value: orders.filter(o => o.status === 'producing').length, color: 'primary', icon: Package },
          { label: '已完成', value: orders.filter(o => o.status === 'completed' || o.status === 'closed').length, color: 'success', icon: CheckCircle },
        ].map((stat, index) => (
          <div key={index} className="mes-card p-4 flex items-center gap-4">
            <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center',
              stat.color === 'primary' && 'bg-mes-primary/20 text-mes-primary',
              stat.color === 'success' && 'bg-mes-success/20 text-mes-success',
              stat.color === 'warning' && 'bg-mes-warning/20 text-mes-warning',
              stat.color === 'danger' && 'bg-mes-danger/20 text-mes-danger',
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

      <div className="mes-card flex-1 overflow-hidden flex flex-col">
        <div className="overflow-auto flex-1 scrollbar-thin">
          <table className="mes-table">
            <thead className="sticky top-0 z-10">
              <tr>
                <th>订单号</th>
                <th>产品名称</th>
                <th>数量</th>
                <th>客户</th>
                <th>优先级</th>
                <th>状态</th>
                <th>交货日期</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className={cn('cursor-pointer', selectedOrderId === order.id && 'bg-mes-primary/5')}
                  onClick={() => setSelectedOrderId(order.id)}
                >
                  <td className="font-mono text-mes-primary">{order.orderNo}</td>
                  <td>
                    <div className="text-mes-text font-medium">{order.productName}</div>
                    <div className="text-xs text-mes-text-muted">{order.productCode}</div>
                  </td>
                  <td className="mono-text">
                    {order.quantity} {order.unit}
                  </td>
                  <td className="text-mes-text-secondary">{order.customer}</td>
                  <td>
                    <span className={cn('text-sm font-medium', getPriorityColor(order.priority))}>
                      {priorityLabels[order.priority]}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={order.status} type="order" />
                  </td>
                  <td className="text-mes-text-secondary">{order.deliveryDate}</td>
                  <td className="text-mes-text-muted text-xs">{formatDateTime(order.createTime)}</td>
                  <td>
                    <button
                      className="text-mes-primary text-sm hover:underline flex items-center gap-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedOrder(order);
                      }}
                    >
                      详情 <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-mes-border/50 flex items-center justify-between">
          <span className="text-sm text-mes-text-muted">
            共 {filteredOrders.length} 条记录
          </span>
          <div className="flex items-center gap-2">
            <button className="mes-btn-outline text-sm py-1">上一页</button>
            <button className="mes-btn-primary text-sm py-1">1</button>
            <button className="mes-btn-outline text-sm py-1">2</button>
            <button className="mes-btn-outline text-sm py-1">3</button>
            <button className="mes-btn-outline text-sm py-1">下一页</button>
          </div>
        </div>
      </div>
    </div>
  );
}
