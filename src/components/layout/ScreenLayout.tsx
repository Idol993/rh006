import { useEffect, useState } from 'react';
import { Clock, Calendar, Thermometer, Activity } from 'lucide-react';

interface ScreenHeaderProps {
  title?: string;
}

export default function ScreenHeader({ title = '智能制造执行系统 - 车间总览大屏' }: ScreenHeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'long',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <header className="relative h-20 flex items-center justify-between px-8 border-b border-mes-primary/30">
      <div className="absolute inset-0 bg-gradient-to-b from-mes-primary/10 to-transparent pointer-events-none" />

      <div className="flex items-center gap-6 z-10">
        <div className="w-12 h-12 bg-gradient-to-br from-mes-primary to-mes-info rounded-lg flex items-center justify-center shadow-mes-glow">
          <Activity className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">{title}</h1>
          <p className="text-mes-text-secondary text-sm mt-1">Smart Manufacturing Execution System</p>
        </div>
      </div>

      <div className="text-center z-10">
        <div className="text-3xl font-bold text-mes-primary mono-text data-glow">
          {formatTime(currentTime)}
        </div>
        <div className="text-mes-text-secondary text-sm mt-1 flex items-center justify-center gap-2">
          <Calendar className="w-4 h-4" />
          {formatDate(currentTime)}
        </div>
      </div>

      <div className="flex items-center gap-6 z-10">
        <div className="text-right">
          <div className="flex items-center gap-2 text-mes-success">
            <div className="w-2 h-2 rounded-full bg-mes-success animate-pulse" />
            <span className="text-sm">系统运行正常</span>
          </div>
          <div className="text-mes-text-muted text-xs mt-1">数据实时更新中</div>
        </div>
        <div className="h-10 w-px bg-mes-border" />
        <div className="text-right">
          <div className="text-mes-text text-sm font-medium">生产一车间</div>
          <div className="text-mes-text-muted text-xs">当日班次：白班</div>
        </div>
      </div>
    </header>
  );
}
