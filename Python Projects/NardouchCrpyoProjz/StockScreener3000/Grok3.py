import warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)

import yfinance as yf
import pandas as pd
import pandas_ta as ta
import plotly.graph_objects as go
import streamlit as st
from datetime import datetime, timedelta
from plotly.subplots import make_subplots

def fetch_data(ticker):
    end_date = datetime(2025, 2, 28)
    start_date = end_date - timedelta(days=365)
    df = yf.download(ticker, start=start_date, end=end_date)
    if df.empty or len(df) < 26:  # Ensure enough data for MACD (slow=26)
        st.error(f"No sufficient data available for {ticker}. Need at least 26 days.")
        return None
    
    # Debug: Show DataFrame columns and first few rows
    st.write("DataFrame Columns:", df.columns.tolist())
    st.write("First few rows:", df.head())
    
    # Handle multi-index or tuple-based columns (extract first element)
    if isinstance(df.columns, pd.MultiIndex):
        # If multi-index, take the first level (column name)
        new_columns = [col[0] if isinstance(col, tuple) else col for col in df.columns]
    else:
        # If single index, use existing columns
        new_columns = df.columns
    
    # Normalize column names to uppercase
    df.columns = [col.upper() if isinstance(col, str) else col[0].upper() for col in new_columns]
    
    # Ensure required columns exist, otherwise raise an error
    required_columns = ['OPEN', 'HIGH', 'LOW', 'CLOSE', 'VOLUME']
    missing_cols = [col for col in required_columns if col not in df.columns]
    if missing_cols:
        st.error(f"Missing required columns: {missing_cols}")
        return None
    
    # Drop rows with any NaN in key columns
    df = df.dropna(subset=required_columns)
    if len(df) < 26:
        st.error(f"After cleaning, insufficient data for {ticker}. Need at least 26 days.")
        return None
    
    st.write("Normalized Data Info:", df.info())
    st.write("Missing values:", df.isnull().sum())
    return df

def calculate_indicators(df):
    df['SMA_50'] = ta.sma(df['CLOSE'], length=50)
    df['SMA_200'] = ta.sma(df['CLOSE'], length=200)
    df['EMA_20'] = ta.ema(df['CLOSE'], length=20)
    df['RSI'] = ta.rsi(df['CLOSE'], length=14)
    
    # Debug: Print MACD output
    macd = ta.macd(df['CLOSE'], fast=12, slow=26, signal=9)
    st.write("MACD Output:", macd)
    
    if macd is None or macd.empty:
        st.error("MACD calculation failed. Check data integrity or pandas-ta compatibility.")
        df['MACD'] = pd.Series([None] * len(df), index=df.index)
        df['MACD_Signal'] = pd.Series([None] * len(df), index=df.index)
    else:
        # Use actual keys from pandas-ta (based on debug output)
        st.write("MACD Keys:", macd.keys() if hasattr(macd, 'keys') else "No keys available")
        df['MACD'] = macd['MACD_12_26_9']  # MACD line
        df['MACD_Signal'] = macd['MACDs_12_26_9']  # Signal line (corrected key)
    
    bbands = ta.bbands(df['CLOSE'], length=20, std=2)
    df['BB_Upper'] = bbands['BBU_20_2.0'] if bbands is not None and not bbands.empty else None
    df['BB_Lower'] = bbands['BBL_20_2.0'] if bbands is not None and not bbands.empty else None
    
    stoch = ta.stoch(df['HIGH'], df['LOW'], df['CLOSE'])
    df['Stoch_K'] = stoch['STOCHk_14_3_3'] if stoch is not None and not stoch.empty else None
    
    df['ATR'] = ta.atr(df['HIGH'], df['LOW'], df['CLOSE'], length=14)
    df['OBV'] = ta.obv(df['CLOSE'], df['VOLUME'])
    
    ichimoku = ta.ichimoku(df['HIGH'], df['LOW'], df['CLOSE'])
    df['Ichimoku_Cloud'] = ichimoku[0]['ISA_9'] if ichimoku[0] is not None and not ichimoku[0].empty else None
    
    psar = ta.psar(df['HIGH'], df['LOW'], df['CLOSE'])
    df['PSAR'] = psar['PSARl_0.02_0.2'] if psar is not None and not psar.empty else None
    
    df['CCI'] = ta.cci(df['HIGH'], df['LOW'], df['CLOSE'], length=20)
    df['Williams_R'] = ta.willr(df['HIGH'], df['LOW'], df['CLOSE'], length=14)
    df['ROC'] = ta.roc(df['CLOSE'], length=10)
    df['VWAP'] = ta.vwap(df['HIGH'], df['LOW'], df['CLOSE'], df['VOLUME'])
    
    aroon = ta.aroon(df['HIGH'], df['LOW'], length=25)
    df['Aroon_Up'] = aroon['AROONU_25'] if aroon is not None and not aroon.empty else None
    df['Aroon_Down'] = aroon['AROOND_25'] if aroon is not None and not aroon.empty else None
    
    return df

