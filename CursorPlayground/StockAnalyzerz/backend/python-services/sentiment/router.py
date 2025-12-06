"""
Sentiment Analysis API Router
Provides endpoints for news and social sentiment analysis
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime
import logging

from .analyzer import SentimentAnalyzer

logger = logging.getLogger(__name__)

router = APIRouter()

class SentimentResponse(BaseModel):
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    timestamp: str
    symbol: str

@router.get("/analyze/{symbol}")
async def analyze_sentiment(
    symbol: str,
    days: int = Query(default=30, description="Number of days to analyze", ge=1, le=90)
) -> SentimentResponse:
    """
    Perform comprehensive sentiment analysis for a symbol

    Returns:
    - Overall sentiment score (-1 to 1)
    - Individual article sentiments and summaries
    - Sentiment trends over time
    - Key themes and future implications
    - Social media sentiment
    """
    try:
        # Validate symbol
        if not symbol or len(symbol) > 10:
            raise HTTPException(status_code=400, detail="Invalid symbol")

        # Initialize sentiment analyzer
        analyzer = SentimentAnalyzer()

        # Perform comprehensive analysis
        analysis_result = await analyzer.comprehensive_sentiment_analysis(symbol, days)

        return SentimentResponse(
            success=True,
            data=analysis_result,
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper()
        )

    except Exception as e:
        logger.error(f"Error analyzing sentiment for {symbol}: {str(e)}")
        return SentimentResponse(
            success=False,
            error="Failed to analyze sentiment",
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper() if symbol else ""
        )

@router.get("/news/{symbol}")
async def get_news_sentiment(
    symbol: str,
    days: int = Query(default=30, description="Number of days to fetch news", ge=1, le=90),
    limit: int = Query(default=20, description="Maximum number of articles", ge=1, le=50)
) -> SentimentResponse:
    """
    Get news articles with sentiment analysis for a symbol
    """
    try:
        analyzer = SentimentAnalyzer()

        # Fetch and analyze news articles
        articles = await analyzer.fetch_news_articles(symbol, days)
        articles = articles[:limit]  # Limit results

        # Analyze sentiment for each article
        article_data = []
        for article in articles:
            sentiment = analyzer.analyze_article_sentiment(article)
            article_data.append({
                'title': article.title,
                'summary': article.content[:200] + '...' if len(article.content) > 200 else article.content,
                'sentiment': sentiment,
                'source': article.source,
                'published_at': article.published_at,
                'url': article.url,
                'relevance': getattr(article, 'relevance', 0.5)
            })

        # Calculate overall metrics
        overall_sentiment = analyzer.calculate_overall_sentiment(articles)

        data = {
            'articles': article_data,
            'overall_sentiment': overall_sentiment,
            'total_articles': len(articles)
        }

        return SentimentResponse(
            success=True,
            data=data,
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper()
        )

    except Exception as e:
        logger.error(f"Error getting news sentiment for {symbol}: {str(e)}")
        return SentimentResponse(
            success=False,
            error="Failed to get news sentiment",
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper() if symbol else ""
        )

@router.get("/social/{symbol}")
async def get_social_sentiment(symbol: str) -> SentimentResponse:
    """
    Get social media sentiment analysis for a symbol
    """
    try:
        analyzer = SentimentAnalyzer()

        # Analyze social sentiment
        social_data = analyzer.analyze_social_sentiment(symbol)

        return SentimentResponse(
            success=True,
            data=social_data,
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper()
        )

    except Exception as e:
        logger.error(f"Error getting social sentiment for {symbol}: {str(e)}")
        return SentimentResponse(
            success=False,
            error="Failed to get social sentiment",
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper() if symbol else ""
        )

@router.get("/trends/{symbol}")
async def get_sentiment_trends(
    symbol: str,
    days: int = Query(default=30, description="Number of days for trend analysis", ge=7, le=90)
) -> SentimentResponse:
    """
    Get sentiment trends over time for a symbol
    """
    try:
        analyzer = SentimentAnalyzer()

        # Fetch articles and generate trends
        articles = await analyzer.fetch_news_articles(symbol, days)
        trends = analyzer.generate_sentiment_trends(articles)

        data = {
            'trends': trends,
            'period_days': days,
            'data_points': len(trends)
        }

        return SentimentResponse(
            success=True,
            data=data,
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper()
        )

    except Exception as e:
        logger.error(f"Error getting sentiment trends for {symbol}: {str(e)}")
        return SentimentResponse(
            success=False,
            error="Failed to get sentiment trends",
            timestamp=datetime.utcnow().isoformat(),
            symbol=symbol.upper() if symbol else ""
        )

@router.post("/analyze-text")
async def analyze_text_sentiment(text: str):
    """
    Analyze sentiment of arbitrary text
    """
    try:
        analyzer = SentimentAnalyzer()

        # Create a mock article for analysis
        from .analyzer import NewsArticle
        article = NewsArticle(
            title="",
            content=text,
            source="user_input",
            published_at=datetime.utcnow().isoformat()
        )

        sentiment = analyzer.analyze_article_sentiment(article)

        data = {
            'sentiment': sentiment,
            'text_length': len(text),
            'relevance': getattr(article, 'relevance', 0.0)
        }

        return {
            "success": True,
            "data": data,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        logger.error(f"Error analyzing text sentiment: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to analyze text sentiment")