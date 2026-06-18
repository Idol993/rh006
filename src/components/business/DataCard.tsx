import { ReactNode } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/utils/format';

interface DataCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon?: ReactNode;
  trend?: {
    value: number;
    isUp: boolean;
    label?: string;
  };
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  className?: string;
  onClick?: () => void;
}

const colorClasses = {
  primary: 'from-mes-primary/20 to-mes-primary/5 text-mes-primary border-mes-primary/30',
  success: 'from-mes-success/20 to-mes-success/5 text-mes-success border-mes-success/30',
  warning: 'from-mes-warning/20 to-mes-warning/5 text-mes-warning border-mes-warning/30',
  danger: 'from-mes-danger/20 to-mes-danger/5 text-mes-danger border-mes-danger/30',
  info: 'from-mes-info/20 to-mes-info/5 text-mes-info border-mes-info/30',
  purple: 'from-mes-purple/20 to-mes-purple/5 text-mes-purple border-mes-purple/30',
};

export default function DataCard({
  title,
  value,
  unit,
  icon,
  trend,
  color = 'primary',
  className,
  onClick,
}: DataCardProps) {
  return (
    <div
      className={cn(
        'mes-card mes-card-hover p-5 cursor-pointer',
        'bg-gradient-to-br',
        colorClasses[color].split(' ').slice(0, 2).join(' '),
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-mes-text-secondary text-sm mb-2">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-mes-text mono-text">{value}</span>
            {unit && <span className="text-mes-text-muted text-sm">{unit}</span>}
          </div>
        </div>
        {icon && (
          <div
            className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br border',
              colorClasses[color]
            )}
          >
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          {trend.isUp ? (
            <TrendingUp className="w-4 h-4 text-mes-success" />
          ) : trend.isUp === false ? (
            <TrendingDown className="w-4 h-4 text-mes-danger" />
          ) : (
            <Minus className="w-4 h-4 text-mes-text-muted" />
          )}
          <span
            className={cn(
              'font-medium',
              trend.isUp ? 'text-mes-success' : trend.isUp === false ? 'text-mes-danger' : 'text-mes-text-muted'
            )}
          >
            {trend.isUp ? '+' : ''}
            {trend.value}%
          </span>
          {trend.label && <span className="text-mes-text-muted">{trend.label}</span>}
        </div>
      )}
    </div>
  );
}
