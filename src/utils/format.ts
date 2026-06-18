import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number, decimals: number = 2): string {
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPercent(num: number, decimals: number = 1): string {
  return `${num.toFixed(decimals)}%`;
}

export function formatCurrency(num: number): string {
  return `¥${num.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(date: string | Date, format: string = 'YYYY-MM-DD'): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

export function formatDateTime(date: string | Date): string {
  return formatDate(date, 'YYYY-MM-DD HH:mm:ss');
}

export function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return `${h}h ${m}m`;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function generateId(prefix: string = ''): string {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
}

export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    running: 'mes-success',
    idle: 'mes-text-muted',
    maintenance: 'mes-warning',
    fault: 'mes-danger',
    pending: 'mes-warning',
    ready: 'mes-info',
    completed: 'mes-success',
    closed: 'mes-text-muted',
    producing: 'mes-primary',
    planned: 'mes-info',
    pass: 'mes-success',
    fail: 'mes-danger',
    rework: 'mes-warning',
    delivering: 'mes-primary',
    arrived: 'mes-info',
    confirmed: 'mes-success',
    approved: 'mes-success',
    purchasing: 'mes-primary',
    received: 'mes-success',
  };
  return colorMap[status] || 'mes-text-secondary';
}
