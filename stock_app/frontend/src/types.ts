export interface Trade {
  date: string;
  type: 'BUY' | 'SELL';
  price: number;
  shares: number;
}

export interface PortfolioValue {
  date: string;
  value: number;
}

export interface PricePoint {
  date: string;
  close: number;
  volume: number;
  signal?: 'BUY' | 'SELL';
}

export interface Metrics {
  total_return: number;
  annualized_return: number;
  max_drawdown: number;
  sharpe_ratio: number;
  win_rate: number;
  total_trades: number;
  profit_factor: number | string;
}

export interface BacktestResult {
  trades: Trade[];
  portfolio_values: PortfolioValue[];
  buy_hold_values: PortfolioValue[];
  price_data: PricePoint[];
  metrics: Metrics;
}

export interface BacktestRequest {
  ticker: string;
  start_date: string;
  end_date: string;
  initial_capital: number;
  strategy: string;
  [key: string]: string | number;
}

export type StrategyType =
  | 'price_movement'
  | 'moving_average_crossover'
  | 'rsi'
  | 'macd'
  | 'bollinger_bands';
