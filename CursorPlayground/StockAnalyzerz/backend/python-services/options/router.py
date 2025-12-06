"""
Options Analysis API Router
Provides endpoints for options analysis and unusual activity detection
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime, timedelta
import logging
import yfinance as yf
import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)

router = APIRouter()

class OptionsResponse(BaseModel):
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    timestamp: str
    symbol: str

@router.get("/chain/{symbol}")
async def get_options_chain(
    symbol: str,
    expiration: Optional[str] = Query(default=None, description="Specific expiration date (YYYY-MM-DD)")
) -> OptionsResponse:
    """
    Get options chain data for a symbol
    """
    try:
        ticker = yf.Ticker(symbol)

        # Get available expiration dates
        expirations = ticker.options

        if not expirations:
            raise HTTPException(status_code=404, detail="No options data available")

        # Use specified expiration or nearest one
        if expiration and expiration in expirations:
            target_exp = expiration
        else:
            target_exp = expirations[0]  # Nearest expiration

        # Get options chain for the target expiration
        opt_chain = ticker.option_chain(target_exp)
        calls = opt_chain.calls
        puts = opt_chain.puts

        # Process calls data
        calls_data = []
        for _, row in calls.iterrows():
            calls_data.append({
                'strike': row['strike'],
                'last_price': row['lastPrice'],
                'bid': row['bid'],
                'ask': row['ask'],
                'volume': row['volume'],
                'open_interest': row['openInterest'],
                'implied_volatility': row['impliedVolatility'],
                'in_the_money': row['inTheMoney']
            })

        # Process puts data
        puts_data = []
        for _, row in puts.iterrows():
            puts_data.append({
                'strike': row['strike'],
                'last_price': row['lastPrice'],
                'bid': row['bid'],
                'ask': row['ask'],
                'volume': row['volume'],
                'open_interest': row['openInterest'],
                'implied_volatility': row['impliedVolatility'],
                'in_the_money': row['inTheMoney']
            })

        data = {
            'symbol': symbol.upper(),
            'expiration': target_exp,
            'available_expirations': list(expirations),
            'calls': calls_data,
            'puts': puts_data
        }

        return OptionsResponse(
            success=True,
            data=data,
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper()
        )

    except Exception as e:
        logger.error(f"Error getting options chain for {symbol}: {str(e)}")
        return OptionsResponse(
            success=False,
            error="Failed to get options chain",
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper() if symbol else ""
        )

@router.get("/analysis/{symbol}")
async def analyze_options(symbol: str) -> OptionsResponse:
    """
    Perform comprehensive options analysis
    """
    try:
        # Mock options analysis for now
        # In production, this would calculate:
        # - Volatility analysis
        # - Technical setup
        # - Options flow detection
        # - Fundamental catalysts

        analysis_data = {
            'volatility_score': np.random.uniform(40, 90),
            'technical_score': np.random.uniform(30, 85),
            'flow_score': np.random.uniform(25, 80),
            'catalyst_score': np.random.uniform(35, 75),
            'overall_score': 0,
            'recommended_strikes': [
                {
                    'strike': 150.0,
                    'expiration': '2024-03-15',
                    'reasoning': 'Technical breakout expected above $148',
                    'risk_reward': 3.2,
                    'probability': 65
                },
                {
                    'strike': 155.0,
                    'expiration': '2024-03-15',
                    'reasoning': 'Strong resistance at $155, good upside target',
                    'risk_reward': 4.1,
                    'probability': 45
                }
            ],
            'unusual_activity': [
                {
                    'strike': 160.0,
                    'expiration': '2024-03-15',
                    'type': 'call',
                    'volume': 5420,
                    'open_interest': 1250,
                    'volume_ratio': 4.3,
                    'premium': 1250000,
                    'timestamp': datetime.utcnow().isoformat()
                }
            ]
        }

        # Calculate overall score
        scores = [
            analysis_data['volatility_score'] * 0.35,
            analysis_data['technical_score'] * 0.30,
            analysis_data['flow_score'] * 0.20,
            analysis_data['catalyst_score'] * 0.15
        ]
        analysis_data['overall_score'] = sum(scores)

        return OptionsResponse(
            success=True,
            data=analysis_data,
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper()
        )

    except Exception as e:
        logger.error(f"Error analyzing options for {symbol}: {str(e)}")
        return OptionsResponse(
            success=False,
            error="Failed to analyze options",
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper() if symbol else ""
        )

@router.get("/unusual-activity")
async def get_unusual_options_activity(
    limit: int = Query(default=50, description="Maximum number of results", ge=1, le=100)
):
    """
    Get unusual options activity across the market
    """
    try:
        # Mock unusual activity data
        # In production, this would scan for:
        # - High volume relative to open interest
        # - Large block trades
        # - Unusual implied volatility spikes

        unusual_activities = []
        symbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA', 'META', 'NFLX']

        for i, symbol in enumerate(symbols[:limit//len(symbols)]):
            for j in range(2):  # 2 activities per symbol
                unusual_activities.append({
                    'symbol': symbol,
                    'strike': np.random.uniform(100, 300),
                    'expiration': (datetime.now() + timedelta(days=np.random.randint(7, 45))).strftime('%Y-%m-%d'),
                    'type': np.random.choice(['call', 'put']),
                    'volume': np.random.randint(1000, 10000),
                    'open_interest': np.random.randint(100, 2000),
                    'volume_ratio': np.random.uniform(2.0, 8.0),
                    'premium': np.random.randint(50000, 2000000),
                    'timestamp': (datetime.utcnow() - timedelta(hours=np.random.randint(1, 12))).isoformat(),
                    'sentiment': np.random.choice(['bullish', 'bearish', 'neutral'])
                })

        # Sort by volume ratio (most unusual first)
        unusual_activities = sorted(unusual_activities, key=lambda x: x['volume_ratio'], reverse=True)

        data = {
            'activities': unusual_activities[:limit],
            'total_count': len(unusual_activities),
            'last_updated': datetime.utcnow().isoformat()
        }

        return {
            "success": True,
            "data": data,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        logger.error(f"Error getting unusual options activity: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get unusual activity")

@router.get("/volatility/{symbol}")
async def get_volatility_analysis(symbol: str) -> OptionsResponse:
    """
    Get detailed volatility analysis for options
    """
    try:
        # Mock volatility analysis
        # In production, this would calculate:
        # - Implied volatility percentile
        # - IV vs Historical volatility
        # - Volatility skew
        # - Term structure

        volatility_data = {
            'current_iv': np.random.uniform(20, 80),
            'iv_percentile': np.random.uniform(10, 90),
            'historical_volatility': np.random.uniform(15, 70),
            'iv_rank': np.random.uniform(0, 100),
            'skew_analysis': {
                'atm_iv': np.random.uniform(25, 60),
                'otm_call_iv': np.random.uniform(30, 70),
                'otm_put_iv': np.random.uniform(35, 75),
                'skew_direction': np.random.choice(['call_skew', 'put_skew', 'neutral'])
            },
            'term_structure': [
                {'expiration': '2024-03-15', 'iv': np.random.uniform(25, 50)},
                {'expiration': '2024-04-19', 'iv': np.random.uniform(30, 55)},
                {'expiration': '2024-06-21', 'iv': np.random.uniform(35, 60)},
                {'expiration': '2024-12-20', 'iv': np.random.uniform(40, 65)}
            ],
            'recommendation': 'Consider selling premium due to elevated IV levels'
        }

        return OptionsResponse(
            success=True,
            data=volatility_data,
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper()
        )

    except Exception as e:
        logger.error(f"Error getting volatility analysis for {symbol}: {str(e)}")
        return OptionsResponse(
            success=False,
            error="Failed to get volatility analysis",
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper() if symbol else ""
        )