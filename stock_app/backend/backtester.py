import pandas as pd
import numpy as np
import yfinance as yf
from strategies import (
    price_movement,
    moving_average_crossover,
    rsi_strategy,
    macd_strategy,
    bollinger_bands,
)

STRATEGY_MAP = {
    'price_movement': price_movement,
    'moving_average_crossover': moving_average_crossover,
    'rsi': rsi_strategy,
    'macd': macd_strategy,
    'bollinger_bands': bollinger_bands,
}

STRATEGY_PARAMS = {
    'price_movement': ['buy_threshold', 'sell_threshold'],
    'moving_average_crossover': ['short_window', 'long_window', 'ma_type'],
    'rsi': ['rsi_period', 'oversold_threshold', 'overbought_threshold'],
    'macd': ['fast_period', 'slow_period', 'signal_period'],
    'bollinger_bands': ['bb_period', 'bb_std_dev'],
}


def run_backtest(ticker: str, start_date: str, end_date: str, initial_capital: float, strategy: str, params: dict) -> dict:
    """Run a backtest and return results."""
    # Fetch data
    print(ticker, start_date, end_date, initial_capital, strategy, params)
    data = yf.download(ticker, start=start_date, end=end_date, progress=False)
    if data.empty:
        raise ValueError(f"No data found for ticker '{ticker}'")

    # Flatten MultiIndex columns if present
    if isinstance(data.columns, pd.MultiIndex):
        data.columns = data.columns.get_level_values(0)

    data = data.reset_index()

    # Apply strategy
    strategy_fn = STRATEGY_MAP.get(strategy)
    if not strategy_fn:
        raise ValueError(f"Unknown strategy: {strategy}")

    # Filter to only valid params for this strategy
    valid_keys = STRATEGY_PARAMS.get(strategy, [])
    filtered_params = {}
    for k in valid_keys:
        if k in params:
            v = params[k]
            if k == 'ma_type':
                filtered_params[k] = str(v)
            else:
                filtered_params[k] = float(v) if '.' in str(v) else int(v)

    df = strategy_fn(data, **filtered_params)

    # Simulate trades
    cash = initial_capital
    shares = 0
    trades = []
    portfolio_values = []
    buy_hold_values = []
    buy_hold_shares = initial_capital / df['Close'].iloc[0]

    for i in range(len(df)):
        date_str = df['Date'].iloc[i].strftime('%Y-%m-%d')
        price = float(df['Close'].iloc[i])
        signal = int(df['signal'].iloc[i])

        if signal == 1 and cash > 0:
            shares_to_buy = int(cash // price)
            if shares_to_buy > 0:
                cost = shares_to_buy * price
                cash -= cost
                shares += shares_to_buy
                trades.append({
                    'date': date_str,
                    'type': 'BUY',
                    'price': round(price, 2),
                    'shares': shares_to_buy,
                })
        elif signal == -1 and shares > 0:
            revenue = shares * price
            cash += revenue
            trades.append({
                'date': date_str,
                'type': 'SELL',
                'price': round(price, 2),
                'shares': shares,
            })
            shares = 0

        portfolio_value = cash + shares * price
        portfolio_values.append({
            'date': date_str,
            'value': round(portfolio_value, 2),
        })
        buy_hold_values.append({
            'date': date_str,
            'value': round(buy_hold_shares * price, 2),
        })

    # Build price data with signals
    price_data = []
    for i in range(len(df)):
        entry = {
            'date': df['Date'].iloc[i].strftime('%Y-%m-%d'),
            'close': round(float(df['Close'].iloc[i]), 2),
            'volume': int(df['Volume'].iloc[i]),
        }
        sig = int(df['signal'].iloc[i])
        if sig == 1:
            entry['signal'] = 'BUY'
        elif sig == -1:
            entry['signal'] = 'SELL'
        price_data.append(entry)

    # Calculate metrics
    final_value = portfolio_values[-1]['value'] if portfolio_values else initial_capital
    total_return = ((final_value - initial_capital) / initial_capital) * 100

    # Annualized return
    days = (df['Date'].iloc[-1] - df['Date'].iloc[0]).days
    years = days / 365.25 if days > 0 else 1
    annualized_return = ((final_value / initial_capital) ** (1 / years) - 1) * 100 if years > 0 else 0

    # Max drawdown
    values = [pv['value'] for pv in portfolio_values]
    peak = values[0]
    max_dd = 0
    for v in values:
        if v > peak:
            peak = v
        dd = (peak - v) / peak * 100
        if dd > max_dd:
            max_dd = dd

    # Sharpe ratio (daily returns, annualized)
    daily_returns = pd.Series(values).pct_change().dropna()
    sharpe = 0.0
    if len(daily_returns) > 1 and daily_returns.std() > 0:
        sharpe = (daily_returns.mean() / daily_returns.std()) * np.sqrt(252)

    # Win rate and profit factor
    wins = 0
    losses = 0
    gross_profit = 0.0
    gross_loss = 0.0
    buy_price = 0.0
    buy_shares = 0
    for t in trades:
        if t['type'] == 'BUY':
            buy_price = t['price']
            buy_shares = t['shares']
        elif t['type'] == 'SELL' and buy_price > 0:
            pnl = (t['price'] - buy_price) * buy_shares
            if pnl > 0:
                wins += 1
                gross_profit += pnl
            else:
                losses += 1
                gross_loss += abs(pnl)
            buy_price = 0.0

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
    profit_factor = (gross_profit / gross_loss) if gross_loss > 0 else (float('inf') if gross_profit > 0 else 0)

    return {
        'trades': trades,
        'portfolio_values': portfolio_values,
        'buy_hold_values': buy_hold_values,
        'price_data': price_data,
        'metrics': {
            'total_return': round(total_return, 2),
            'annualized_return': round(annualized_return, 2),
            'max_drawdown': round(max_dd, 2),
            'sharpe_ratio': round(float(sharpe), 2),
            'win_rate': round(win_rate, 2),
            'total_trades': total_trades,
            'profit_factor': round(float(profit_factor), 2) if profit_factor != float('inf') else 'Inf',
        },
    }
