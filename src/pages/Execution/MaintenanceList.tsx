import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Wrench, Search, ChevronDown, ChevronUp, AlertCircle, User, MapPin, Clock, FileText } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { useProductionStore } from '@/store/productionStore';
import { maintenanceStatusLabels, faultLevelLabels, type FaultLevel, type MaintenanceStatus } from '@/types/production';
import { cn, formatDateTime } from '@/utils/format';

export default function MaintenanceList() {
  const navigate = useNavigate();
  const location = useLocation();
  const { maintenanceOrders, updateMaintenanceOrder } = useProductionStore();

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});

  const state = location.state as { highlightId?: string; autoExpand?: boolean } | null;

  useEffect(() => {
    if (state?.highlightId) {
      setExpandedId(state.highlightId);
      setTimeout(() => {
        rowRefs.current[state.highlightId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } else if (maintenanceOrders.length > 0) {
      const firstPending = maintenanceOrders.find((m) => m.status === 'pending');
      if (state?.autoExpand && firstPending) {
        setExpandedId(firstPending.id);
      }
    }
  }, [state, maintenanceOrders]);

  const filtered = maintenanceOrders.filter((mo) => {
    const matchSearch =
      mo.orderNo.toLowerCase().includes(searchText.toLowerCase()) ||
      mo.equipmentName.toLowerCase().includes(searchText.toLowerCase()) ||
      mo.faultType.toLowerCase().includes(searchText.toLowerCase()) ||
      (mo.faultDescription || '').toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'all' || mo.status === statusFilter;
    const matchLevel = levelFilter === 'all' || mo.faultLevel === levelFilter;
    return matchSearch && matchStatus && matchLevel;
  });

  const stats = [
    { label: '待处理', value: maintenanceOrders.filter((m) => m.status === 'pending').length, color: 'warning' },
    { label: '维修中', value: maintenanceOrders.filter((m) => m.status === 'processing').length, color: 'primary' },
    { label: '已完成', value: maintenanceOrders.filter((m) => m.status === 'completed' || m.status === 'verified').length, color: 'success' },
  ];

  const handleDispatch = (id: string) => {
    updateMaintenanceOrder(id, { status: 'processing', processTime: new Date().toISOString() });
  };

  const handleComplete = (id: string) => {
    updateMaintenanceOrder(id, { status: 'completed', completeTime: new Date().toISOString() });
  };

  const isHighlighted = (id: string) => state?.highlightId === id;

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">维修工单管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">设备故障报修和维修工单跟踪</p>
        </div>
        <button
          onClick={() => navigate('/execution')}
          className="mes-btn-primary flex items-center gap-2"
        >
          <Wrench className="w-4 h-4" />
          去工位报修
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="mes-card p-4 flex items-center gap-4">
            <div
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center',
                stat.color === 'primary' && 'bg-mes-primary/20 text-mes-primary',
                stat.color === 'success' && 'bg-mes-success/20 text-mes-success',
                stat.color === 'warning' && 'bg-mes-warning/20 text-mes-warning'
              )}
            >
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
        <div className="p-4 border-b border-mes-border flex items-center justify-between flex-wrap gap-3">
          <h3 className="font-semibold text-mes-text">
            维修工单列表
            {filtered.length !== maintenanceOrders.length && (
              <span className="ml-2 text-xs text-mes-text-muted">
                (筛选后 {filtered.length} / 共 {maintenanceOrders.length})
              </span>
            )}
          </h3>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mes-text-muted" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索工单号、设备、故障、描述..."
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
                  <option key={key} value={key}>
                    {label}
                  </option>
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
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto scrollbar-thin">
          {filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-mes-text-muted py-16">
              <AlertCircle className="w-12 h-12 mb-3 opacity-40" />
              <p className="text-sm">暂无匹配的维修工单</p>
              <button
                onClick={() => {
                  setSearchText('');
                  setStatusFilter('all');
                  setLevelFilter('all');
                }}
                className="mt-3 text-mes-primary text-sm hover:underline"
              >
                清除筛选条件
              </button>
            </div>
          ) : (
            <table className="mes-table">
              <thead className="sticky top-0 z-10">
                <tr>
                  <th style={{ width: 36 }}></th>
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
                {filtered.map((mo) => {
                  const highlighted = isHighlighted(mo.id);
                  const expanded = expandedId === mo.id;
                  return (
                    <>
                      <tr
                        key={mo.id}
                        ref={(el) => (rowRefs.current[mo.id] = el)}
                        className={cn(
                          'hover:bg-mes-bg-lighter/30 cursor-pointer transition-colors',
                          highlighted && 'bg-mes-primary/10 animate-pulse-slow',
                          highlighted && 'ring-2 ring-mes-primary/50 ring-inset'
                        )}
                        onClick={() => setExpandedId(expanded ? null : mo.id)}
                      >
                        <td className="text-mes-text-muted">
                          {expanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </td>
                        <td className="font-mono text-mes-primary">{mo.orderNo}</td>
                        <td>
                          <div className="text-mes-text">{mo.equipmentName}</div>
                          <div className="text-xs text-mes-text-muted">{mo.workshop}</div>
                        </td>
                        <td className="text-mes-text-secondary">{mo.faultType || '-'}</td>
                        <td className="text-mes-text-secondary text-sm max-w-[220px] truncate">
                          {mo.faultDescription || '-'}
                        </td>
                        <td>
                          <span
                            className={cn(
                              'text-xs px-2 py-0.5 rounded font-medium',
                              mo.faultLevel === 'critical' && 'bg-mes-danger/20 text-mes-danger',
                              mo.faultLevel === 'major' && 'bg-mes-warning/20 text-mes-warning',
                              mo.faultLevel === 'minor' && 'bg-mes-info/20 text-mes-info'
                            )}
                          >
                            {faultLevelLabels[mo.faultLevel] || '-'}
                          </span>
                        </td>
                        <td className="text-mes-text-secondary">{mo.reporter || '-'}</td>
                        <td className="text-mes-text-muted text-xs">{formatDateTime(mo.reportTime)}</td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <StatusBadge status={mo.status} />
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div className="flex gap-2">
                            {mo.status === 'pending' && (
                              <button
                                onClick={() => handleDispatch(mo.id)}
                                className="text-mes-primary text-sm hover:underline"
                              >
                                派工
                              </button>
                            )}
                            {mo.status === 'processing' && (
                              <button
                                onClick={() => handleComplete(mo.id)}
                                className="text-mes-success text-sm hover:underline"
                              >
                                完成
                              </button>
                            )}
                            <button
                              onClick={() => setExpandedId(expanded ? null : mo.id)}
                              className="text-mes-text-secondary text-sm hover:underline"
                            >
                              {expanded ? '收起' : '详情'}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expanded && (
                        <tr
                          key={`${mo.id}-detail`}
                          className={cn('bg-mes-bg-lighter/20', highlighted && 'bg-mes-primary/5')}
                        >
                          <td colSpan={10} className="p-0">
                            <div className="p-5 grid grid-cols-3 gap-6">
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-mes-text flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-mes-primary" />
                                  故障信息
                                </h4>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-start gap-2">
                                    <span className="text-mes-text-muted w-20 flex-shrink-0">故障类型:</span>
                                    <span className="text-mes-text">{mo.faultType || '-'}</span>
                                  </div>
                                  <div className="flex items-start gap-2">
                                    <span className="text-mes-text-muted w-20 flex-shrink-0">故障等级:</span>
                                    <span
                                      className={cn(
                                        'px-2 py-0.5 rounded text-xs font-medium',
                                        mo.faultLevel === 'critical' && 'bg-mes-danger/20 text-mes-danger',
                                        mo.faultLevel === 'major' && 'bg-mes-warning/20 text-mes-warning',
                                        mo.faultLevel === 'minor' && 'bg-mes-info/20 text-mes-info'
                                      )}
                                    >
                                      {faultLevelLabels[mo.faultLevel] || '-'}
                                    </span>
                                  </div>
                                  <div className="flex items-start gap-2">
                                    <span className="text-mes-text-muted w-20 flex-shrink-0">故障描述:</span>
                                    <p className="text-mes-text leading-relaxed bg-mes-bg/50 rounded p-2 flex-1">
                                      {mo.faultDescription || '-'}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-mes-text flex items-center gap-2">
                                  <MapPin className="w-4 h-4 text-mes-success" />
                                  设备信息
                                </h4>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-start gap-2">
                                    <span className="text-mes-text-muted w-20 flex-shrink-0">设备名称:</span>
                                    <span className="text-mes-text">{mo.equipmentName}</span>
                                  </div>
                                  <div className="flex items-start gap-2">
                                    <span className="text-mes-text-muted w-20 flex-shrink-0">所在车间:</span>
                                    <span className="text-mes-text">{mo.workshop || '-'}</span>
                                  </div>
                                  <div className="flex items-start gap-2">
                                    <span className="text-mes-text-muted w-20 flex-shrink-0">设备编号:</span>
                                    <span className="text-mes-text font-mono">{mo.equipmentId || '-'}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-mes-text flex items-center gap-2">
                                  <Clock className="w-4 h-4 text-mes-warning" />
                                  流程信息
                                </h4>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-start gap-2">
                                    <span className="text-mes-text-muted w-20 flex-shrink-0">报修人:</span>
                                    <span className="text-mes-text flex items-center gap-1">
                                      <User className="w-3 h-3" />
                                      {mo.reporter || '-'}
                                    </span>
                                  </div>
                                  <div className="flex items-start gap-2">
                                    <span className="text-mes-text-muted w-20 flex-shrink-0">报修时间:</span>
                                    <span className="text-mes-text">{formatDateTime(mo.reportTime)}</span>
                                  </div>
                                  {mo.processTime && (
                                    <div className="flex items-start gap-2">
                                      <span className="text-mes-text-muted w-20 flex-shrink-0">派工时间:</span>
                                      <span className="text-mes-text">{formatDateTime(mo.processTime)}</span>
                                    </div>
                                  )}
                                  {mo.completeTime && (
                                    <div className="flex items-start gap-2">
                                      <span className="text-mes-text-muted w-20 flex-shrink-0">完成时间:</span>
                                      <span className="text-mes-text">{formatDateTime(mo.completeTime)}</span>
                                    </div>
                                  )}
                                  {mo.maintenancePerson && (
                                    <div className="flex items-start gap-2">
                                      <span className="text-mes-text-muted w-20 flex-shrink-0">维修人员:</span>
                                      <span className="text-mes-text">{mo.maintenancePerson}</span>
                                    </div>
                                  )}
                                  {mo.remark && (
                                    <div className="flex items-start gap-2">
                                      <span className="text-mes-text-muted w-20 flex-shrink-0">备注:</span>
                                      <span className="text-mes-text">{mo.remark}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
