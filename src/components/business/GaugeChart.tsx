import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { cn } from '@/utils/format';

interface GaugeChartProps {
  value: number;
  max?: number;
  title?: string;
  unit?: string;
  size?: number;
  colorStops?: { offset: number; color: string }[];
  className?: string;
}

export default function GaugeChart({
  value,
  max = 100,
  title,
  unit = '%',
  size = 200,
  colorStops,
  className,
}: GaugeChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  const defaultColorStops = [
    { offset: 0, color: '#10B981' },
    { offset: 0.6, color: '#F97316' },
    { offset: 1, color: '#EF4444' },
  ];

  useEffect(() => {
    if (!chartRef.current) return;

    chartInstance.current = echarts.init(chartRef.current);

    return () => {
      chartInstance.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!chartInstance.current) return;

    const option: echarts.EChartsOption = {
      series: [
        {
          type: 'gauge',
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max,
          splitNumber: 10,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: colorStops || defaultColorStops,
            },
          },
          progress: {
            show: true,
            width: 12,
            roundCap: true,
          },
          pointer: {
            show: false,
          },
          axisLine: {
            lineStyle: {
              width: 12,
              color: [[1, 'rgba(51, 65, 85, 0.5)']],
            },
            roundCap: true,
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisLabel: {
            show: false,
          },
          title: {
            show: false,
          },
          detail: {
            valueAnimation: true,
            fontSize: 32,
            fontWeight: 'bold',
            color: '#F1F5F9',
            formatter: `{value}${unit}`,
            offsetCenter: [0, '5%'],
            fontFamily: 'JetBrains Mono, monospace',
          },
          data: [
            {
              value,
            },
          ],
        },
      ],
    };

    chartInstance.current.setOption(option);
  }, [value, max, unit, colorStops]);

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div ref={chartRef} style={{ width: size, height: size }} />
      {title && (
        <div className="text-mes-text-secondary text-sm mt-2">{title}</div>
      )}
    </div>
  );
}
