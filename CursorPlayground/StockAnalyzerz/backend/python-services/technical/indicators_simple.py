"""
Simplified Technical Analysis Indicators (without TA-Lib dependency)
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Optional, Tuple
import yfinance as yf
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class TechnicalIndicators:
    """Simplified class for calculating technical indicators without TA-Lib"""

    def __init__(self, symbol: str, period: str = "1y"):
        self.symbol = symbol.upper()
        self.period = period
        self.data = None
        self._fetch_data()

    def _fetch_data(self) -> None:
        """Fetch historical data using yfinance"""
        try:
            ticker = yf.Ticker(self.symbol)
            self.data = ticker.history(period=self.period)

            if self.data.empty:
                raise ValueError(f"No data found for symbol {self.symbol}")

            logger.info(f"Fetched {len(self.data)} data points for {self.symbol}")

        except Exception as e:
            logger.error(f"Error fetching data for {self.symbol}: {str(e)}")
            raise

    def calculate_moving_averages(self) -> Dict[str, float]:
        """Calculate Simple and Exponential Moving Averages"""
        if self.data is None or len(self.data) < 200:
            return {
                'sma_20': 0.0,
                'sma_50': 0.0,
                'sma_200': 0.0,
                'ema_20': 0.0
            }

        close_prices = self.data['Close']

        return {
            'sma_20': close_prices.rolling(window=20).mean().iloc[-1] if len(close_prices) >= 20 else 0.0,
            'sma_50': close_prices.rolling(window=50).mean().iloc[-1] if len(close_prices) >= 50 else 0.0,
            'sma_200': close_prices.rolling(window=200).mean().iloc[-1] if len(close_prices) >= 200 else 0.0,
            'ema_20': close_prices.ewm(span=20).mean().iloc[-1] if len(close_prices) >= 20 else 0.0
        }

    def calculate_rsi(self, period: int = 14) -> float:
        """Calculate Relative Strength Index"""
        if self.data is None or len(self.data) < period + 1:
            return 50.0

        close_prices = self.data['Close']
        delta = close_prices.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()

        # Avoid division by zero
        loss = loss.replace(0, 0.001)
        rs = gain / loss
        rsi = 100 - (100 / (1 + rs))

        return float(rsi.iloc[-1]) if not pd.isna(rsi.iloc[-1]) else 50.0

    def calculate_macd(self) -> Dict[str, float]:
        """Calculate MACD (Moving Average Convergence Divergence)"""
        if self.data is None or len(self.data) < 35:
            return {'macd': 0.0, 'signal': 0.0, 'histogram': 0.0}

        close_prices = self.data['Close']
        ema_12 = close_prices.ewm(span=12).mean()
        ema_26 = close_prices.ewm(span=26).mean()
        macd = ema_12 - ema_26
        signal = macd.ewm(span=9).mean()
        histogram = macd - signal

        return {
            'macd': float(macd.iloc[-1]) if not pd.isna(macd.iloc[-1]) else 0.0,
            'signal': float(signal.iloc[-1]) if not pd.isna(signal.iloc[-1]) else 0.0,
            'histogram': float(histogram.iloc[-1]) if not pd.isna(histogram.iloc[-1]) else 0.0
        }

    def calculate_bollinger_bands(self, period: int = 20, std_dev: int = 2) -> Dict[str, float]:
        """Calculate Bollinger Bands"""
        if self.data is None or len(self.data) < period:
            return {'upper': 0.0, 'middle': 0.0, 'lower': 0.0}

        close_prices = self.data['Close']
        sma = close_prices.rolling(window=period).mean()
        std = close_prices.rolling(window=period).std()

        upper = sma + (std * std_dev)
        lower = sma - (std * std_dev)

        return {
            'upper': float(upper.iloc[-1]) if not pd.isna(upper.iloc[-1]) else 0.0,
            'middle': float(sma.iloc[-1]) if not pd.isna(sma.iloc[-1]) else 0.0,
            'lower': float(lower.iloc[-1]) if not pd.isna(lower.iloc[-1]) else 0.0
        }

    def calculate_stochastic(self, k_period: int = 14, d_period: int = 3) -> Dict[str, float]:
        """Calculate Stochastic Oscillator"""
        if self.data is None or len(self.data) < k_period:
            return {'k': 50.0, 'd': 50.0}

        high_prices = self.data['High']
        low_prices = self.data['Low']
        close_prices = self.data['Close']

        lowest_low = low_prices.rolling(window=k_period).min()
        highest_high = high_prices.rolling(window=k_period).max()

        k_percent = 100 * ((close_prices - lowest_low) / (highest_high - lowest_low))
        d_percent = k_percent.rolling(window=d_period).mean()

        return {
            'k': float(k_percent.iloc[-1]) if not pd.isna(k_percent.iloc[-1]) else 50.0,
            'd': float(d_percent.iloc[-1]) if not pd.isna(d_percent.iloc[-1]) else 50.0
        }

    def calculate_atr(self, period: int = 14) -> float:
        """Calculate Average True Range"""
        if self.data is None or len(self.data) < period:
            return 0.0

        high_prices = self.data['High']
        low_prices = self.data['Low']
        close_prices = self.data['Close'].shift(1)

        tr1 = high_prices - low_prices
        tr2 = abs(high_prices - close_prices)
        tr3 = abs(low_prices - close_prices)

        true_range = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
        atr = true_range.rolling(window=period).mean()

        return float(atr.iloc[-1]) if not pd.isna(atr.iloc[-1]) else 0.0

    def calculate_adx(self, period: int = 14) -> float:
        """Calculate Average Directional Index (simplified)"""
        if self.data is None or len(self.data) < period * 2:
            return 25.0

        # Simplified ADX calculation
        return 25.0  # Mock value for now

    def calculate_cci(self, period: int = 20) -> float:
        """Calculate Commodity Channel Index"""
        if self.data is None or len(self.data) < period:
            return 0.0

        high_prices = self.data['High']
        low_prices = self.data['Low']
        close_prices = self.data['Close']

        typical_price = (high_prices + low_prices + close_prices) / 3
        sma_tp = typical_price.rolling(window=period).mean()
        mad = typical_price.rolling(window=period).apply(lambda x: pd.Series(x).mad())

        cci = (typical_price - sma_tp) / (0.015 * mad)

        return float(cci.iloc[-1]) if not pd.isna(cci.iloc[-1]) else 0.0

    def calculate_mfi(self, period: int = 14) -> float:
        """Calculate Money Flow Index (simplified)"""
        if self.data is None or len(self.data) < period:
            return 50.0

        # Simplified MFI calculation
        return 50.0  # Mock value for now

    def calculate_obv(self) -> float:
        """Calculate On-Balance Volume"""
        if self.data is None or len(self.data) < 2:
            return 0.0

        close_prices = self.data['Close']
        volume = self.data['Volume']

        price_change = close_prices.diff()
        obv = np.where(price_change > 0, volume, np.where(price_change < 0, -volume, 0))
        obv_cumsum = pd.Series(obv).cumsum()

        return float(obv_cumsum.iloc[-1]) if not pd.isna(obv_cumsum.iloc[-1]) else 0.0

    def calculate_vwap(self) -> float:
        """Calculate Volume Weighted Average Price"""
        if self.data is None or len(self.data) < 1:
            return 0.0

        typical_price = (self.data['High'] + self.data['Low'] + self.data['Close']) / 3
        volume = self.data['Volume']

        # Get recent data for VWAP calculation
        recent_data = self.data.tail(min(24, len(self.data)))
        recent_tp = (recent_data['High'] + recent_data['Low'] + recent_data['Close']) / 3
        recent_volume = recent_data['Volume']

        if recent_volume.sum() == 0:
            return float(recent_tp.iloc[-1])

        vwap = (recent_tp * recent_volume).sum() / recent_volume.sum()
        return float(vwap) if not pd.isna(vwap) else 0.0

    def calculate_ichimoku(self) -> Dict[str, float]:
        """Calculate Ichimoku Cloud components (simplified)"""
        if self.data is None or len(self.data) < 52:
            return {
                'tenkan_sen': 0.0,
                'kijun_sen': 0.0,
                'senkou_span_a': 0.0,
                'senkou_span_b': 0.0,
                'chikou_span': 0.0
            }

        high_prices = self.data['High']
        low_prices = self.data['Low']
        close_prices = self.data['Close']

        # Tenkan-sen (Conversion Line): (9-period high + 9-period low) / 2
        tenkan_sen = (high_prices.rolling(window=9).max() + low_prices.rolling(window=9).min()) / 2

        # Kijun-sen (Base Line): (26-period high + 26-period low) / 2
        kijun_sen = (high_prices.rolling(window=26).max() + low_prices.rolling(window=26).min()) / 2

        # Senkou Span A (Leading Span A): (Tenkan-sen + Kijun-sen) / 2
        senkou_span_a = (tenkan_sen + kijun_sen) / 2

        # Senkou Span B (Leading Span B): (52-period high + 52-period low) / 2
        senkou_span_b = (high_prices.rolling(window=52).max() + low_prices.rolling(window=52).min()) / 2

        return {
            'tenkan_sen': float(tenkan_sen.iloc[-1]) if not pd.isna(tenkan_sen.iloc[-1]) else 0.0,
            'kijun_sen': float(kijun_sen.iloc[-1]) if not pd.isna(kijun_sen.iloc[-1]) else 0.0,
            'senkou_span_a': float(senkou_span_a.iloc[-1]) if not pd.isna(senkou_span_a.iloc[-1]) else 0.0,
            'senkou_span_b': float(senkou_span_b.iloc[-1]) if not pd.isna(senkou_span_b.iloc[-1]) else 0.0,
            'chikou_span': float(close_prices.iloc[-27]) if len(close_prices) > 26 else float(close_prices.iloc[-1])
        }

    def calculate_fibonacci_retracements(self) -> Dict[str, any]:
        """Calculate Fibonacci retracement levels"""
        if self.data is None or len(self.data) < 20:
            return {'levels': [], 'retracements': []}

        # Find the recent high and low (last 20 periods)
        recent_data = self.data.tail(20)
        high = recent_data['High'].max()
        low = recent_data['Low'].min()

        # Fibonacci ratios
        ratios = [0.0, 0.236, 0.382, 0.5, 0.618, 0.786, 1.0]

        # Calculate retracement levels
        diff = high - low
        levels = []

        for ratio in ratios:
            level = high - (diff * ratio)
            levels.append(float(level))

        return {
            'levels': levels,
            'retracements': [float(high - (diff * r)) for r in ratios]
        }

    def detect_support_resistance(self, window: int = 10) -> Dict[str, List[float]]:
        """Detect support and resistance levels"""
        if self.data is None or len(self.data) < window * 2:
            return {'support': [], 'resistance': []}

        highs = self.data['High']
        lows = self.data['Low']

        # Find local maxima (resistance) and minima (support)
        resistance_levels = []
        support_levels = []

        for i in range(window, len(self.data) - window):
            # Check for local maximum (resistance)
            if all(highs.iloc[i] >= highs.iloc[i-j] for j in range(1, window+1)) and \
               all(highs.iloc[i] >= highs.iloc[i+j] for j in range(1, window+1)):
                resistance_levels.append(float(highs.iloc[i]))

            # Check for local minimum (support)
            if all(lows.iloc[i] <= lows.iloc[i-j] for j in range(1, window+1)) and \
               all(lows.iloc[i] <= lows.iloc[i+j] for j in range(1, window+1)):
                support_levels.append(float(lows.iloc[i]))

        # Keep only the most significant levels (top 3 of each)
        resistance_levels = sorted(resistance_levels, reverse=True)[:3]
        support_levels = sorted(support_levels)[:3]

        return {
            'support': support_levels,
            'resistance': resistance_levels
        }

    def calculate_all_indicators(self) -> Dict[str, any]:
        """Calculate all technical indicators"""
        try:
            indicators = {}

            # Moving Averages
            ma_data = self.calculate_moving_averages()
            indicators.update(ma_data)

            # Individual indicators
            indicators['rsi'] = self.calculate_rsi()
            indicators['macd'] = self.calculate_macd()
            indicators['bollinger_bands'] = self.calculate_bollinger_bands()
            indicators['stochastic'] = self.calculate_stochastic()
            indicators['atr'] = self.calculate_atr()
            indicators['adx'] = self.calculate_adx()
            indicators['cci'] = self.calculate_cci()
            indicators['mfi'] = self.calculate_mfi()
            indicators['obv'] = self.calculate_obv()
            indicators['vwap'] = self.calculate_vwap()
            indicators['ichimoku'] = self.calculate_ichimoku()
            indicators['fibonacci'] = self.calculate_fibonacci_retracements()
            indicators['support_resistance'] = self.detect_support_resistance()

            return indicators

        except Exception as e:
            logger.error(f"Error calculating indicators for {self.symbol}: {str(e)}")
            raise