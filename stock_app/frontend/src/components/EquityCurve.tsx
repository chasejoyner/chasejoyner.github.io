import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { PortfolioValue } from '../types';

interface Props {
  portfolioValues: PortfolioValue[];
  buyHoldValues: PortfolioValue[];
}

export default function EquityCurve({ portfolioValues, buyHoldValues }: Props) {
  const merged = portfolioValues.map((pv, i) => ({
    date: pv.date,
    strategy: pv.value,
    buyHold: buyHoldValues[i]?.value ?? 0,
  }));

  return (
    <div className="chart-container">
      <h3>Equity Curve</h3>
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={merged}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#999' }}
            tickFormatter={(v) => v.slice(5)}
            interval={Math.floor(merged.length / 8)}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#999' }}
            tickFormatter={(v: number) => `$${(v / 1000).toFixed(1)}k`}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #444', borderRadius: 8 }}
            labelStyle={{ color: '#ccc' }}
            formatter={(value: number, name: string) => [
              `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
              name === 'strategy' ? 'Strategy' : 'Buy & Hold',
            ]}
          />
          <Legend
            formatter={(value) => (value === 'strategy' ? 'Strategy' : 'Buy & Hold')}
            wrapperStyle={{ color: '#ccc' }}
          />
          <Line type="monotone" dataKey="strategy" stroke="#4fc3f7" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="buyHold" stroke="#ff9800" dot={false} strokeWidth={2} strokeDasharray="5 5" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
