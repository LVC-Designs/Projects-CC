import pandas as pd
import numpy as np
import yfinance as yf
import plotly.graph_objects as go
from plotly.subplots import make_subplots
from datetime import datetime, timedelta
import ta
from ta.trend import SMAIndicator, EMAIndicator, MACD, IchimokuIndicator, PSARIndicator, AroonIndicator
from ta.momentum import RSIIndicator, StochasticOscillator, ROCIndicator, WilliamsRIndicator, StochRSIIndicator
from ta.volatility import BollingerBands, AverageTrueRange
from ta.volume import OnBalanceVolumeIndicator, VolumeWeightedAveragePrice
from ta.others import CCI

class StockAnalyzer:
    def __init__(self, ticker, period="6mo"):
        """
        Initialize the Stock Analyzer with a ticker symbol and time period.
        
        Parameters:
        -----------
        ticker : str
            Stock ticker symbol (e.g., 'AAPL')
        period : str
            Time period for historical data (default: '6mo')
            Options: '1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y', '10y', 'ytd', 'max'
        """
        self.ticker = ticker
        self.period = period
        self.data = None
        self.indicators = {}
        self.ratings = {}
        
    def fetch_data(self):
        """Fetch historical stock data using yfinance"""
        try:
            self.data = yf.download(self.ticker, period=self.period, interval="1d")
            if self.data.empty:
                raise ValueError(f"No data found for ticker {self.ticker}")
            return True
        except Exception as e:
            print(f"Error fetching data: {e}")
            return False
    
    def calculate_indicators(self):
        """Calculate all technical indicators"""
        if self.data is None or self.data.empty:
            print("No data available. Call fetch_data() first.")
            return False
        
        # Create indicators dictionary
        self.indicators = {}
        
        # 1. Simple Moving Average (SMA)
        sma_50 = SMAIndicator(close=self.data['Close'], window=50)
        sma_200 = SMAIndicator(close=self.data['Close'], window=200)
        self.indicators['SMA'] = {
            'values': {
                '50-day': round(sma_50.sma_indicator().iloc[-1], 2),
                '200-day': round(sma_200.sma_indicator().iloc[-1], 2)
            },
            'current_price': round(self.data['Close'].iloc[-1], 2)
        }
        
        # 2. Exponential Moving Average (EMA)
        ema_20 = EMAIndicator(close=self.data['Close'], window=20)
        self.indicators['EMA'] = {
            'values': {
                '20-day': round(ema_20.ema_indicator().iloc[-1], 2)
            },
            'current_price': round(self.data['Close'].iloc[-1], 2)
        }
        
        # 3. Relative Strength Index (RSI)
        rsi = RSIIndicator(close=self.data['Close'], window=14)
        self.indicators['RSI'] = {
            'value': round(rsi.rsi().iloc[-1], 2)
        }
        
        # 4. Moving Average Convergence Divergence (MACD)
        macd_ind = MACD(close=self.data['Close'])
        self.indicators['MACD'] = {
            'values': {
                'macd': round(macd_ind.macd().iloc[-1], 2),
                'signal': round(macd_ind.macd_signal().iloc[-1], 2)
            }
        }
        
        # 5. Bollinger Bands
        bollinger = BollingerBands(close=self.data['Close'])
        self.indicators['Bollinger'] = {
            'values': {
                'upper': round(bollinger.bollinger_hband().iloc[-1], 2),
                'middle': round(bollinger.bollinger_mavg().iloc[-1], 2),
                'lower': round(bollinger.bollinger_lband().iloc[-1], 2)
            },
            'current_price': round(self.data['Close'].iloc[-1], 2)
        }
        
        # 6. Stochastic Oscillator
        stochastic = StochasticOscillator(high=self.data['High'], low=self.data['Low'], close=self.data['Close'])
        self.indicators['Stochastic'] = {
            'values': {
                '%K': round(stochastic.stoch().iloc[-1], 2),
                '%D': round(stochastic.stoch_signal().iloc[-1], 2)
            }
        }
        
        # 7. Average True Range (ATR)
        atr = AverageTrueRange(high=self.data['High'], low=self.data['Low'], close=self.data['Close'])
        self.indicators['ATR'] = {
            'value': round(atr.average_true_range().iloc[-1], 2)
        }
        
        # 8. On-Balance Volume (OBV)
        obv = OnBalanceVolumeIndicator(close=self.data['Close'], volume=self.data['Volume'])
        obv_values = obv.on_balance_volume()
        self.indicators['OBV'] = {
            'current': int(obv_values.iloc[-1]),
            'month_ago': int(obv_values.iloc[-21]) if len(obv_values) > 21 else None
        }
        
        # 9. Ichimoku Cloud
        ichimoku = IchimokuIndicator(high=self.data['High'], low=self.data['Low'])
        self.indicators['Ichimoku'] = {
            'values': {
                'base_line': round(ichimoku.ichimoku_base_line().iloc[-1], 2),
                'conversion_line': round(ichimoku.ichimoku_conversion_line().iloc[-1], 2),
                'cloud_a': round(ichimoku.ichimoku_a().iloc[-1], 2),
                'cloud_b': round(ichimoku.ichimoku_b().iloc[-1], 2)
            },
            'current_price': round(self.data['Close'].iloc[-1], 2)
        }
        
        # 10. Parabolic SAR
        psar = PSARIndicator(high=self.data['High'], low=self.data['Low'], close=self.data['Close'])
        self.indicators['Parabolic SAR'] = {
            'value': round(psar.psar().iloc[-1], 2),
            'current_price': round(self.data['Close'].iloc[-1], 2)
        }
        
        # 11. Commodity Channel Index (CCI)
        cci = CCI(high=self.data['High'], low=self.data['Low'], close=self.data['Close'])
        self.indicators['CCI'] = {
            'value': round(cci.cci().iloc[-1], 2)
        }
        
        # 12. Williams %R
        williams_r = WilliamsRIndicator(high=self.data['High'], low=self.data['Low'], close=self.data['Close'])
        self.indicators['Williams %R'] = {
            'value': round(williams_r.williams_r().iloc[-1], 2)
        }
        
        # 13. Rate of Change (ROC)
        roc = ROCIndicator(close=self.data['Close'], window=10)
        self.indicators['ROC'] = {
            'value': round(roc.roc().iloc[-1], 2)
        }
        
        # 14. Volume Weighted Average Price (VWAP)
        # Calculate VWAP manually for the last trading day
        today_data = self.data.iloc[-1:]
        vwap = (today_data['Close'] * today_data['Volume']).sum() / today_data['Volume'].sum()
        self.indicators['VWAP'] = {
            'value': round(vwap, 2),
            'current_price': round(self.data['Close'].iloc[-1], 2)
        }
        
        # 15. Aroon Indicator
        aroon = AroonIndicator(high=self.data['High'], low=self.data['Low'])
        self.indicators['Aroon'] = {
            'values': {
                'up': round(aroon.aroon_up().iloc[-1], 2),
                'down': round(aroon.aroon_down().iloc[-1], 2)
            }
        }
        
        return True
    
    def interpret_indicators(self):
        """Interpret indicators and assign ratings"""
        if not self.indicators:
            print("No indicators calculated. Call calculate_indicators() first.")
            return False
        
        self.ratings = {}
        
        # 1. SMA
        sma_50 = self.indicators['SMA']['values']['50-day']
        sma_200 = self.indicators['SMA']['values']['200-day']
        current_price = self.indicators['SMA']['current_price']
        
        if sma_50 > sma_200:
            self.ratings['SMA'] = {
                'rating': 'Positive',
                'interpretation': f"50-day (${sma_50}) > 200-day (${sma_200}). Long-term uptrend confirmed."
            }
        elif sma_50 < sma_200:
            self.ratings['SMA'] = {
                'rating': 'Negative',
                'interpretation': f"50-day (${sma_50}) < 200-day (${sma_200}). Long-term downtrend confirmed."
            }
        else:
            self.ratings['SMA'] = {
                'rating': 'Neutral',
                'interpretation': f"50-day (${sma_50}) ≈ 200-day (${sma_200}). No clear long-term trend."
            }
        
        # 2. EMA
        ema_20 = self.indicators['EMA']['values']['20-day']
        current_price = self.indicators['EMA']['current_price']
        
        if current_price > ema_20:
            self.ratings['EMA'] = {
                'rating': 'Positive',
                'interpretation': f"Price (${current_price}) > 20-day EMA (${ema_20}). Short-term strength."
            }
        elif current_price < ema_20:
            self.ratings['EMA'] = {
                'rating': 'Negative',
                'interpretation': f"Price (${current_price}) < 20-day EMA (${ema_20}). Short-term weakness."
            }
        else:
            self.ratings['EMA'] = {
                'rating': 'Neutral',
                'interpretation': f"Price (${current_price}) ≈ 20-day EMA (${ema_20}). No clear short-term trend."
            }
        
        # 3. RSI
        rsi_value = self.indicators['RSI']['value']
        
        if rsi_value > 70:
            self.ratings['RSI'] = {
                'rating': 'Negative',
                'interpretation': f"RSI = {rsi_value}. Overbought, potential reversal down."
            }
        elif rsi_value < 30:
            self.ratings['RSI'] = {
                'rating': 'Positive',
                'interpretation': f"RSI = {rsi_value}. Oversold, potential reversal up."
            }
        elif 40 <= rsi_value <= 60:
            self.ratings['RSI'] = {
                'rating': 'Neutral',
                'interpretation': f"RSI = {rsi_value}. Neither overbought nor oversold."
            }
        elif 60 < rsi_value < 70:
            self.ratings['RSI'] = {
                'rating': 'Neutral',
                'interpretation': f"RSI = {rsi_value}. Strong but nearing overbought."
            }
        else:  # 30 < rsi_value < 40
            self.ratings['RSI'] = {
                'rating': 'Neutral',
                'interpretation': f"RSI = {rsi_value}. Weak but nearing oversold."
            }
        
        # 4. MACD
        macd_value = self.indicators['MACD']['values']['macd']
        signal_value = self.indicators['MACD']['values']['signal']
        
        if macd_value > signal_value:
            self.ratings['MACD'] = {
                'rating': 'Positive',
                'interpretation': f"MACD ({macd_value}) > Signal ({signal_value}). Bullish momentum."
            }
        elif macd_value < signal_value:
            self.ratings['MACD'] = {
                'rating': 'Negative',
                'interpretation': f"MACD ({macd_value}) < Signal ({signal_value}). Bearish momentum."
            }
        else:
            self.ratings['MACD'] = {
                'rating': 'Neutral',
                'interpretation': f"MACD ({macd_value}) ≈ Signal ({signal_value}). No clear momentum."
            }
        
        # 5. Bollinger Bands
        upper_band = self.indicators['Bollinger']['values']['upper']
        lower_band = self.indicators['Bollinger']['values']['lower']
        current_price = self.indicators['Bollinger']['current_price']
        
        if current_price > upper_band:
            self.ratings['Bollinger'] = {
                'rating': 'Positive (caution)',
                'interpretation': f"Price (${current_price}) > Upper band (${upper_band}). Strong but extended."
            }
        elif current_price < lower_band:
            self.ratings['Bollinger'] = {
                'rating': 'Negative (potential reversal)',
                'interpretation': f"Price (${current_price}) < Lower band (${lower_band}). Weak but potential reversal."
            }
        else:
            distance_to_upper = upper_band - current_price
            distance_to_lower = current_price - lower_band
            
            if distance_to_upper < distance_to_lower:
                self.ratings['Bollinger'] = {
                    'rating': 'Positive',
                    'interpretation': f"Price (${current_price}) near upper band (${upper_band}). Bullish."
                }
            elif distance_to_upper > distance_to_lower:
                self.ratings['Bollinger'] = {
                    'rating': 'Negative',
                    'interpretation': f"Price (${current_price}) near lower band (${lower_band}). Bearish."
                }
            else:
                self.ratings['Bollinger'] = {
                    'rating': 'Neutral',
                    'interpretation': f"Price (${current_price}) in middle of bands. No clear signal."
                }
        
        # 6. Stochastic Oscillator
        k_value = self.indicators['Stochastic']['values']['%K']
        d_value = self.indicators['Stochastic']['values']['%D']
        
        if k_value > 80 and d_value > 80:
            self.ratings['Stochastic'] = {
                'rating': 'Negative',
                'interpretation': f"%K = {k_value}, %D = {d_value}. Overbought, reversal risk."
            }
        elif k_value < 20 and d_value < 20:
            self.ratings['Stochastic'] = {
                'rating': 'Positive',
                'interpretation': f"%K = {k_value}, %D = {d_value}. Oversold, potential reversal up."
            }
        elif k_value > d_value:
            self.ratings['Stochastic'] = {
                'rating': 'Positive',
                'interpretation': f"%K = {k_value}, %D = {d_value}. Momentum rising."
            }
        elif k_value < d_value:
            self.ratings['Stochastic'] = {
                'rating': 'Negative',
                'interpretation': f"%K = {k_value}, %D = {d_value}. Momentum falling."
            }
        else:
            self.ratings['Stochastic'] = {
                'rating': 'Neutral',
                'interpretation': f"%K = {k_value}, %D = {d_value}. No clear signal."
            }
        
        # 7. ATR
        atr_value = self.indicators['ATR']['value']
        
        # The interpretation of ATR depends on historical context and stock price
        # Using a simple interpretation based on relative price
        atr_percentage = (atr_value / current_price) * 100
        
        if atr_percentage > 3:
            self.ratings['ATR'] = {
                'rating': 'Neutral',
                'interpretation': f"ATR = {atr_value} ({atr_percentage:.2f}% of price). High volatility."
            }
        elif atr_percentage < 1:
            self.ratings['ATR'] = {
                'rating': 'Neutral',
                'interpretation': f"ATR = {atr_value} ({atr_percentage:.2f}% of price). Low volatility."
            }
        else:
            self.ratings['ATR'] = {
                'rating': 'Neutral',
                'interpretation': f"ATR = {atr_value} ({atr_percentage:.2f}% of price). Moderate volatility."
            }
        
        # 8. OBV
        current_obv = self.indicators['OBV']['current']
        month_ago_obv = self.indicators['OBV']['month_ago']
        
        if month_ago_obv is not None:
            if current_obv > month_ago_obv:
                self.ratings['OBV'] = {
                    'rating': 'Positive',
                    'interpretation': "Rising OBV with price. Volume supports trend."
                }
            elif current_obv < month_ago_obv:
                self.ratings['OBV'] = {
                    'rating': 'Negative',
                    'interpretation': "Falling OBV. Volume does not support price trend."
                }
            else:
                self.ratings['OBV'] = {
                    'rating': 'Neutral',
                    'interpretation': "Flat OBV. No clear volume trend."
                }
        else:
            self.ratings['OBV'] = {
                'rating': 'Neutral',
                'interpretation': "Insufficient data to evaluate OBV trend."
            }
        
        # 9. Ichimoku Cloud
        cloud_a = self.indicators['Ichimoku']['values']['cloud_a']
        cloud_b = self.indicators['Ichimoku']['values']['cloud_b']
        current_price = self.indicators['Ichimoku']['current_price']
        conversion = self.indicators['Ichimoku']['values']['conversion_line']
        base = self.indicators['Ichimoku']['values']['base_line']
        
        # Define cloud top and bottom
        cloud_top = max(cloud_a, cloud_b)
        cloud_bottom = min(cloud_a, cloud_b)
        
        if current_price > cloud_top:
            self.ratings['Ichimoku'] = {
                'rating': 'Positive',
                'interpretation': f"Price (${current_price}) above cloud (${cloud_top}). Bullish trend."
            }
        elif current_price < cloud_bottom:
            self.ratings['Ichimoku'] = {
                'rating': 'Negative',
                'interpretation': f"Price (${current_price}) below cloud (${cloud_bottom}). Bearish trend."
            }
        else:
            self.ratings['Ichimoku'] = {
                'rating': 'Neutral',
                'interpretation': f"Price (${current_price}) within cloud. No clear trend."
            }
        
        # 10. Parabolic SAR
        psar_value = self.indicators['Parabolic SAR']['value']
        current_price = self.indicators['Parabolic SAR']['current_price']
        
        if psar_value < current_price:
            self.ratings['Parabolic SAR'] = {
                'rating': 'Positive',
                'interpretation': f"SAR (${psar_value}) below price. Uptrend intact."
            }
        elif psar_value > current_price:
            self.ratings['Parabolic SAR'] = {
                'rating': 'Negative',
                'interpretation': f"SAR (${psar_value}) above price. Downtrend intact."
            }
        else:
            self.ratings['Parabolic SAR'] = {
                'rating': 'Neutral',
                'interpretation': f"SAR (${psar_value}) at price. Potential trend reversal."
            }
        
        # 11. CCI
        cci_value = self.indicators['CCI']['value']
        
        if cci_value > 100:
            self.ratings['CCI'] = {
                'rating': 'Negative',
                'interpretation': f"CCI = {cci_value}. Overbought, caution advised."
            }
        elif cci_value < -100:
            self.ratings['CCI'] = {
                'rating': 'Positive',
                'interpretation': f"CCI = {cci_value}. Oversold, potential reversal up."
            }
        elif cci_value > 0:
            self.ratings['CCI'] = {
                'rating': 'Positive',
                'interpretation': f"CCI = {cci_value}. Positive momentum."
            }
        elif cci_value < 0:
            self.ratings['CCI'] = {
                'rating': 'Negative',
                'interpretation': f"CCI = {cci_value}. Negative momentum."
            }
        else:
            self.ratings['CCI'] = {
                'rating': 'Neutral',
                'interpretation': f"CCI = {cci_value}. No clear momentum."
            }
        
        # 12. Williams %R
        williams_value = self.indicators['Williams %R']['value']
        
        if williams_value > -20:
            self.ratings['Williams %R'] = {
                'rating': 'Negative',
                'interpretation': f"Williams %R = {williams_value}. Overbought, potential pullback."
            }
        elif williams_value < -80:
            self.ratings['Williams %R'] = {
                'rating': 'Positive',
                'interpretation': f"Williams %R = {williams_value}. Oversold, potential reversal up."
            }
        else:
            self.ratings['Williams %R'] = {
                'rating': 'Neutral',
                'interpretation': f"Williams %R = {williams_value}. Neither overbought nor oversold."
            }
        
        # 13. ROC
        roc_value = self.indicators['ROC']['value']
        
        if roc_value > 0:
            self.ratings['ROC'] = {
                'rating': 'Positive',
                'interpretation': f"ROC = {roc_value}%. Positive momentum supports uptrend."
            }
        elif roc_value < 0:
            self.ratings['ROC'] = {
                'rating': 'Negative',
                'interpretation': f"ROC = {roc_value}%. Negative momentum supports downtrend."
            }
        else:
            self.ratings['ROC'] = {
                'rating': 'Neutral',
                'interpretation': f"ROC = {roc_value}%. No clear momentum."
            }
        
        # 14. VWAP
        vwap_value = self.indicators['VWAP']['value']
        current_price = self.indicators['VWAP']['current_price']
        
        if current_price > vwap_value:
            self.ratings['VWAP'] = {
                'rating': 'Positive',
                'interpretation': f"Price (${current_price}) > VWAP (${vwap_value}). Bullish intraday."
            }
        elif current_price < vwap_value:
            self.ratings['VWAP'] = {
                'rating': 'Negative',
                'interpretation': f"Price (${current_price}) < VWAP (${vwap_value}). Bearish intraday."
            }
        else:
            self.ratings['VWAP'] = {
                'rating': 'Neutral',
                'interpretation': f"Price (${current_price}) ≈ VWAP (${vwap_value}). No clear intraday trend."
            }
        
        # 15. Aroon
        aroon_up = self.indicators['Aroon']['values']['up']
        aroon_down = self.indicators['Aroon']['values']['down']
        
        if aroon_up > 70 and aroon_down < 30:
            self.ratings['Aroon'] = {
                'rating': 'Positive',
                'interpretation': f"Aroon Up ({aroon_up}) >> Down ({aroon_down}). Strong uptrend."
            }
        elif aroon_down > 70 and aroon_up < 30:
            self.ratings['Aroon'] = {
                'rating': 'Negative',
                'interpretation': f"Aroon Down ({aroon_down}) >> Up ({aroon_up}). Strong downtrend."
            }
        elif aroon_up > aroon_down:
            self.ratings['Aroon'] = {
                'rating': 'Positive',
                'interpretation': f"Aroon Up ({aroon_up}) > Down ({aroon_down}). Uptrend developing."
            }
        elif aroon_down > aroon_up:
            self.ratings['Aroon'] = {
                'rating': 'Negative',
                'interpretation': f"Aroon Down ({aroon_down}) > Up ({aroon_up}). Downtrend developing."
            }
        else:
            self.ratings['Aroon'] = {
                'rating': 'Neutral',
                'interpretation': f"Aroon Up ({aroon_up}) ≈ Down ({aroon_down}). No clear trend."
            }
        
        return True
    
    def create_summary(self):
        """Create summary of all indicators"""
        if not self.ratings:
            print("No ratings available. Call interpret_indicators() first.")
            return None
        
        positive_count = sum(1 for item in self.ratings.values() if item['rating'] == 'Positive' or item['rating'] == 'Positive (caution)')
        negative_count = sum(1 for item in self.ratings.values() if item['rating'] == 'Negative' or item['rating'] == 'Negative (potential reversal)')
        neutral_count = sum(1 for item in self.ratings.values() if item['rating'] == 'Neutral')
        
        if positive_count > negative_count and positive_count > neutral_count:
            overall = "Bullish"
        elif negative_count > positive_count and negative_count > neutral_count:
            overall = "Bearish"
        else:
            overall = "Neutral"
        
        return {
            'positive': positive_count,
            'negative': negative_count,
            'neutral': neutral_count,
            'overall': overall
        }
    
    def plot_candlestick_chart(self):
        """Create an interactive candlestick chart with indicators"""
        if self.data is None or self.data.empty:
            print("No data available. Call fetch_data() first.")
            return None
        
        # Create figure with secondary y-axis
        fig = make_subplots(
            rows=2, 
            cols=1, 
            shared_xaxes=True, 
            vertical_spacing=0.02, 
            row_heights=[0.7, 0.3],
            subplot_titles=(f"{self.ticker} Stock Price", "Volume")
        )
        
        # Add candlestick chart
        fig.add_trace(
            go.Candlestick(
                x=self.data.index,
                open=self.data['Open'],
                high=self.data['High'],
                low=self.data['Low'],
                close=self.data['Close'],
                name="Price"
            ),
            row=1, col=1
        )
        
        # Add volume chart
        fig.add_trace(
            go.Bar(
                x=self.data.index,
                y=self.data['Volume'],
                name="Volume",
                marker_color='rgba(0, 0, 255, 0.5)'
            ),
            row=2, col=1
        )
        
        # Add moving averages
        fig.add_trace(
            go.Scatter(
                x=self.data.index,
                y=SMAIndicator(close=self.data['Close'], window=50).sma_indicator(),
                name="50-day SMA",
                line=dict(width=1, color='blue')
            ),
            row=1, col=1
        )
        
        fig.add_trace(
            go.Scatter(
                x=self.data.index,
                y=SMAIndicator(close=self.data['Close'], window=200).sma_indicator(),
                name="200-day SMA",
                line=dict(width=1, color='red')
            ),
            row=1, col=1
        )
        
        # Add Bollinger Bands
        bollinger = BollingerBands(close=self.data['Close'])
        fig.add_trace(
            go.Scatter(
                x=self.data.index,
                y=bollinger.bollinger_hband(),
                name="Bollinger Upper",
                line=dict(width=1, color='rgba(0, 0, 0, 0.3)')
            ),
            row=1, col=1
        )
        
        fig.add_trace(
            go.Scatter(
                x=self.data.index,
                y=bollinger.bollinger_lband(),
                name="Bollinger Lower",
                line=dict(width=1, color='rgba(0, 0, 0, 0.3)')
            ),
            row=1, col=1
        )
        
        # Update layout
        fig.update_layout(
            title=f"{self.ticker} Technical Analysis",
            xaxis_title="Date",
            yaxis_title="Price ($)",
            xaxis_rangeslider_visible=False,
            height=800,
            hovermode="x unified",
            template="plotly_white"
        )
        
        # Style candlesticks
        fig.update_layout(
            xaxis=dict(
                rangeselector=dict(
                    buttons=list([
                        dict(count=7, label="1w", step="day", stepmode="backward"),
                        dict(count=1, label="1m", step="month", stepmode="backward"),
                        dict(count=3, label="3m", step="month", stepmode="backward"),
                        dict(count=6, label="6m", step="month", stepmode="backward"),
                        dict(count=1, label="1y", step="year", stepmode="backward"),
                        dict(step="all")
                    ])
                )
            )
        )
        
        return fig
    
    def generate_html_report(self, output_file='stock_analysis_report.html'):
        """Generate an HTML report with charts and indicator analysis"""
        if not self.ratings:
            print("No ratings available. Call interpret_indicators() first.")
            return False
            
        chart = self.plot_candlestick_chart()
        if chart is None:
            return False
            
        summary = self.create_summary()
        
        # Convert the chart to HTML
        chart_html = chart.to_html(full_html=False, include_plotlyjs='cdn')
        
        # Create HTML content
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>{self.ticker} Technical Analysis Report</title>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    margin: 20px;
                    line-height: 1.6;
                }}
                h1, h2, h3 {{
                    color: #333;
                }}
                .summary {{
                    display: flex;
                    margin-bottom: 20px;
                }}
                .summary-box {{
                    border: 1px solid #ddd;
                    border-radius: 5px;
                    padding: 15px;
                    margin-right: 15px;
                    text-align: center;
                    width: 150px;
                }}
                .positive {{
                    background-color: rgba(0, 128, 0, 0.1);
                }}
                .negative {{
                    background-color: rgba(255, 0, 0, 0.1);
                }}
                .neutral {{
                    background-color: rgba(128, 128, 128, 0.1);
                }}
                .overall {{
                    font-weight: bold;
                    font-size: 1.2em;
                }}
                .indicator-grid {{
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
                    gap: 20px;
                    margin-top: 20px;
                }}
                .indicator-card {{
                    border: 1px solid #ddd;
                    border-radius: 5px;
                    padding: 15px;
                }}
                .indicator-title {{
                    font-weight: bold;
                    margin-bottom: 10px;
                }}
                .indicator-value {{
                    margin-bottom: 10px;
                    font-family: monospace;
                }}
                .indicator-interpretation {{
                    margin-bottom: 10px;
                }}
                .indicator-rating {{
                    font-weight: bold;
                }}
                .positive-rating {{
                    color: green;
                }}
                .negative-rating {{
                    color: red;
                }}
                .neutral-rating {{
                    color: gray;
                }}
            </style>
        </head>
        <body>
            <h1>{self.ticker} Technical Analysis Report</h1>
            <p>Analysis period: {self.data.index[0].strftime('%Y-%m-%d')} to {self.data.index[-1].strftime('%Y-%m-%d')}</p>
            
            <h2>Price Chart</h2>
            <div class="chart-container">
                {chart_html}
            </div>
            
            <h2>Summary</h2>
            <div class="summary">
                <div class="summary-box positive">
                    <h3>Positive</h3>
                    <div class="count">{summary['positive']}</div>
                </div>
                <div class="summary-box negative">
                    <h3>Negative</h3>
                    <div class="count">{summary['negative']}</div>
                </div>
                <div class="summary-box neutral">
                    <h3>Neutral</h3>
                    <div class="count">{summary['neutral']}</div>
                </div>
                <div class="summary-box">
                    <h3>Overall</h3>
                    <div class="overall">{summary['overall']}</div>
                </div>
            </div>
            
            <h2>Technical Indicators</h2>
            <div class="indicator-grid">
        """
        
        # Add indicator cards
        for indicator_name, rating_info in self.ratings.items():
            rating = rating_info['rating']
            interpretation = rating_info['interpretation']
            
            if "Positive" in rating:
                rating_class = "positive-rating"
            elif "Negative" in rating:
                rating_class = "negative-rating"
            else:
                rating_class = "neutral-rating"
            
            # Get indicator values
            if indicator_name in self.indicators:
                indicator_data = self.indicators[indicator_name]
                if isinstance(indicator_data, dict):
                    if 'value' in indicator_data:
                        value_html = f"<div class='indicator-value'>Value: {indicator_data['value']}</div>"
                    elif 'values' in indicator_data:
                        value_html = "<div class='indicator-value'>"
                        for key, val in indicator_data['values'].items():
                            value_html += f"{key}: {val}<br>"
                        value_html += "</div>"
                    else:
                        value_html = ""
                else:
                    value_html = ""
            else:
                value_html = ""
            
            html_content += f"""
                <div class="indicator-card">
                    <div class="indicator-title">{indicator_name}</div>
                    {value_html}
                    <div class="indicator-interpretation">{interpretation}</div>
                    <div class="indicator-rating {rating_class}">Rating: {rating}</div>
                </div>
            """
        
        html_content += """
            </div>
        </body>
        </html>
        """
        
        # Write HTML to file
        with open(output_file, 'w') as f:
            f.write(html_content)
        
        print(f"Report generated: {output_file}")
        return True


def main():
    """Main function to run the stock analysis"""
    import argparse
    
    parser = argparse.ArgumentParser(description='Stock Technical Analysis')
    parser.add_argument('ticker', type=str, help='Stock ticker symbol (e.g., AAPL)')
    parser.add_argument('--period', type=str, default='6mo', 
                        help='Period to analyze (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max)')
    parser.add_argument('--output', type=str, default='stock_analysis_report.html',
                        help='Output HTML file')
    
    args = parser.parse_args()
    
    print(f"Analyzing {args.ticker} for period {args.period}...")
    
    analyzer = StockAnalyzer(args.ticker, args.period)
    
    print("Fetching data...")
    if not analyzer.fetch_data():
        print("Failed to fetch data. Exiting.")
        return
    
    print("Calculating indicators...")
    if not analyzer.calculate_indicators():
        print("Failed to calculate indicators. Exiting.")
        return
    
    print("Interpreting indicators...")
    if not analyzer.interpret_indicators():
        print("Failed to interpret indicators. Exiting.")
        return
    
    print("Generating report...")
    if not analyzer.generate_html_report(args.output):
        print("Failed to generate report. Exiting.")
        return
    
    print(f"Analysis complete. Report saved to {args.output}")
    
    # Print summary
    summary = analyzer.create_summary()
    print("\nSummary:")
    print(f"Positive indicators: {summary['positive']}")
    print(f"Negative indicators: {summary['negative']}")
    print(f"Neutral indicators: {summary['neutral']}")
    print(f"Overall outlook: {summary['overall']}")


if __name__ == "__main__":
    main()