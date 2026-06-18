import { useState, useEffect } from 'react';
import { MapPin, Battery, Zap, Clock, Activity, AlertTriangle } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { mockAGVs } from '@/services/mock/logistics';
import { agvStatusLabels } from '@/types/logistics';
import { cn } from '@/utils/format';

export default function AGVSchedule() {
  const [agvs, setAgvs] = useState(mockAGVs);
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
              const speed = 0.8;
              const ratio = speed / dist;
              return {
                ...agv,
                currentPosition: {
                  x: agv.currentPosition.x + dx * ratio,
                  y: agv.currentPosition.y + dy * ratio,
                },
                battery: Math.max(10, agv.battery - 0.1),
              };
            }
          }
          if (agv.status === 'charging') {
            return {
              ...agv,
              battery: Math.min(100, agv.battery + 0.5),
            };
          }
          return agv;
        })
      );
    }, 500);

    return () => clearInterval(timer);
  }, []);

  const stats = [
    { label: '总数量', value: agvs.length, icon: Activity, color: 'primary' },
    { label: '作业中', value: agvs.filter((a) => a.status === 'working').length, icon: Zap, color: 'success' },
    { label: '充电中', value: agvs.filter((a) => a.status === 'charging').length, icon: Battery, color: 'warning' },
    { label: '故障', value: agvs.filter((a) => a.status === 'fault').length, icon: AlertTriangle, color: 'danger' },
  ];

  const getBatteryColor = (battery: number) => {
    if (battery > 60) return 'text-mes-success';
    if (battery > 30) return 'text-mes-warning';
    return 'text-mes-danger';
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">AGV调度监控</h1>
          <p className="text-mes-text-secondary text-sm mt-1">AGV小车状态监控和任务调度</p>
        </div>
        <button className="mes-btn-primary">调度任务</button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="mes-card p-4 flex items-center gap-4">
            <div className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center',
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

      <div className="grid grid-cols-3 gap-6 flex-1 overflow-hidden">
        <div className="col-span-2 mes-card p-6 flex flex-col overflow-hidden">
          <h3 className="text-lg font-semibold text-mes-text mb-4">AGV运行地图</h3>
          <div className="flex-1 relative bg-mes-bg rounded-lg overflow-hidden">
            <div className="absolute inset-0 grid-bg opacity-30" />
            
            <div className="absolute top-8 left-8 w-[40%] h-[40%] border border-mes-primary/30 rounded-lg bg-mes-primary/5">
              <div className="absolute top-2 left-2 text-xs text-mes-primary font-medium">生产一车间</div>
            </div>
            <div className="absolute top-8 right-8 w-[40%] h-[40%] border border-mes-info/30 rounded-lg bg-mes-info/5">
              <div className="absolute top-2 left-2 text-xs text-mes-info font-medium">生产二车间</div>
            </div>
            <div className="absolute bottom-8 left-8 w-[40%] h-[40%] border border-mes-success/30 rounded-lg bg-mes-success/5">
              <div className="absolute top-2 left-2 text-xs text-mes-success font-medium">装配车间</div>
            </div>
            <div className="absolute bottom-8 right-8 w-[40%] h-[40%] border border-mes-warning/30 rounded-lg bg-mes-warning/5">
              <div className="absolute top-2 left-2 text-xs text-mes-warning font-medium">原料仓库</div>
            </div>

            {agvs.map((agv) => (
              <div
                key={agv.id}
                onClick={() => setSelectedAGV(agv.id)}
                className={cn(
                  'absolute w-8 h-8 rounded-full cursor-pointer transition-all duration-500 transform -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center',
                  selectedAGV === agv.id && 'scale-125 z-20',
                  agv.status === 'working' && 'bg-mes-primary animate-pulse shadow-mes-glow',
                  agv.status === 'idle' && 'bg-mes-success',
                  agv.status === 'charging' && 'bg-mes-warning animate-pulse',
                  agv.status === 'fault' && 'bg-mes-danger'
                )}
                style={{
                  left: `${agv.currentPosition.x}%`,
                  top: `${agv.currentPosition.y}%`,
                }}
              >
                <span className="text-white text-xs font-bold">{agv.agvNo.slice(-2)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-4">
            {[
              { label: '作业中', color: 'bg-mes-primary' },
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

        <div className="mes-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-mes-border">
            <h3 className="font-semibold text-mes-text">AGV列表</h3>
          </div>
          <div className="flex-1 overflow-auto scrollbar-thin">
            {agvs.map((agv) => (
              <div
                key={agv.id}
                onClick={() => setSelectedAGV(agv.id)}
                className={cn(
                  'p-4 border-b border-mes-border/50 cursor-pointer transition-colors',
                  selectedAGV === agv.id ? 'bg-mes-primary/10' : 'hover:bg-mes-bg-lighter/30'
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-mes-text font-medium">{agv.name}</div>
                    <div className="text-xs text-mes-text-muted">{agv.agvNo}</div>
                  </div>
                  <StatusBadge status={agv.status} />
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-mes-text-muted text-xs mb-1">电量</div>
                    <div className={cn('flex items-center gap-2 font-medium', getBatteryColor(agv.battery))}>
                      <Battery className="w-4 h-4" />
                      {agv.battery.toFixed(0)}%
                    </div>
                    <div className="h-1.5 bg-mes-bg-lighter rounded-full mt-1">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          agv.battery > 60 ? 'bg-mes-success' : agv.battery > 30 ? 'bg-mes-warning' : 'bg-mes-danger'
                        )}
                        style={{ width: `${agv.battery}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="text-mes-text-muted text-xs mb-1">位置</div>
                    <div className="text-mes-text font-mono text-xs">
                      ({agv.currentPosition.x.toFixed(0)}, {agv.currentPosition.y.toFixed(0)})
                    </div>
                  </div>
                </div>

                {agv.currentDeliveryNo && (
                  <div className="mt-3 p-2 bg-mes-bg/50 rounded text-xs">
                    <div className="text-mes-text-muted">当前任务</div>
                    <div className="text-mes-primary font-mono">{agv.currentDeliveryNo}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