def analyze_indicators(df):
    latest = df.iloc[-1]
    analysis = []
    sma_signal = "Positive" if pd.notna(latest['SMA_50']) and pd.notna(latest['SMA_200']) and latest['SMA_50'] > latest['SMA_200'] else "Negative"
    analysis.append(("SMA", f"50: {latest['SMA_50']:.2f}, 200: {latest['SMA_200']:.2f}", "Uptrend" if sma_signal == "Positive" else "Downtrend", sma_signal))
    ema_signal = "Positive" if pd.notna(latest['EMA_20']) and latest['CLOSE'] > latest['EMA_20'] else "Negative"
    analysis.append(("EMA", f"{latest['EMA_20']:.2f}", "Price above EMA" if ema_signal == "Positive" else "Price below EMA", ema_signal))
    rsi_signal = "Negative" if pd.notna(latest['RSI']) and latest['RSI'] > 70 else "Positive" if pd.notna(latest['RSI']) and latest['RSI'] < 30 else "Neutral"
    analysis.append(("RSI", f"{latest['RSI']:.2f}", "Overbought" if latest['RSI'] > 70 else "Oversold" if latest['RSI'] < 30 else "Normal", rsi_signal))
    macd_signal = "Positive" if pd.notna(latest['MACD']) and pd.notna(latest['MACD_Signal']) and latest['MACD'] > latest['MACD_Signal'] else "Negative"
    analysis.append(("MACD", f"{latest['MACD']:.2f} > {latest['MACD_Signal']:.2f}", "Bullish" if macd_signal == "Positive" else "Bearish", macd_signal))
    bb_signal = "Positive" if pd.notna(latest['BB_Upper']) and latest['CLOSE'] > latest['BB_Upper'] else "Negative" if pd.notna(latest['BB_Lower']) and latest['CLOSE'] < latest['BB_Lower'] else "Neutral"
    analysis.append(("Bollinger Bands", f"Upper: {latest['BB_Upper']:.2f}", "Overextended" if bb_signal == "Positive" else "Underextended" if bb_signal == "Negative" else "In range", bb_signal))
    stoch_signal = "Negative" if pd.notna(latest['Stoch_K']) and latest['Stoch_K'] > 80 else "Positive" if pd.notna(latest['Stoch_K']) and latest['Stoch_K'] < 20 else "Neutral"
    analysis.append(("Stochastic", f"{latest['Stoch_K']:.2f}", "Overbought" if stoch_signal == "Negative" else "Oversold" if stoch_signal == "Positive" else "Normal", stoch_signal))
    analysis.append(("ATR", f"{latest['ATR']:.2f}", "Volatility measure", "Neutral"))
    obv_signal = "Positive" if pd.notna(latest['OBV']) and latest['OBV'] > df['OBV'].iloc[-2] and latest['CLOSE'] > df['CLOSE'].iloc[-2] else "Negative"
    analysis.append(("OBV", f"{latest['OBV']:.0f}", "Volume confirms trend" if obv_signal == "Positive" else "Volume divergence", obv_signal))
    ichi_signal = "Positive" if pd.notna(latest['Ichimoku_Cloud']) and latest['CLOSE'] > latest['Ichimoku_Cloud'] else "Negative"
    analysis.append(("Ichimoku", f"Cloud: {latest['Ichimoku_Cloud']:.2f}", "Above cloud" if ichi_signal == "Positive" else "Below cloud", ichi_signal))
    psar_signal = "Positive" if pd.notna(latest['PSAR']) and latest['PSAR'] < latest['CLOSE'] else "Negative"
    analysis.append(("PSAR", f"{latest['PSAR']:.2f}", "Uptrend" if psar_signal == "Positive" else "Downtrend", psar_signal))
    cci_signal = "Negative" if pd.notna(latest['CCI']) and latest['CCI'] > 100 else "Positive" if pd.notna(latest['CCI']) and latest['CCI'] < -100 else "Neutral"
    analysis.append(("CCI", f"{latest['CCI']:.2f}", "Overbought" if cci_signal == "Negative" else "Oversold" if cci_signal == "Positive" else "Normal", cci_signal))
    willr_signal = "Negative" if pd.notna(latest['Williams_R']) and latest['Williams_R'] > -20 else "Positive" if pd.notna(latest['Williams_R']) and latest['Williams_R'] < -80 else "Neutral"
    analysis.append(("Williams %R", f"{latest['Williams_R']:.2f}", "Overbought" if willr_signal == "Negative" else "Oversold" if willr_signal == "Positive" else "Normal", willr_signal))
    roc_signal = "Positive" if pd.notna(latest['ROC']) and latest['ROC'] > 0 else "Negative"
    analysis.append(("ROC", f"{latest['ROC']:.2f}%", "Momentum up" if roc_signal == "Positive" else "Momentum down", roc_signal))
    vwap_signal = "Positive" if pd.notna(latest['VWAP']) and latest['CLOSE'] > latest['VWAP'] else "Negative"
    analysis.append(("VWAP", f"{latest['VWAP']:.2f}", "Above VWAP" if vwap_signal == "Positive" else "Below VWAP", vwap_signal))
    aroon_signal = "Positive" if pd.notna(latest['Aroon_Up']) and pd.notna(latest['Aroon_Down']) and latest['Aroon_Up'] > latest['Aroon_Down'] else "Negative"
    analysis.append(("Aroon", f"Up: {latest['Aroon_Up']:.2f}, Down: {latest['Aroon_Down']:.2f}", "Uptrend" if aroon_signal == "Positive" else "Downtrend", aroon_signal))
    return analysis

