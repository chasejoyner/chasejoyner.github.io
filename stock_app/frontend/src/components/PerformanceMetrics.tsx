import React from 'react';
import type { Metrics } from '../types';

interface Props {
  metrics: Metrics;
}

const METRIC_CONFIG: { key: keyof Metrics; label: string; tooltip: string; format: (v: number | string) => string; color?: (v: number | string) => string }[] = [
  {
    key: 'total_return',
    label: 'Total Return',
    tooltip: 'The overall percentage gain or loss of the strategy. Calculated as (final portfolio value - initial capital) / initial capital.',
    format: (v) => `${Number(v) >= 0 ? '+' : ''}${v}%`,
    color: (v) => (Number(v) >= 0 ? '#4caf50' : '#f44336'),
  },
  {
    key: 'annualized_return',
    label: 'Annualized Return',
    tooltip: 'The total return normalized to a yearly rate, allowing comparison across different time periods. Calculated as (final / initial) ^ (1 / years) - 1.',
    format: (v) => `${Number(v) >= 0 ? '+' : ''}${v}%`,
    color: (v) => (Number(v) >= 0 ? '#4caf50' : '#f44336'),
  },
  {
    key: 'max_drawdown',
    label: 'Max Drawdown',
    tooltip: 'The largest peak-to-trough decline in portfolio value during the backtest period. Measures the worst-case loss from a high point.',
    format: (v) => `-${v}%`,
    color: () => '#f44336',
  },
  {
    key: 'sharpe_ratio',
    label: 'Sharpe Ratio',
    tooltip: 'Risk-adjusted return measuring excess return per unit of volatility. Calculated as mean daily return / standard deviation of daily returns, annualized by multiplying by sqrt(252). Above 1 is good, above 2 is very good.',
    format: (v) => String(v),
    color: (v) => (Number(v) >= 1 ? '#4caf50' : Number(v) >= 0 ? '#ff9800' : '#f44336'),
  },
  {
    key: 'win_rate',
    label: 'Win Rate',
    tooltip: 'The percentage of completed trades (buy-sell pairs) that were profitable. Calculated as winning trades / total completed trades.',
    format: (v) => `${v}%`,
    color: (v) => (Number(v) >= 50 ? '#4caf50' : '#ff9800'),
  },
  {
    key: 'total_trades',
    label: 'Total Trades',
    tooltip: 'The total number of completed round-trip trades (buy followed by sell) executed by the strategy.',
    format: (v) => String(v),
  },
  {
    key: 'profit_factor',
    label: 'Profit Factor',
    tooltip: 'The ratio of gross profits to gross losses across all trades. A value above 1 means the strategy is profitable overall. Above 1.5 is considered strong.',
    format: (v) => (v === 'Inf' ? '\u221e' : String(v)),
    color: (v) => (v === 'Inf' || Number(v) >= 1.5 ? '#4caf50' : Number(v) >= 1 ? '#ff9800' : '#f44336'),
  },
];

export default function PerformanceMetrics({ metrics }: Props) {
  return (
    <div className="metrics-grid">
      {METRIC_CONFIG.map(({ key, label, tooltip, format, color }) => (
        <div className="metric-card" key={key}>
          <span className="metric-label">{label}</span>
          <span
            className="metric-value"
            style={{ color: color ? color(metrics[key]) : '#e0e0e0' }}
          >
            {format(metrics[key])}
          </span>
          <span className="metric-tooltip">{tooltip}</span>
        </div>
      ))}
    </div>
  );
}
