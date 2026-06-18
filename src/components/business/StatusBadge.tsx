import { cn } from '@/utils/format';
import type { EquipmentStatus, WorkOrderStatus } from '@/types/production';
import type { OrderStatus } from '@/types/order';

interface StatusBadgeProps {
  status: string;
  type?: 'equipment' | 'workOrder' | 'order' | 'quality' | 'default';
  size?: 'sm' | 'md';
  className?: string;
}

const statusConfig: Record<string, { label: string; className: string; dotClass: string }> = {
  running: { label: '运行中', className: 'bg-mes-success/15 text-mes-success border-mes-success/30', dotClass: 'bg-mes-success' },
  idle: { label: '待机', className: 'bg-mes-text-muted/15 text-mes-text-secondary border-mes-text-muted/30', dotClass: 'bg-mes-text-muted' },
  maintenance: { label: '维护中', className: 'bg-mes-warning/15 text-mes-warning border-mes-warning/30', dotClass: 'bg-mes-warning' },
  fault: { label: '故障', className: 'bg-mes-danger/15 text-mes-danger border-mes-danger/30', dotClass: 'bg-mes-danger' },
  pending: { label: '待处理', className: 'bg-mes-warning/15 text-mes-warning border-mes-warning/30', dotClass: 'bg-mes-warning' },
  ready: { label: '已就绪', className: 'bg-mes-info/15 text-mes-info border-mes-info/30', dotClass: 'bg-mes-info' },
  paused: { label: '已暂停', className: 'bg-mes-warning/15 text-mes-warning border-mes-warning/30', dotClass: 'bg-mes-warning' },
  completed: { label: '已完成', className: 'bg-mes-success/15 text-mes-success border-mes-success/30', dotClass: 'bg-mes-success' },
  closed: { label: '已关闭', className: 'bg-mes-text-muted/15 text-mes-text-secondary border-mes-text-muted/30', dotClass: 'bg-mes-text-muted' },
  producing: { label: '生产中', className: 'bg-mes-primary/15 text-mes-primary border-mes-primary/30', dotClass: 'bg-mes-primary' },
  planned: { label: '已排产', className: 'bg-mes-info/15 text-mes-info border-mes-info/30', dotClass: 'bg-mes-info' },
  pass: { label: '合格', className: 'bg-mes-success/15 text-mes-success border-mes-success/30', dotClass: 'bg-mes-success' },
  fail: { label: '不合格', className: 'bg-mes-danger/15 text-mes-danger border-mes-danger/30', dotClass: 'bg-mes-danger' },
  rework: { label: '返工', className: 'bg-mes-warning/15 text-mes-warning border-mes-warning/30', dotClass: 'bg-mes-warning' },
  delivering: { label: '配送中', className: 'bg-mes-primary/15 text-mes-primary border-mes-primary/30', dotClass: 'bg-mes-primary' },
  arrived: { label: '已送达', className: 'bg-mes-info/15 text-mes-info border-mes-info/30', dotClass: 'bg-mes-info' },
  confirmed: { label: '已确认', className: 'bg-mes-success/15 text-mes-success border-mes-success/30', dotClass: 'bg-mes-success' },
  approved: { label: '已批准', className: 'bg-mes-success/15 text-mes-success border-mes-success/30', dotClass: 'bg-mes-success' },
  purchasing: { label: '采购中', className: 'bg-mes-primary/15 text-mes-primary border-mes-primary/30', dotClass: 'bg-mes-primary' },
  received: { label: '已到货', className: 'bg-mes-success/15 text-mes-success border-mes-success/30', dotClass: 'bg-mes-success' },
  processing: { label: '处理中', className: 'bg-mes-primary/15 text-mes-primary border-mes-primary/30', dotClass: 'bg-mes-primary' },
  verified: { label: '已验证', className: 'bg-mes-success/15 text-mes-success border-mes-success/30', dotClass: 'bg-mes-success' },
  working: { label: '作业中', className: 'bg-mes-primary/15 text-mes-primary border-mes-primary/30', dotClass: 'bg-mes-primary animate-pulse' },
  charging: { label: '充电中', className: 'bg-mes-warning/15 text-mes-warning border-mes-warning/30', dotClass: 'bg-mes-warning animate-pulse' },
};

export default function StatusBadge({ status, type = 'default', size = 'md', className }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    className: 'bg-mes-bg-lighter text-mes-text-secondary border-mes-border',
    dotClass: 'bg-mes-text-muted',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-medium',
        size === 'sm' ? 'text-xs' : 'text-xs',
        config.className,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dotClass)} />
      {config.label}
    </span>
  );
}