def create_chart(df):
    from plotly.subplots import make_subplots
    
    # Create figure with two rows (candlestick above, MACD below)
    fig = make_subplots(rows=2, cols=1, shared_xaxes=True, 
                        vertical_spacing=0.1,
                        subplot_titles=('Price', 'MACD'))
    
    # Candlestick chart (top subplot, row 1)
    fig.add_trace(go.Candlestick(
        x=df.index,
        open=df['OPEN'],
        high=df['HIGH'],
        low=df['LOW'],
        close=df['CLOSE'],
        increasing_line_color='green', decreasing_line_color='red',
        name='Candlestick'
    ), row=1, col=1)
    
    # SMA overlays (top subplot, row 1)
    fig.add_trace(go.Scatter(x=df.index, y=df['SMA_50'], name='SMA 50', line=dict(color='blue', dash='dash')), row=1, col=1)
    fig.add_trace(go.Scatter(x=df.index, y=df['SMA_200'], name='SMA 200', line=dict(color='orange', dash='dash')), row=1, col=1)
    
    # Bollinger Bands (top subplot, row 1, optional)
    fig.add_trace(go.Scatter(x=df.index, y=df['BB_Upper'], name='BB Upper', line=dict(color='red', dash='dash')), row=1, col=1)
    fig.add_trace(go.Scatter(x=df.index, y=df['BB_Lower'], name='BB Lower', line=dict(color='red', dash='dash')), row=1, col=1)
    
    # MACD and Signal Line (bottom subplot, row 2)
    fig.add_trace(go.Scatter(x=df.index, y=df['MACD'], name='MACD', line=dict(color='blue')), row=2, col=1)
    fig.add_trace(go.Scatter(x=df.index, y=df['MACD_Signal'], name='Signal Line', line=dict(color='orange')), row=2, col=1)
    
    # Update layout
    fig.update_layout(
        title='AAPL Technical Analysis',
        template='plotly_dark',
        height=800  # Adjust height to fit both subplots
    )
    
    return fig

def main():
    st.title("Stock Technical Analysis")
    ticker = st.text_input("Enter Stock Ticker", "GOOG").upper()
    
    df = fetch_data(ticker)
    if df is not None:
        df = calculate_indicators(df)
        analysis = analyze_indicators(df)
        
        chart = create_chart(df)
        st.plotly_chart(chart, use_container_width=True)
        
        st.subheader("Technical Indicators Analysis")
        st.table(pd.DataFrame(analysis, columns=['Indicator', 'Value', 'Inference', 'Rating']))

if __name__ == "__main__":
    main()