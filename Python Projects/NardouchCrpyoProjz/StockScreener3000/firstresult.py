import yfinance as yf
import pandas as pd
import numpy as np
import plotly.graph_objects as go
from plotly.subplots import make_subplots
from datetime import datetime, timedelta

class StockAnalyzer:
    def __init__(self, ticker_symbol):
        self.ticker = ticker_symbol
        self.data = None
        self.indicators = {}
        self.analysis_results = {}
        
    def fetch_data(self, period='1y'):
        """Fetch stock data using yfinance"""
        stock = yf.Ticker(self.ticker)
        self.data = stock.history(period=period)
        return self.data
        
    def calculate_indicators(self):
        """Calculate all technical indicators"""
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
        
        # Additional indicators will be implemented here...
        
    def analyze_signals(self):
        """Analyze current signals from all indicators"""
        current_price = self.data['Close'].iloc[-1]
        
        # MACD Analysis
        macd_signal = 'Positive' if self.indicators['MACD'].iloc[-1] > self.indicators['Signal_Line'].iloc[-1] else 'Negative'
        
        # RSI Analysis
        rsi_value = self.indicators['RSI'].iloc[-1]
        rsi_signal = 'Neutral'
        if rsi_value > 70:
            rsi_signal = 'Negative (Overbought)'
        elif rsi_value < 30:
            rsi_signal = 'Positive (Oversold)'
            
        # Bollinger Bands Analysis
        bb_position = 'Neutral'
        if current_price > self.indicators['BB_Upper'].iloc[-1]:
            bb_position = 'Negative (Overbought)'
        elif current_price < self.indicators['BB_Lower'].iloc[-1]:
            bb_position = 'Positive (Oversold)'
            
        self.analysis_results = {
            'MACD': macd_signal,
            'RSI': rsi_signal,
            'Bollinger Bands': bb_position,
            # Additional indicator analyses will be added here...
        }
        
    def plot_chart(self):
        """Create interactive chart with indicators"""
        fig = make_subplots(rows=2, cols=1, shared_xaxes=True, 
                           vertical_spacing=0.03, row_heights=[0.7, 0.3])
        
        # Candlestick chart
        fig.add_trace(go.Candlestick(x=self.data.index,
                                    open=self.data['Open'],
                                    high=self.data['High'],
                                    low=self.data['Low'],
                                    close=self.data['Close'],
                                    name='Candlestick'), row=1, col=1)
        
        # Bollinger Bands
        fig.add_trace(go.Scatter(x=self.data.index, y=self.indicators['BB_Upper'],
                                name='BB Upper', line=dict(color='gray', dash='dash')), row=1, col=1)
        fig.add_trace(go.Scatter(x=self.data.index, y=self.indicators['BB_Lower'],
                                name='BB Lower', line=dict(color='gray', dash='dash')), row=1, col=1)
        
        # MACD
        fig.add_trace(go.Scatter(x=self.data.index, y=self.indicators['MACD'],
                                name='MACD', line=dict(color='blue')), row=2, col=1)
        fig.add_trace(go.Scatter(x=self.data.index, y=self.indicators['Signal_Line'],
                                name='Signal Line', line=dict(color='orange')), row=2, col=1)
        
        # Update layout
        fig.update_layout(
            title=f'{self.ticker} Technical Analysis',
            yaxis_title='Price',
            yaxis2_title='MACD',
            xaxis_rangeslider_visible=False
        )
        
        return fig

def analyze_stock(ticker_symbol):
    """Main function to analyze a stock"""
    analyzer = StockAnalyzer(ticker_symbol)
    analyzer.fetch_data()
    analyzer.calculate_indicators()
    analyzer.analyze_signals()
    
    # Create and show chart
    fig = analyzer.plot_chart()
    fig.show()
    
    # Print analysis results
    print(f"\nTechnical Analysis Results for {ticker_symbol}:")
    for indicator, signal in analyzer.analysis_results.items():
        print(f"{indicator}: {signal}")

# Usage example
if __name__ == "__main__":
    analyze_stock("AAPL")  # Replace with any ticker symbol