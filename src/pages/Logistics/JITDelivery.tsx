import { useState, useEffect } from 'react';
import { Truck, Package, Clock, MapPin, ChevronRight, Search, Activity } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { mockDeliveries, mockAGVs, updateAGVPosition } from '@/services/mock/logistics';
import { cn, formatDateTime } from '@/utils/format';

export default function JITDelivery() {
  const [deliveries, setDeliveries] = useState(mockDeliveries);
  const [agvs, setAgvs] = useState(mockAGVs);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAGV, setSelectedAGV] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setAgvs((prev) =>
        prev.map((agv) => {
          if (agv.status === 'working' && agv.targetPosition) {
            const dx = agv.targetPosition.x - agv.currentPosition.x;
            const dy = agv.targetPosition.y - agv.currentPosition.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 2) {
              return {
                ...agv,
                currentPosition: { ...agv.targetPosition },
                status: 'idle' as const,
                targetPosition: undefined,
                currentTaskId: undefined,
                currentDeliveryNo: undefined,
              };
            } else {
              const speed = 1.5;
              const ratio = speed / dist;
              return {
                ...agv,
                currentPosition: {
                  x: agv.currentPosition.x + dx * ratio,
                  y: agv.currentPosition.y + dy * ratio,
                },
              };
            }
          }
          return agv;
        })
      );
    }, 500);

    return () => clearInterval(timer);
  }, []);

  const filtered = deliveries.filter((d) => {
    const matchSearch = d.deliveryNo.toLowerCase().includes(searchText.toLowerCase()) ||
      d.materialName.toLowerCase().includes(searchText.toLowerCase()) ||
      d.workOrderNo.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const workingAgvs = agvs.filter((a) => a.status === 'working').length;

  const workshopMapSvg = (
    <div className="relative w-full h-full bg-mes-bg rounded-lg overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30" />
      
      <div className="absolute top-4 left-4 text-sm text-mes-text-secondary font-medium">车间布局图</div>
      
      <div className="absolute top-8 left-8 right-8 bottom-8">
        <div className="absolute top-0 left-0 w-[45%] h-[45%] border border-mes-primary/30 rounded-lg bg-mes-primary/5">
          <div className="absolute top-2 left-2 text-xs text-mes-primary font-medium">生产一车间</div>
          <div className="absolute inset-0 flex items-center justify-center text-mes-text-muted text-xs">A区</div>
        </div>
        
        <div className="absolute top-0 right-0 w-[45%] h-[45%] border border-mes-info/30 rounded-lg bg-mes-info/5">
          <div className="absolute top-2 left-2 text-xs text-mes-info font-medium">生产二车间</div>
          <div className="absolute inset-0 flex items-center justify-center text-mes-text-muted text-xs">B区</div>
        </div>
        
        <div className="absolute bottom-0 left-0 w-[45%] h-[45%] border border-mes-success/30 rounded-lg bg-mes-success/5">
          <div className="absolute top-2 left-2 text-xs text-mes-success font-medium">装配车间</div>
          <div className="absolute inset-0 flex items-center justify-center text-mes-text-muted text-xs">C区</div>
        </div>
        
        <div className="absolute bottom-0 right-0 w-[45%] h-[45%] border border-mes-warning/30 rounded-lg bg-mes-warning/5">
          <div className="absolute top-2 left-2 text-xs text-mes-warning font-medium">原料仓库</div>
          <div className="absolute inset-0 flex items-center justify-center text-mes-text-muted text-xs">D区</div>
        </div>
        
        {agvs.map((agv) => (
          <div
            key={agv.id}
            onClick={() => setSelectedAGV(agv.id)}
            className={cn(
              'absolute w-6 h-6 rounded-full cursor-pointer transition-all duration-500 transform -translate-x-1/2 -translate-y-1/2 z-10',
              selectedAGV === agv.id && 'scale-150 z-20',
              agv.status === 'working' && 'bg-mes-primary animate-pulse',
              agv.status === 'idle' && 'bg-mes-success',
              agv.status === 'charging' && 'bg-mes-warning',
              agv.status === 'fault' && 'bg-mes-danger'
            )}
            style={{
              left: `${agv.currentPosition.x}%`,
              top: `${agv.currentPosition.y}%`,
            }}
            title={agv.agvNo}
          >
            {selectedAGV === agv.id && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-32 bg-mes-bg-light border border-mes-border rounded p-2 text-xs shadow-lg">
                <div className="font-medium text-mes-text">{agv.name}</div>
                <div className="text-mes-text-muted">{agv.agvNo}</div>
                <div className="text-mes-text-muted mt-1">电池: {agv.battery}%</div>
                {agv.currentDeliveryNo && (
                  <div className="text-mes-primary mt-1">{agv.currentDeliveryNo}</div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">JIT配送管理</h1>
          <p className="text-mes-text-secondary text-sm mt-1">生产进度联动，准时制物料配送</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-primary/20 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6 text-mes-primary" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">{deliveries.length}</div>
            <div className="text-sm text-mes-text-secondary">今日配送单</div>
          </div>
        </div>
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-info/20 rounded-xl flex items-center justify-center">
            <Truck className="w-6 h-6 text-mes-info" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">
              {deliveries.filter((d) => d.status === 'delivering').length}
            </div>
            <div className="text-sm text-mes-text-secondary">配送中</div>
          </div>
        </div>
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-success/20 rounded-xl flex items-center justify-center">
            <Activity className="w-6 h-6 text-mes-success" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">{workingAgvs}/{agvs.length}</div>
            <div className="text-sm text-mes-text-secondary">AGV运行</div>
          </div>
        </div>
        <div className="mes-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-mes-warning/20 rounded-xl flex items-center justify-center">
            <Clock className="w-6 h-6 text-mes-warning" />
          </div>
          <div>
            <div className="text-2xl font-bold text-mes-text mono-text">
              {deliveries.filter((d) => d.status === 'pending').length}
            </div>
            <div className="text-sm text-mes-text-secondary">待配送</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 flex-1 overflow-hidden">
        <div className="mes-card p-6 overflow-hidden">
          <h3 className="text-lg font-semibold text-mes-text mb-4">车间地图</h3>
          {workshopMapSvg}
          <div className="mt-4 flex flex-wrap gap-3">
            {[
              { label: '运行中', color: 'bg-mes-primary' },
              { label: '空闲', color: 'bg-mes-success' },
              { label: '充电中', color: 'bg-mes-warning' },
              { label: '故障', color: 'bg-mes-danger' },
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-mes-text-secondary">
                <div className={cn('w-3 h-3 rounded-full', item.color)} />
                {item.label}
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-2 mes-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-mes-border flex items-center justify-between">
            <h3 className="font-semibold text-mes-text">配送单列表</h3>
            <div className="flex items-center gap-4">
              <div className="relative w-56">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mes-text-muted" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索配送单、物料..."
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
                  <option value="pending">待配送</option>
                  <option value="delivering">配送中</option>
                  <option value="arrived">已送达</option>
                  <option value="confirmed">已确认</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-auto scrollbar-thin">
            <table className="mes-table">
              <thead className="sticky top-0 z-10">
                <tr>
                  <th>配送单号</th>
                  <th>关联工单</th>
                  <th>物料名称</th>
                  <th>数量</th>
                  <th>起点</th>
                  <th>终点</th>
                  <th>AGV</th>
                  <th>状态</th>
                  <th>计划时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-mes-bg-lighter/30">
                    <td className="font-mono text-mes-primary text-sm">{d.deliveryNo}</td>
                    <td className="text-mes-text-secondary text-sm">{d.workOrderNo}</td>
                    <td>
                      <div className="text-mes-text">{d.materialName}</div>
                      <div className="text-xs text-mes-text-muted">{d.materialCode}</div>
                    </td>
                    <td className="mono-text">
                      {d.quantity} {d.unit}
                    </td>
                    <td className="text-mes-text-secondary text-sm">
                      <MapPin className="inline w-3 h-3 mr-1" />
                      {d.fromLocation}
                    </td>
                    <td className="text-mes-text-secondary text-sm">
                      <MapPin className="inline w-3 h-3 mr-1" />
                      {d.toLocation}
                    </td>
                    <td className="text-mes-text-secondary text-sm">{d.agvNo || '-'}</td>
                    <td>
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="text-mes-text-muted text-xs">{formatDateTime(d.plannedTime)}</td>
                    <td>
                      <button className="text-mes-primary text-sm hover:underline flex items-center gap-1">
                        详情 <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
