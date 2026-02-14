import React from 'react';
import type { Metrics } from '../types';

interface Props {
  metrics: Metrics;
}

const METRIC_CONFIG: { key: keyof Metrics; label: string; format: (v: number | string) => string; color?: (v: number | string) => string }[] = [
  {
    key: 'total_return',
    label: 'Total Return',
    format: (v) => `${Number(v) >= 0 ? '+' : ''}${v}%`,
    color: (v) => (Number(v) >= 0 ? '#4caf50' : '#f44336'),
  },
  {
    key: 'annualized_return',
    label: 'Annualized Return',
    format: (v) => `${Number(v) >= 0 ? '+' : ''}${v}%`,
    color: (v) => (Number(v) >= 0 ? '#4caf50' : '#f44336'),
  },
  {
    key: 'max_drawdown',
    label: 'Max Drawdown',
    format: (v) => `-${v}%`,
    color: () => '#f44336',
  },
  {
    key: 'sharpe_ratio',
    label: 'Sharpe Ratio',
    format: (v) => String(v),
    color: (v) => (Number(v) >= 1 ? '#4caf50' : Number(v) >= 0 ? '#ff9800' : '#f44336'),
  },
  {
    key: 'win_rate',
    label: 'Win Rate',
    format: (v) => `${v}%`,
    color: (v) => (Number(v) >= 50 ? '#4caf50' : '#ff9800'),
  },
  {
    key: 'total_trades',
    label: 'Total Trades',
    format: (v) => String(v),
  },
  {
    key: 'profit_factor',
    label: 'Profit Factor',
    format: (v) => (v === 'Inf' ? '\u221e' : String(v)),
    color: (v) => (v === 'Inf' || Number(v) >= 1.5 ? '#4caf50' : Number(v) >= 1 ? '#ff9800' : '#f44336'),
  },
];

export default function PerformanceMetrics({ metrics }: Props) {
  return (
    <div className="metrics-grid">
      {METRIC_CONFIG.map(({ key, label, format, color }) => (
        <div className="metric-card" key={key}>
          <span className="metric-label">{label}</span>
          <span
            className="metric-value"
            style={{ color: color ? color(metrics[key]) : '#e0e0e0' }}
          >
            {format(metrics[key])}
          </span>
        </div>
      ))}
    </div>
  );
}
