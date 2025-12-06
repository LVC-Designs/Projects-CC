"""
Technical Analysis API Router
Provides endpoints for calculating technical indicators
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime
import logging

from .indicators_simple import TechnicalIndicators

logger = logging.getLogger(__name__)

router = APIRouter()

class TechnicalAnalysisResponse(BaseModel):
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    timestamp: str
    symbol: str
    period: str

@router.get("/indicators/{symbol}")
async def get_technical_indicators(
    symbol: str,
    period: str = Query(default="1y", description="Time period for analysis"),
    indicators: Optional[str] = Query(default=None, description="Comma-separated list of specific indicators")
) -> TechnicalAnalysisResponse:
    """
    Get technical indicators for a symbol

    Available indicators:
    - sma_20, sma_50, sma_200: Simple Moving Averages
    - ema_20: Exponential Moving Average
    - rsi: Relative Strength Index
    - macd: MACD indicators
    - bollinger_bands: Bollinger Bands
    - stochastic: Stochastic Oscillator
    - atr: Average True Range
    - adx: Average Directional Index
    - cci: Commodity Channel Index
    - mfi: Money Flow Index
    - obv: On-Balance Volume
    - vwap: Volume Weighted Average Price
    - ichimoku: Ichimoku Cloud
    - fibonacci: Fibonacci Retracements
    - support_resistance: Support/Resistance Levels
    """
    try:
        # Validate symbol
        if not symbol or len(symbol) > 10:
            raise HTTPException(status_code=400, detail="Invalid symbol")

        # Validate period
        valid_periods = ["1d", "5d", "1mo", "3mo", "6mo", "1y", "2y", "5y", "10y", "ytd", "max"]
        if period not in valid_periods:
            raise HTTPException(status_code=400, detail=f"Invalid period. Valid periods: {valid_periods}")

        # Initialize technical analysis
        ta = TechnicalIndicators(symbol=symbol, period=period)

        if indicators:
            # Calculate specific indicators
            requested_indicators = [ind.strip() for ind in indicators.split(",")]
            result = {}

            for indicator in requested_indicators:
                if indicator in ["sma_20", "sma_50", "sma_200", "ema_20"]:
                    ma_data = ta.calculate_moving_averages()
                    if indicator in ma_data:
                        result[indicator] = ma_data[indicator]
                elif indicator == "rsi":
                    result["rsi"] = ta.calculate_rsi()
                elif indicator == "macd":
                    result["macd"] = ta.calculate_macd()
                elif indicator == "bollinger_bands":
                    result["bollinger_bands"] = ta.calculate_bollinger_bands()
                elif indicator == "stochastic":
                    result["stochastic"] = ta.calculate_stochastic()
                elif indicator == "atr":
                    result["atr"] = ta.calculate_atr()
                elif indicator == "adx":
                    result["adx"] = ta.calculate_adx()
                elif indicator == "cci":
                    result["cci"] = ta.calculate_cci()
                elif indicator == "mfi":
                    result["mfi"] = ta.calculate_mfi()
                elif indicator == "obv":
                    result["obv"] = ta.calculate_obv()
                elif indicator == "vwap":
                    result["vwap"] = ta.calculate_vwap()
                elif indicator == "ichimoku":
                    result["ichimoku"] = ta.calculate_ichimoku()
                elif indicator == "fibonacci":
                    result["fibonacci"] = ta.calculate_fibonacci_retracements()
                elif indicator == "support_resistance":
                    result["support_resistance"] = ta.detect_support_resistance()
                else:
                    logger.warning(f"Unknown indicator requested: {indicator}")

            data = result
        else:
            # Calculate all indicators
            data = ta.calculate_all_indicators()

        return TechnicalAnalysisResponse(
            success=True,
            data=data,
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper(),
            period=period
        )

    except ValueError as e:
        logger.error(f"Value error for {symbol}: {str(e)}")
        return TechnicalAnalysisResponse(
            success=False,
            error=str(e),
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper() if symbol else "",
            period=period
        )

    except Exception as e:
        logger.error(f"Error calculating technical indicators for {symbol}: {str(e)}")
        return TechnicalAnalysisResponse(
            success=False,
            error="Failed to calculate technical indicators",
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper() if symbol else "",
            period=period
        )

@router.get("/price/{symbol}")
async def get_price_data(
    symbol: str,
    period: str = Query(default="1y", description="Time period for price data")
):
    """Get basic price data for a symbol"""
    try:
        import yfinance as yf

        ticker = yf.Ticker(symbol)
        info = ticker.info
        history = ticker.history(period="1d")

        if history.empty:
            raise HTTPException(status_code=404, detail="Symbol not found")

        current_price = history['Close'].iloc[-1]
        previous_close = info.get('previousClose', current_price)
        change = current_price - previous_close
        change_percent = (change / previous_close) * 100 if previous_close != 0 else 0

        data = {
            'symbol': symbol.upper(),
            'price': current_price,
            'change': change,
            'change_percent': change_percent,
            'volume': history['Volume'].iloc[-1],
            'previous_close': previous_close,
            'open': history['Open'].iloc[-1],
            'high': history['High'].iloc[-1],
            'low': history['Low'].iloc[-1],
            'market_cap': info.get('marketCap'),
            'pe_ratio': info.get('forwardPE'),
            'avg_volume': info.get('averageVolume')
        }

        return {
            "success": True,
            "data": data,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        logger.error(f"Error getting price data for {symbol}: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get price data")

@router.get("/history/{symbol}")
async def get_historical_data(
    symbol: str,
    period: str = Query(default="1y", description="Time period for historical data"),
    interval: str = Query(default="1d", description="Data interval")
):
    """Get historical price data for charting"""
    try:
        import yfinance as yf

        ticker = yf.Ticker(symbol)
        history = ticker.history(period=period, interval=interval)

        if history.empty:
            raise HTTPException(status_code=404, detail="No historical data found")

        # Convert to list of dictionaries for easier frontend consumption
        data = []
        for index, row in history.iterrows():
            data.append({
                'date': index.strftime('%Y-%m-%d'),
                'open': row['Open'],
                'high': row['High'],
                'low': row['Low'],
                'close': row['Close'],
                'volume': row['Volume']
            })

        return {
            "success": True,
            "data": data,
            "symbol": symbol.upper(),
            "period": period,
            "interval": interval,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        logger.error(f"Error getting historical data for {symbol}: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get historical data")