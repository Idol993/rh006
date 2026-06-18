import { useState } from 'react';
import { Calendar, Settings2, RefreshCw, ChevronLeft, ChevronRight, Clock, Factory, Package } from 'lucide-react';
import StatusBadge from '@/components/business/StatusBadge';
import { useProductionStore } from '@/store/productionStore';
import { useOrderStore } from '@/store/orderStore';
import { workOrderStatusLabels } from '@/types/production';
import { cn, formatDateTime } from '@/utils/format';

export default function PlanSchedule() {
  const { workOrders, equipments } = useProductionStore();
  const { orders } = useOrderStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');

  const hours = Array.from({ length: 14 }, (_, i) => i + 6);

  const getWorkOrderColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-mes-text-muted',
      ready: 'bg-mes-info',
      running: 'bg-mes-primary',
      paused: 'bg-mes-warning',
      completed: 'bg-mes-success',
      closed: 'bg-mes-text-muted',
    };
    return colors[status] || 'bg-mes-primary';
  };

  const getWorkOrderPosition = (wo: typeof workOrders[0]) => {
    const startHour = parseInt(wo.plannedStartTime?.split(' ')[1]?.split(':')[0] || '8', 10);
    const endHour = parseInt(wo.plannedEndTime?.split(' ')[1]?.split(':')[0] || '18', 10);
    const left = ((startHour - 6) / 14) * 100;
    const width = ((endHour - startHour) / 14) * 100;
    return { left: `${left}%`, width: `${Math.max(width, 5)}%` };
  };

  const equipmentsByWorkshop = equipments.reduce((acc, eq) => {
    if (!acc[eq.workshop]) acc[eq.workshop] = [];
    acc[eq.workshop].push(eq);
    return acc;
  }, {} as Record<string, typeof equipments>);

  const getWorkOrdersByEquipment = (equipmentId: string) => {
    return workOrders.filter((wo) => wo.equipmentId === equipmentId);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-mes-text">生产计划排程</h1>
          <p className="text-mes-text-secondary text-sm mt-1">根据设备负荷和交期自动优化排程</p>
        </div>
        <div className="flex gap-2">
          <button className="mes-btn-outline text-sm flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            重新排程
          </button>
          <button className="mes-btn-primary text-sm flex items-center gap-2">
            <Settings2 className="w-4 h-4" />
            排程设置
          </button>
        </div>
      </div>

      <div className="mes-card mb-6 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="mes-btn-outline text-sm py-1 px-3">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex gap-2">
              {(['day', 'week'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    'px-4 py-1.5 text-sm rounded-md transition-colors',
                    viewMode === mode
                      ? 'bg-mes-primary text-white'
                      : 'text-mes-text-secondary hover:text-mes-text'
                  )}
                >
                  {mode === 'day' ? '日视图' : '周视图'}
                </button>
              ))}
            </div>
            <button className="mes-btn-outline text-sm py-1 px-3">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2 text-mes-text">
            <Calendar className="w-5 h-5 text-mes-primary" />
            <span className="font-medium">
              {currentDate.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
        </div>
      </div>

      <div className="mes-card flex-1 overflow-auto scrollbar-thin">
        <div className="min-w-[900px]">
          <div className="sticky top-0 z-20 bg-mes-bg-light border-b border-mes-border">
            <div className="flex">
              <div className="w-48 flex-shrink-0 p-3 border-r border-mes-border font-medium text-mes-text-secondary">
                设备 / 时间
              </div>
              <div className="flex-1 flex">
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="flex-1 p-3 text-center text-sm text-mes-text-secondary border-r border-mes-border/50"
                  >
                    {hour}:00
                  </div>
                ))}
              </div>
            </div>
          </div>

          {Object.entries(equipmentsByWorkshop).map(([workshop, eqList]) => (
            <div key={workshop}>
              <div className="bg-mes-bg/50 px-3 py-2 border-b border-mes-border font-medium text-mes-primary text-sm">
                {workshop}
              </div>
              {eqList.map((equipment) => {
                const woList = getWorkOrdersByEquipment(equipment.id);
                return (
                  <div
                    key={equipment.id}
                    className="flex border-b border-mes-border/50 hover:bg-mes-bg-lighter/20"
                  >
                    <div className="w-48 flex-shrink-0 p-3 border-r border-mes-border/50">
                      <div className="text-sm font-medium text-mes-text">{equipment.equipmentName}</div>
                      <div className="text-xs text-mes-text-muted mt-1">
                        {equipment.equipmentNo} · {equipment.type}
                      </div>
                    </div>
                    <div className="flex-1 relative h-16">
                      {woList.map((wo) => {
                        const position = getWorkOrderPosition(wo);
                        return (
                          <div
                            key={wo.id}
                            className={cn(
                              'absolute top-2 bottom-2 rounded px-2 py-1 text-xs text-white cursor-pointer hover:opacity-90 transition-opacity overflow-hidden',
                              getWorkOrderColor(wo.status)
                            )}
                            style={{ left: position.left, width: position.width }}
                            title={`${wo.workOrderNo} - ${wo.productName}`}
                          >
                            <div className="font-medium truncate">{wo.workOrderNo}</div>
                            <div className="text-xs opacity-80 truncate">{wo.productName}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        {[
          { label: '待排产订单', value: orders.filter((o) => o.status === 'pending').length, icon: Package, color: 'warning' },
          { label: '已排产工单', value: workOrders.length, icon: Calendar, color: 'primary' },
          { label: '设备负荷率', value: '72.5%', icon: Factory, color: 'success' },
        ].map((stat, index) => (
          <div key={index} className="mes-card p-4 flex items-center gap-4">
            <div className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center',
              stat.color === 'primary' && 'bg-mes-primary/20 text-mes-primary',
              stat.color === 'success' && 'bg-mes-success/20 text-mes-success',
              stat.color === 'warning' && 'bg-mes-warning/20 text-mes-warning',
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
    </div>
  );
}
