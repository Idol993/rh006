import { useState } from 'react';
import { Search, Lock, Unlock, AlertTriangle, CheckCircle, Wrench } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { mockInspections, mockDefectRecords } from '@/services/mock/quality';
import { defectLevelLabels, defectTypes } from '@/types/quality';
import { cn, formatDateTime } from '@/utils/format';

export default function DefectList() {
  const [searchText, setSearchText] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const allDefects = [
    ...mockInspections.flatMap((ins) =>
      ins.defectRecords.map((dr) => ({
        ...dr,
        inspectionNo: ins.inspectionNo,
        productName: ins.productName,
        batchNo: ins.batchNo,
        workOrderNo: ins.workOrderNo,
        inspectTime: ins.inspectTime,
        method: ins.method,
      }))
    ),
    ...mockDefectRecords.map((dr) => ({
      ...dr,
      inspectionNo: 'QI-000',
      productName: '测试产品',
      batchNo: 'B000',
      workOrderNo: 'WO-000',
      inspectTime: '2025-06-17 10:00:00',
      method: 'manual',
    })),
  ];

  const filtered = allDefects.filter((d) => {
    const matchSearch = d.defectType.toLowerCase().includes(searchText.toLowerCase()) ||
      d.productName.toLowerCase().includes(searchText.toLowerCase()) ||
      d.inspectionNo.toLowerCase().includes(searchText.toLowerCase());
    const matchLevel = levelFilter === 'all' || d.defectLevel === levelFilter;
    const matchStatus = statusFilter === 'all' ||
      (statusFilter === 'locked' && d.isLocked) ||
      (statusFilter === 'unlocked' && !d.isLocked);
    return matchSearch && matchLevel && matchStatus;
  });

  const lockedCount = allDefects.filter((d) => d.isLocked).length;

  const getDefectTypeName = (type: string) => {
    const found = defectTypes.find((d) => d.code === type);
    return found?.name || type;
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">不合格品管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">不合格品记录、原因分析和处理</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-danger/20 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-mes-danger" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">{allDefects.length}</div>
            <div className="text-sm text-mes-text-secondary">总不良记录</div>
          </div>
        </div>
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-warning/20 rounded-xl flex items-center justify-center">
            <Lock className="w-6 h-6 text-mes-warning" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">{lockedCount}</div>
            <div className="text-sm text-mes-text-secondary">已锁定</div>
          </div>
        </div>
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-success/20 rounded-xl flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-mes-success" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">{allDefects.length - lockedCount}</div>
            <div className="text-sm text-mes-text-secondary">已处理</div>
          </div>
        </div>
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-info/20 rounded-xl flex items-center justify-center">
            <Wrench className="w-6 h-6 text-mes-info" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">2</div>
            <div className="text-sm text-mes-text-secondary">待评审</div>
          </div>
        </div>
      </div>

      <div className="mes-card flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-mes-border flex items-center justify-between">
          <h3 className="font-semibold text-mes-text">不合格品列表</h3>
          <div className="flex items-center gap-4">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mes-text-muted" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="搜索缺陷类型、产品、检验单..."
                className="mes-input pl-9 text-sm"
              />
            </div>
            <div className="w-32">
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="mes-select text-sm"
              >
                <option value="all">全部等级</option>
                <option value="minor">轻微</option>
                <option value="major">严重</option>
                <option value="critical">致命</option>
              </select>
            </div>
            <div className="w-32">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="mes-select text-sm"
              >
                <option value="all">全部状态</option>
                <option value="locked">已锁定</option>
                <option value="unlocked">未锁定</option>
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
                <th>缺陷类型</th>
                <th>缺陷描述</th>
                <th>缺陷等级</th>
                <th>数量</th>
                <th>位置</th>
                <th>原因分析</th>
                <th>状态</th>
                <th>处理措施</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((defect, index) => (
                <tr key={defect.id + '-' + index} className="hover:bg-mes-bg-lighter/30">
                  <td className="font-mono text-mes-primary text-sm">{defect.inspectionNo}</td>
                  <td className="text-mes-text text-sm">{defect.productName}</td>
                  <td className="text-mes-text">{getDefectTypeName(defect.defectType)}</td>
                  <td className="text-mes-text-secondary text-sm max-w-[180px] truncate">
                    {defect.defectDescription}
                  </td>
                  <td>
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded font-medium',
                      defect.defectLevel === 'critical' && 'bg-mes-danger/20 text-mes-danger',
                      defect.defectLevel === 'major' && 'bg-mes-warning/20 text-mes-warning',
                      defect.defectLevel === 'minor' && 'bg-mes-info/20 text-mes-info'
                    )}>
                      {defectLevelLabels[defect.defectLevel]}
                    </span>
                  </td>
                  <td className="mono-text">{defect.quantity}</td>
                  <td className="text-mes-text-secondary text-sm">{defect.position || '-'}</td>
                  <td className="text-mes-text-secondary text-sm max-w-[150px] truncate">
                    {defect.cause || '待分析'}
                  </td>
                  <td>
                    {defect.isLocked ? (
                      <span className="flex items-center gap-1 text-mes-warning text-sm">
                        <Lock className="w-4 h-4" />
                        已锁定
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-mes-success text-sm">
                        <Unlock className="w-4 h-4" />
                        可处理
                      </span>
                    )}
                  </td>
                  <td className="text-mes-text-secondary text-sm max-w-[150px] truncate">
                    {defect.measure || '待制定'}
                  </td>
                  <td>
                    <div className="flex gap-2">
                      {!defect.isLocked && (
                        <button className="text-mes-warning text-sm hover:underline">锁定</button>
                      )}
                      {defect.isLocked && (
                        <button className="text-mes-success text-sm hover:underline">解锁</button>
                      )}
                      <button className="text-mes-primary text-sm hover:underline">处理</button>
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
