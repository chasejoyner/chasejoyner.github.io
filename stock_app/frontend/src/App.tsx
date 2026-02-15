import React, { useState } from 'react';
import axios from 'axios';
import StrategyForm from './components/StrategyForm';
import ResultsChart from './components/ResultsChart';
import EquityCurve from './components/EquityCurve';
import PerformanceMetrics from './components/PerformanceMetrics';
import type { BacktestRequest, BacktestResult } from './types';

export default function App() {
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (request: BacktestRequest) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post<BacktestResult>('http://localhost:5001/api/backtest', request);
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Stock Backtester</h1>
        <p>Test trading strategies against historical market data</p>
      </header>

      <div className="layout">
        <aside>
          <StrategyForm onSubmit={handleSubmit} loading={loading} />
        </aside>

        <main>
          {error && <div className="error-banner">{error}</div>}

          {result && (
            <>
              <PerformanceMetrics metrics={result.metrics} />
              <ResultsChart data={result.price_data} />
              <EquityCurve
                portfolioValues={result.portfolio_values}
                buyHoldValues={result.buy_hold_values}
              />
              <div className="trades-table">
                <h3>Trade Log</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Action</th>
                      <th>Price</th>
                      <th>Shares</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.trades.map((t, i) => (
                      <tr key={i} className={t.type === 'BUY' ? 'buy-row' : 'sell-row'}>
                        <td>{t.date}</td>
                        <td>{t.type}</td>
                        <td>${t.price.toFixed(2)}</td>
                        <td>{t.shares}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {!result && !loading && (
            <div className="placeholder">
              <p>Configure a strategy and click "Run Backtest" to see results.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
