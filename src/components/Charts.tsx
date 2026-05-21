'use client';

import { useEffect, useRef } from 'react';
import {
  Chart,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, Title, Tooltip, Legend, ArcElement,
  type ChartData, type ChartOptions,
} from 'chart.js';

Chart.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement);

// ─── Bar Chart ─────────────────────────────────────────────────────────────
interface BarProps {
  labels: string[];
  datasets: ChartData<'bar'>['datasets'];
  height?: number;
}
export function BarChart({ labels, datasets, height = 220 }: BarProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const chart = useRef<Chart | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    chart.current?.destroy();
    chart.current = new Chart(ref.current, {
      type: 'bar',
      data: { labels, datasets },
      options: barOptions,
    });
    return () => chart.current?.destroy();
  }, [labels, datasets]);

  return <canvas ref={ref} height={height} />;
}

// ─── Line Chart ────────────────────────────────────────────────────────────
interface LineProps {
  labels: string[];
  datasets: ChartData<'line'>['datasets'];
  height?: number;
}
export function LineChart({ labels, datasets, height = 220 }: LineProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const chart = useRef<Chart | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    chart.current?.destroy();
    chart.current = new Chart(ref.current, {
      type: 'line',
      data: { labels, datasets },
      options: lineOptions,
    });
    return () => chart.current?.destroy();
  }, [labels, datasets]);

  return <canvas ref={ref} height={height} />;
}

// ─── Doughnut Chart ────────────────────────────────────────────────────────
interface DoughnutProps {
  labels: string[];
  values: number[];
  height?: number;
}
export function DoughnutChart({ labels, values, height = 200 }: DoughnutProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const chart = useRef<Chart | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    chart.current?.destroy();
    chart.current = new Chart(ref.current, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: ['#8FD9C4', '#1F6F68', '#F2B94B', '#B8DDD4', '#4A7A73', '#EAF4F0', '#D1F5EC'],
          borderWidth: 2,
          borderColor: '#fff',
        }],
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } } },
        cutout: '65%',
      },
    });
    return () => chart.current?.destroy();
  }, [labels, values]);

  return <canvas ref={ref} height={height} />;
}

// ─── Shared options ────────────────────────────────────────────────────────
const barOptions: ChartOptions<'bar'> = {
  responsive: true,
  plugins: { legend: { display: false }, tooltip: { mode: 'index' } },
  scales: {
    x: { grid: { display: false }, ticks: { font: { size: 12 } } },
    y: { grid: { color: '#EAF4F0' }, ticks: { font: { size: 12 } } },
  },
};

const lineOptions: ChartOptions<'line'> = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false }, ticks: { font: { size: 12 } } },
    y: { grid: { color: '#EAF4F0' }, ticks: { font: { size: 12 } } },
  },
  elements: { line: { tension: 0.35 } },
};
