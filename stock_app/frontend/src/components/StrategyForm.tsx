import React, { useState } from 'react';
import type { BacktestRequest, StrategyType } from '../types';

interface Props {
  onSubmit: (request: BacktestRequest) => void;
  loading: boolean;
}

const STRATEGIES: { value: StrategyType; label: string }[] = [
  { value: 'moving_average_crossover', label: 'Moving Average Crossover' },
  { value: 'rsi', label: 'RSI' },
  { value: 'macd', label: 'MACD' },
  { value: 'bollinger_bands', label: 'Bollinger Bands' },
  { value: 'price_movement', label: 'Price Movement' },
];

export default function StrategyForm({ onSubmit, loading }: Props) {
  const [ticker, setTicker] = useState('AAPL');
  const [startDate, setStartDate] = useState('2022-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [initialCapital, setInitialCapital] = useState(10000);
  const [strategy, setStrategy] = useState<StrategyType>('moving_average_crossover');

  // Strategy params
  const [shortWindow, setShortWindow] = useState(20);
  const [longWindow, setLongWindow] = useState(50);
  const [maType, setMaType] = useState('SMA');
  const [rsiPeriod, setRsiPeriod] = useState(14);
  const [oversold, setOversold] = useState(30);
  const [overbought, setOverbought] = useState(70);
  const [fastPeriod, setFastPeriod] = useState(12);
  const [slowPeriod, setSlowPeriod] = useState(26);
  const [signalPeriod, setSignalPeriod] = useState(9);
  const [bbPeriod, setBbPeriod] = useState(20);
  const [bbStdDev, setBbStdDev] = useState(2);
  const [buyThreshold, setBuyThreshold] = useState(-5);
  const [sellThreshold, setSellThreshold] = useState(10);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const request: BacktestRequest = {
      ticker: ticker.toUpperCase(),
      start_date: startDate,
      end_date: endDate,
      initial_capital: initialCapital,
      strategy,
    };

    switch (strategy) {
      case 'moving_average_crossover':
        request.short_window = shortWindow;
        request.long_window = longWindow;
        request.ma_type = maType;
        break;
      case 'rsi':
        request.rsi_period = rsiPeriod;
        request.oversold_threshold = oversold;
        request.overbought_threshold = overbought;
        break;
      case 'macd':
        request.fast_period = fastPeriod;
        request.slow_period = slowPeriod;
        request.signal_period = signalPeriod;
        break;
      case 'bollinger_bands':
        request.bb_period = bbPeriod;
        request.bb_std_dev = bbStdDev;
        break;
      case 'price_movement':
        request.buy_threshold = buyThreshold;
        request.sell_threshold = sellThreshold;
        break;
    }

    onSubmit(request);
  };

  return (
    <form className="strategy-form" onSubmit={handleSubmit}>
      <h2>Strategy Configuration</h2>

      <div className="form-group">
        <label>Ticker</label>
        <input type="text" value={ticker} onChange={(e) => setTicker(e.target.value)} />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Start Date</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div className="form-group">
          <label>End Date</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      <div className="form-group">
        <label>Initial Capital ($)</label>
        <input type="number" value={initialCapital} onChange={(e) => setInitialCapital(Number(e.target.value))} />
      </div>

      <div className="form-group">
        <label>Strategy</label>
        <select value={strategy} onChange={(e) => setStrategy(e.target.value as StrategyType)}>
          {STRATEGIES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="strategy-params">
        {strategy === 'moving_average_crossover' && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label>Short Window</label>
                <input type="number" value={shortWindow} onChange={(e) => setShortWindow(Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label>Long Window</label>
                <input type="number" value={longWindow} onChange={(e) => setLongWindow(Number(e.target.value))} />
              </div>
            </div>
            <div className="form-group">
              <label>MA Type</label>
              <select value={maType} onChange={(e) => setMaType(e.target.value)}>
                <option value="SMA">SMA</option>
                <option value="EMA">EMA</option>
              </select>
            </div>
          </>
        )}

        {strategy === 'rsi' && (
          <>
            <div className="form-group">
              <label>RSI Period</label>
              <input type="number" value={rsiPeriod} onChange={(e) => setRsiPeriod(Number(e.target.value))} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Oversold</label>
                <input type="number" value={oversold} onChange={(e) => setOversold(Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label>Overbought</label>
                <input type="number" value={overbought} onChange={(e) => setOverbought(Number(e.target.value))} />
              </div>
            </div>
          </>
        )}

        {strategy === 'macd' && (
          <>
            <div className="form-group">
              <label>Fast Period</label>
              <input type="number" value={fastPeriod} onChange={(e) => setFastPeriod(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label>Slow Period</label>
              <input type="number" value={slowPeriod} onChange={(e) => setSlowPeriod(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label>Signal Period</label>
              <input type="number" value={signalPeriod} onChange={(e) => setSignalPeriod(Number(e.target.value))} />
            </div>
          </>
        )}

        {strategy === 'bollinger_bands' && (
          <div className="form-row">
            <div className="form-group">
              <label>Period</label>
              <input type="number" value={bbPeriod} onChange={(e) => setBbPeriod(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label>Std Dev</label>
              <input type="number" step="0.1" value={bbStdDev} onChange={(e) => setBbStdDev(Number(e.target.value))} />
            </div>
          </div>
        )}

        {strategy === 'price_movement' && (
          <div className="form-row">
            <div className="form-group">
              <label>Buy Threshold (%)</label>
              <input type="number" value={buyThreshold} onChange={(e) => setBuyThreshold(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label>Sell Threshold (%)</label>
              <input type="number" value={sellThreshold} onChange={(e) => setSellThreshold(Number(e.target.value))} />
            </div>
          </div>
        )}
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Running...' : 'Run Backtest'}
      </button>
    </form>
  );
}
