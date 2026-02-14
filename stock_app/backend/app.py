from flask import Flask, request, jsonify
from flask_cors import CORS
from backtester import run_backtest

app = Flask(__name__)
CORS(app)


@app.route('/api/backtest', methods=['POST'])
def backtest():
    try:
        data = request.get_json()
        ticker = data.get('ticker', 'AAPL')
        start_date = data.get('start_date', '2020-01-01')
        end_date = data.get('end_date', '2024-01-01')
        initial_capital = float(data.get('initial_capital', 10000))
        strategy = data.get('strategy', 'moving_average_crossover')

        # Collect strategy-specific params
        params = {}
        for key in ['buy_threshold', 'sell_threshold', 'short_window', 'long_window',
                     'ma_type', 'rsi_period', 'oversold_threshold', 'overbought_threshold',
                     'fast_period', 'slow_period', 'signal_period', 'bb_period', 'bb_std_dev']:
            if key in data:
                params[key] = data[key]

        result = run_backtest(ticker, start_date, end_date, initial_capital, strategy, params)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 400


if __name__ == '__main__':
    app.run(debug=True, port=5000)
