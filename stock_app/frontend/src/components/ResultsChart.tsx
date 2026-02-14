import React from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Scatter,
  Cell,
} from 'recharts';
import type { PricePoint } from '../types';

interface Props {
  data: PricePoint[];
}

export default function ResultsChart({ data }: Props) {
  const buyPoints = data.filter((d) => d.signal === 'BUY').map((d) => ({ ...d, signalPrice: d.close }));
  const sellPoints = data.filter((d) => d.signal === 'SELL').map((d) => ({ ...d, signalPrice: d.close }));

  const merged = data.map((d) => ({
    ...d,
    buySignal: d.signal === 'BUY' ? d.close : undefined,
    sellSignal: d.signal === 'SELL' ? d.close : undefined,
  }));

  const maxVolume = Math.max(...data.map((d) => d.volume));

  return (
    <div className="chart-container">
      <h3>Price Chart with Signals</h3>
      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart data={merged}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#999' }}
            tickFormatter={(v) => v.slice(5)}
            interval={Math.floor(data.length / 8)}
          />
          <YAxis
            yAxisId="price"
            domain={['auto', 'auto']}
            tick={{ fontSize: 11, fill: '#999' }}
            tickFormatter={(v: number) => `$${v.toFixed(0)}`}
          />
          <YAxis
            yAxisId="volume"
            orientation="right"
            domain={[0, maxVolume * 4]}
            tick={false}
            width={0}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #444', borderRadius: 8 }}
            labelStyle={{ color: '#ccc' }}
            formatter={(value: number, name: string) => {
              if (name === 'volume') return [value.toLocaleString(), 'Volume'];
              return [`$${value.toFixed(2)}`, name];
            }}
          />
          <Bar yAxisId="volume" dataKey="volume" fill="#2a2a4a" barSize={1} />
          <Line yAxisId="price" type="monotone" dataKey="close" stroke="#4fc3f7" dot={false} strokeWidth={1.5} />
          <Scatter yAxisId="price" dataKey="buySignal" fill="#4caf50" shape="circle" r={4} />
          <Scatter yAxisId="price" dataKey="sellSignal" fill="#f44336" shape="circle" r={4} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
