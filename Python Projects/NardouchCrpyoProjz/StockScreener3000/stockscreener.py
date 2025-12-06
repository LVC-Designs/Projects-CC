import pandas as pd
import numpy as np
import plotly.graph_objects as go
from plotly.subplots import make_subplots
from datetime import datetime, timedelta
import requests

class StockAnalyzer:
    def __init__(self, ticker_symbol):
        self.ticker = ticker_symbol
        self.data = None
        self.indicators = {}
        self.analysis_results = {}
        self.API_KEY = '12J9BS2A5MOPLDZ8'

    def fetch_data(self, period='1y'):
        """Fetch stock data using Alpha Vantage API"""
        try:
            print(f"Attempting to download data for {self.ticker}")
            
            url = f'https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={self.ticker}&apikey={self.API_KEY}&outputsize=full'
            response = requests.get(url)
            data = response.json()
            
            if 'Time Series (Daily)' not in data:
                raise ValueError(f"No data found for ticker {self.ticker}")
            
            df = pd.DataFrame.from_dict(data['Time Series (Daily)'], orient='index')
            df.index = pd.to_datetime(df.index)
            df.columns = ['Open', 'High', 'Low', 'Close', 'Volume']
            
            for col in df.columns:
                df[col] = pd.to_numeric(df[col].str.replace('$', '').str.replace(',', ''))
            
            df.sort_index(inplace=True)
            
            # Get last year of data using proper datetime filtering
            one_year_ago = datetime.now() - timedelta(days=365)
            self.data = df[df.index >= one_year_ago]
            
            return True
            
        except Exception as e:
            print(f"Error downloading data: {str(e)}")
            return False

    def calculate_indicators(self):
        """Calculate all technical indicators"""
        if self.data is None or self.data.empty:
            return False
            
        try:
            # Basic indicators
            # MACD
            exp1 = self.data['Close'].ewm(span=12, adjust=False).mean()
            exp2 = self.data['Close'].ewm(span=26, adjust=False).mean()
            self.indicators['MACD'] = exp1 - exp2
            self.indicators['Signal_Line'] = self.indicators['MACD'].ewm(span=9, adjust=False).mean()
            
            # RSI
            delta = self.data['Close'].diff()
            gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
            loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
            rs = gain / loss
            self.indicators['RSI'] = 100 - (100 / (1 + rs))
            
            # Bollinger Bands
            sma = self.data['Close'].rolling(window=20).mean()
            std = self.data['Close'].rolling(window=20).std()
            self.indicators['BB_Upper'] = sma + (std * 2)
            self.indicators['BB_Lower'] = sma - (std * 2)
            self.indicators['BB_Middle'] = sma
            
            # Moving Averages (20, 50, 200)
            self.indicators['MA20'] = self.data['Close'].rolling(window=20).mean()
            self.indicators['MA50'] = self.data['Close'].rolling(window=50).mean()
            self.indicators['MA200'] = self.data['Close'].rolling(window=200).mean()
            
            # ADX calculation
            high_low = self.data['High'] - self.data['Low']
            high_close = abs(self.data['High'] - self.data['Close'].shift())
            low_close = abs(self.data['Low'] - self.data['Close'].shift())
            tr = pd.concat([high_low, high_close, low_close], axis=1).max(axis=1)
            atr = tr.rolling(window=14).mean()
            
            plus_dm = self.data['High'].diff()
            minus_dm = self.data['Low'].diff()
            plus_dm[plus_dm < 0] = 0
            minus_dm[minus_dm > 0] = 0
            
            tr14 = tr.rolling(window=14).sum()
            plus_di14 = 100 * (plus_dm.rolling(window=14).sum() / tr14)
            minus_di14 = 100 * (minus_dm.rolling(window=14).sum() / tr14)
            
            self.indicators['ADX'] = 100 * abs(plus_di14 - minus_di14) / (plus_di14 + minus_di14)
            
            # Additional Indicators
            # OBV (On-Balance Volume)
            obv = [0]
            for i in range(1, len(self.data.Close)):
                if self.data.Close.iloc[i] > self.data.Close.iloc[i-1]:
                    obv.append(obv[-1] + self.data.Volume.iloc[i])
                elif self.data.Close.iloc[i] < self.data.Close.iloc[i-1]:
                    obv.append(obv[-1] - self.data.Volume.iloc[i])
                else:
                    obv.append(obv[-1])
            self.indicators['OBV'] = pd.Series(obv, index=self.data.index)
            
            # Rate of Change (ROC)
            self.indicators['ROC'] = self.data['Close'].pct_change(periods=12) * 100
            
            # Money Flow Index (MFI)
            typical_price = (self.data['High'] + self.data['Low'] + self.data['Close']) / 3
            money_flow = typical_price * self.data['Volume']
            
            positive_flow = pd.Series(0, index=self.data.index)
            negative_flow = pd.Series(0, index=self.data.index)
            
            positive_flow[typical_price > typical_price.shift(1)] = money_flow[typical_price > typical_price.shift(1)]
            negative_flow[typical_price < typical_price.shift(1)] = money_flow[typical_price < typical_price.shift(1)]
            
            positive_mf = positive_flow.rolling(window=14).sum()
            negative_mf = negative_flow.rolling(window=14).sum()
            
            self.indicators['MFI'] = 100 - (100 / (1 + positive_mf / negative_mf))
            
            # Williams %R
            highest_high = self.data['High'].rolling(window=14).max()
            lowest_low = self.data['Low'].rolling(window=14).min()
            self.indicators['Williams_R'] = -100 * (highest_high - self.data['Close']) / (highest_high - lowest_low)
            
            return True
            
        except Exception as e:
            print(f"Error calculating indicators: {str(e)}")
            return False

    def generate_analysis_report(self):
        """Generate a detailed analysis report"""
        last_close = self.data['Close'].iloc[-1]
        report = []
        
        # MACD Analysis
        macd = self.indicators['MACD'].iloc[-1]
        signal = self.indicators['Signal_Line'].iloc[-1]
        macd_diff = macd - signal
        macd_status = "Bullish" if macd_diff > 0 else "Bearish"
        report.append(f"MACD Analysis: {macd_status}. MACD ({macd:.2f}) vs Signal ({signal:.2f})")

        # RSI Analysis
        rsi = self.indicators['RSI'].iloc[-1]
        rsi_status = "Oversold" if rsi < 30 else "Overbought" if rsi > 70 else "Neutral"
        report.append(f"RSI ({rsi:.2f}): {rsi_status}")

        # Moving Averages Analysis
        ma20 = self.indicators['MA20'].iloc[-1]
        ma50 = self.indicators['MA50'].iloc[-1]
        ma200 = self.indicators['MA200'].iloc[-1]
        
        ma_status = []
        if last_close > ma20: ma_status.append("above MA20")
        if last_close > ma50: ma_status.append("above MA50")
        if last_close > ma200: ma_status.append("above MA200")
        
        ma_trend = "Bullish" if len(ma_status) >= 2 else "Bearish"
        report.append(f"Moving Averages: {ma_trend} ({', '.join(ma_status)})")

        # ADX Analysis
        adx = self.indicators['ADX'].iloc[-1]
        trend_strength = "Strong" if adx > 25 else "Weak"
        report.append(f"ADX ({adx:.2f}): {trend_strength} trend")

        # MFI Analysis
        mfi = self.indicators['MFI'].iloc[-1]
        mfi_status = "Oversold" if mfi < 20 else "Overbought" if mfi > 80 else "Neutral"
        report.append(f"Money Flow Index ({mfi:.2f}): {mfi_status}")

        # Overall Analysis
        positive_signals = sum(1 for indicator in [
            macd_diff > 0,
            30 < rsi < 70,
            len(ma_status) >= 2,
            adx > 25,
            20 < mfi < 80
        ])
        
        sentiment = "Bullish" if positive_signals >= 3 else "Bearish" if positive_signals <= 2 else "Neutral"
        report.append(f"Overall: {sentiment} ({positive_signals}/5 positive signals)")
        report.append(f"Current Price: ${last_close:.2f}")

        return " | ".join(report)

    
    def plot_chart(self, theme='dark', time_period='1y'):
        """Create an enhanced interactive chart"""
        if self.data is None or self.data.empty:
            return None
            
        try:
            fig = make_subplots(
                rows=6,
                cols=1,
                shared_xaxes=True,
                vertical_spacing=0.02,
                row_heights=[0.35, 0.15, 0.15, 0.15, 0.05, 0.15],
                subplot_titles=('Price & Indicators', 'Volume', 'MACD', 'RSI', '', 'Analysis')
            )

            # Candlestick
            fig.add_trace(
                go.Candlestick(
                    x=self.data.index,
                    open=self.data['Open'],
                    high=self.data['High'],
                    low=self.data['Low'],
                    close=self.data['Close'],
                    name='Price'
                ),
                row=1, col=1
            )

            # Moving Averages
            for ma, color in [('MA20', 'blue'), ('MA50', 'orange'), ('MA200', 'red')]:
                fig.add_trace(
                    go.Scatter(
                        x=self.data.index,
                        y=self.indicators[ma],
                        name=ma,
                        line=dict(color=color)
                    ),
                    row=1, col=1
                )

            # Volume
            fig.add_trace(
                go.Bar(
                    x=self.data.index,
                    y=self.data['Volume'],
                    name='Volume'
                ),
                row=2, col=1
            )

            # MACD
            fig.add_trace(
                go.Scatter(
                    x=self.data.index,
                    y=self.indicators['MACD'],
                    name='MACD',
                    line=dict(color='blue')
                ),
                row=3, col=1
            )
            fig.add_trace(
                go.Scatter(
                    x=self.data.index,
                    y=self.indicators['Signal_Line'],
                    name='Signal',
                    line=dict(color='orange')
                ),
                row=3, col=1
            )

            # RSI
            fig.add_trace(
                go.Scatter(
                    x=self.data.index,
                    y=self.indicators['RSI'],
                    name='RSI',
                    line=dict(color='purple')
                ),
                row=4, col=1
            )
            fig.add_hline(y=70, line_dash="dash", line_color="red", row=4, col=1)
            fig.add_hline(y=30, line_dash="dash", line_color="green", row=4, col=1)

            # Analysis Text
            analysis_text = self.generate_analysis_report()
            fig.add_annotation(
                xref="paper",
                yref="paper",
                x=0.5,
                y=0.02,
                text=analysis_text,
                showarrow=False,
                font=dict(size=12),
                align="center",
                bgcolor="rgba(0, 0, 0, 0.8)",
                bordercolor="black",
                borderwidth=1,
                borderpad=10
            )

            # Update layout
            fig.update_layout(
                title=f'{self.ticker} Technical Analysis',
                yaxis_title='Price',
                height=1000,
                showlegend=True,
                template='plotly_dark' if theme == 'dark' else 'plotly_white'
            )

            return fig
            
        except Exception as e:
            print(f"Error creating chart: {str(e)}")
            return None

def analyze_stock(ticker_symbol, theme='dark', time_period='1y'):
    """Main function to analyze a stock"""
    print(f"\nAnalyzing {ticker_symbol}...")
    
    analyzer = StockAnalyzer(ticker_symbol)
    
    if not analyzer.fetch_data():
        print(f"Failed to analyze {ticker_symbol}")
        return
    
    if not analyzer.calculate_indicators():
        print(f"Failed to calculate indicators for {ticker_symbol}")
        return
    
    fig = analyzer.plot_chart(theme=theme, time_period=time_period)
    if fig is not None:
        fig.show()
    
if __name__ == "__main__":
    try:
        analyze_stock("BB", theme='dark', time_period='1y')
    except Exception as e:
        print(f"Error during analysis: {str(e)}")

