import pandas as pd
import numpy as np


def price_movement(df: pd.DataFrame, buy_threshold: float = -5.0, sell_threshold: float = 10.0) -> pd.DataFrame:
    """Generate signals based on percentage price changes from purchase price."""
    df = df.copy()
    df['signal'] = 0  # 0 = hold, 1 = buy, -1 = sell
    df['pct_change'] = df['Close'].pct_change() * 100

    in_position = False
    buy_price = 0.0

    for i in range(1, len(df)):
        if not in_position:
            if df['pct_change'].iloc[i] <= buy_threshold:
                df.iloc[i, df.columns.get_loc('signal')] = 1
                buy_price = df['Close'].iloc[i]
                in_position = True
        else:
            gain = ((df['Close'].iloc[i] - buy_price) / buy_price) * 100
            if gain >= sell_threshold:
                df.iloc[i, df.columns.get_loc('signal')] = -1
                in_position = False

    return df


def moving_average_crossover(df: pd.DataFrame, short_window: int = 20, long_window: int = 50, ma_type: str = 'SMA') -> pd.DataFrame:
    """Generate signals based on moving average crossovers."""
    df = df.copy()
    df['signal'] = 0

    if ma_type == 'EMA':
        df['short_ma'] = df['Close'].ewm(span=short_window, adjust=False).mean()
        df['long_ma'] = df['Close'].ewm(span=long_window, adjust=False).mean()
    else:
        df['short_ma'] = df['Close'].rolling(window=short_window).mean()
        df['long_ma'] = df['Close'].rolling(window=long_window).mean()

    for i in range(1, len(df)):
        if pd.isna(df['short_ma'].iloc[i]) or pd.isna(df['long_ma'].iloc[i]):
            continue
        if df['short_ma'].iloc[i] > df['long_ma'].iloc[i] and df['short_ma'].iloc[i - 1] <= df['long_ma'].iloc[i - 1]:
            df.iloc[i, df.columns.get_loc('signal')] = 1
        elif df['short_ma'].iloc[i] < df['long_ma'].iloc[i] and df['short_ma'].iloc[i - 1] >= df['long_ma'].iloc[i - 1]:
            df.iloc[i, df.columns.get_loc('signal')] = -1

    return df


def rsi_strategy(df: pd.DataFrame, rsi_period: int = 14, oversold_threshold: float = 30, overbought_threshold: float = 70) -> pd.DataFrame:
    """Generate signals based on RSI levels."""
    df = df.copy()
    df['signal'] = 0

    delta = df['Close'].diff()
    gain = delta.where(delta > 0, 0.0)
    loss = -delta.where(delta < 0, 0.0)

    avg_gain = gain.rolling(window=rsi_period).mean()
    avg_loss = loss.rolling(window=rsi_period).mean()

    rs = avg_gain / avg_loss
    df['rsi'] = 100 - (100 / (1 + rs))

    in_position = False
    for i in range(rsi_period, len(df)):
        if pd.isna(df['rsi'].iloc[i]):
            continue
        if not in_position and df['rsi'].iloc[i] < oversold_threshold:
            df.iloc[i, df.columns.get_loc('signal')] = 1
            in_position = True
        elif in_position and df['rsi'].iloc[i] > overbought_threshold:
            df.iloc[i, df.columns.get_loc('signal')] = -1
            in_position = False

    return df


def macd_strategy(df: pd.DataFrame, fast_period: int = 12, slow_period: int = 26, signal_period: int = 9) -> pd.DataFrame:
    """Generate signals based on MACD crossovers."""
    df = df.copy()
    df['signal'] = 0

    df['ema_fast'] = df['Close'].ewm(span=fast_period, adjust=False).mean()
    df['ema_slow'] = df['Close'].ewm(span=slow_period, adjust=False).mean()
    df['macd_line'] = df['ema_fast'] - df['ema_slow']
    df['signal_line'] = df['macd_line'].ewm(span=signal_period, adjust=False).mean()

    for i in range(1, len(df)):
        if pd.isna(df['macd_line'].iloc[i]) or pd.isna(df['signal_line'].iloc[i]):
            continue
        if df['macd_line'].iloc[i] > df['signal_line'].iloc[i] and df['macd_line'].iloc[i - 1] <= df['signal_line'].iloc[i - 1]:
            df.iloc[i, df.columns.get_loc('signal')] = 1
        elif df['macd_line'].iloc[i] < df['signal_line'].iloc[i] and df['macd_line'].iloc[i - 1] >= df['signal_line'].iloc[i - 1]:
            df.iloc[i, df.columns.get_loc('signal')] = -1

    return df


def bollinger_bands(df: pd.DataFrame, bb_period: int = 20, bb_std_dev: float = 2.0) -> pd.DataFrame:
    """Generate signals based on Bollinger Bands."""
    df = df.copy()
    df['signal'] = 0

    df['bb_middle'] = df['Close'].rolling(window=bb_period).mean()
    df['bb_std'] = df['Close'].rolling(window=bb_period).std()
    df['bb_upper'] = df['bb_middle'] + (bb_std_dev * df['bb_std'])
    df['bb_lower'] = df['bb_middle'] - (bb_std_dev * df['bb_std'])

    in_position = False
    for i in range(bb_period, len(df)):
        if pd.isna(df['bb_lower'].iloc[i]) or pd.isna(df['bb_upper'].iloc[i]):
            continue
        if not in_position and df['Close'].iloc[i] < df['bb_lower'].iloc[i]:
            df.iloc[i, df.columns.get_loc('signal')] = 1
            in_position = True
        elif in_position and df['Close'].iloc[i] > df['bb_upper'].iloc[i]:
            df.iloc[i, df.columns.get_loc('signal')] = -1
            in_position = False

    return df
