# Stock Backtesting App

A full-stack stock backtesting application with a Python/Flask backend and React/TypeScript frontend. Users configure a trading strategy, run it against historical stock data, and view performance metrics and charts.

## Application Flow

1. User configures a strategy and parameters in the frontend form
2. Frontend POSTs to `http://localhost:5001/api/backtest`
3. Backend downloads historical data via yfinance, applies the strategy, simulates trades, and calculates metrics
4. Frontend renders: performance metrics grid, price chart with buy/sell signals, equity curve vs buy-and-hold, and a trade log table

## Directory Structure

```
stock_app/
├── CLAUDE.md
├── backend/
│   ├── app.py
│   ├── backtester.py
│   ├── strategies.py
│   └── requirements.txt
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── EquityCurve.tsx
    │   │   ├── PerformanceMetrics.tsx
    │   │   ├── ResultsChart.tsx
    │   │   └── StrategyForm.tsx
    │   ├── App.tsx
    │   ├── App.css
    │   ├── main.tsx
    │   └── types.ts
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

## Backend (`backend/`)

**Python 3 / Flask** — runs on port 5001.

| File | Description |
|---|---|
| `app.py` | Flask API server. Defines a single `POST /api/backtest` endpoint that accepts ticker, date range, initial capital, strategy name, and strategy-specific parameters. Uses flask-cors for cross-origin requests. |
| `backtester.py` | Core backtesting engine. `run_backtest()` downloads stock data via yfinance, applies the selected strategy, simulates trades (tracking cash, shares, and individual trades), and calculates metrics: total return, annualized return, max drawdown, Sharpe ratio, win rate, profit factor. Returns trades, portfolio values, buy-and-hold comparison, price data with signals, and metrics. |
| `strategies.py` | Trading strategy implementations. Each function takes a DataFrame of price data and strategy-specific parameters, and returns a DataFrame with a `signal` column (1=BUY, -1=SELL, 0=HOLD). Strategies: `price_movement`, `moving_average_crossover`, `rsi_strategy`, `macd_strategy`, `bollinger_bands`. |
| `requirements.txt` | Python dependencies: flask 3.0.0, flask-cors 4.0.0, yfinance 0.2.31, pandas 2.1.4, numpy 1.26.2. |

## Frontend (`frontend/`)

**React 18 / TypeScript / Vite** — dev server on port 3000. Uses Recharts for charting and Axios for API calls.

### Source Files (`frontend/src/`)

| File | Description |
|---|---|
| `main.tsx` | React 18 entry point. Renders `<App />` into the root DOM element. |
| `App.tsx` | Main application component. Manages state for backtest results, loading, and errors. Two-column layout: sidebar with the strategy form, main area with results (metrics, charts, trade log). |
| `App.css` | Application styles. Dark theme (#0d0d1a background, #4fc3f7 cyan accent). Responsive two-column layout that collapses to single column below 900px. Styles for the form, metrics cards, charts, and trade table (green for buys, red for sells). |
| `types.ts` | TypeScript interfaces: `Trade`, `PortfolioValue`, `PricePoint`, `Metrics`, `BacktestRequest`, `StrategyType`. |

### Components (`frontend/src/components/`)

| File | Description |
|---|---|
| `StrategyForm.tsx` | Configuration form. Inputs for ticker, date range, initial capital, and strategy selection. Conditionally renders strategy-specific parameter fields (e.g., SMA/EMA windows for moving average crossover, RSI period/thresholds, MACD periods, Bollinger Band settings, price movement thresholds). Defaults: AAPL, 2022-01-01 to 2024-12-31, $10,000. |
| `ResultsChart.tsx` | Price chart with buy/sell signal overlay. Recharts ComposedChart with a line for closing prices, bars for volume, and scatter dots for signals (green=BUY, red=SELL). Dual Y-axes for price and volume. |
| `EquityCurve.tsx` | Strategy vs buy-and-hold comparison chart. Two-line Recharts LineChart: solid cyan for strategy portfolio value, dashed orange for buy-and-hold baseline. |
| `PerformanceMetrics.tsx` | Key performance indicator cards. Displays 7 metrics (total return, annualized return, max drawdown, Sharpe ratio, win rate, total trades, profit factor) with color coding based on value thresholds. |

### Config Files

| File | Description |
|---|---|
| `package.json` | Project config. Dependencies: react 18.2.0, axios 1.6.2, recharts 2.10.3. Scripts: `dev`/`start` (Vite dev server), `build` (tsc + Vite build). |
| `tsconfig.json` | TypeScript config. Target ES2020, strict mode, react-jsx, bundler module resolution. |
| `vite.config.ts` | Vite config with React plugin. Dev server on port 3000. |
| `public/index.html` | HTML entry point with `<div id="root">` and module script import for `main.tsx`. |

## Running the App

**Backend:**
```bash
cd stock_app/backend
pip install -r requirements.txt
python app.py
```

**Frontend:**
```bash
cd stock_app/frontend
npm install
npm run dev
```
