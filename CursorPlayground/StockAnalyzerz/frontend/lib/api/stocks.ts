import { apiClient } from './client'
import {
  StockAnalysisData,
  PriceData,
  TechnicalIndicators,
  SentimentAnalysis,
  HistoricalPrice,
  ApiResponse
} from '@/lib/types'

const PYTHON_API_BASE = process.env.NEXT_PUBLIC_PYTHON_API_URL || 'http://localhost:8000'

export const stocksApi = {
  /**
   * Get current price data for a symbol
   */
  async getPriceData(symbol: string): Promise<ApiResponse<PriceData>> {
    try {
      const response = await fetch(`${PYTHON_API_BASE}/api/technical/price/${symbol}`)
      const result = await response.json()

      // If API fails, return mock data
      if (!result.success) {
        return this.getMockPriceData(symbol)
      }

      return result
    } catch (error) {
      // Return mock data as fallback
      return this.getMockPriceData(symbol)
    }
  },

  /**
   * Generate mock price data for demo purposes
   */
  getMockPriceData(symbol: string): ApiResponse<PriceData> {
    const mockPrices: Record<string, any> = {
      'AAPL': { price: 175.43, change: 2.14, changePercent: 1.23, volume: 52840000, marketCap: 2.75e12 },
      'MSFT': { price: 338.11, change: -1.23, changePercent: -0.36, volume: 23450000, marketCap: 2.51e12 },
      'GOOGL': { price: 142.56, change: 3.21, changePercent: 2.30, volume: 31200000, marketCap: 1.78e12 },
      'AMZN': { price: 155.32, change: 1.87, changePercent: 1.22, volume: 28100000, marketCap: 1.62e12 },
      'TSLA': { price: 248.50, change: -5.23, changePercent: -2.06, volume: 45200000, marketCap: 788e9 },
      'NVDA': { price: 875.28, change: 12.45, changePercent: 1.44, volume: 31800000, marketCap: 2.16e12 },
      'META': { price: 485.22, change: 8.91, changePercent: 1.87, volume: 19200000, marketCap: 1.23e12 },
      'NFLX': { price: 598.75, change: -2.15, changePercent: -0.36, volume: 3400000, marketCap: 265e9 }
    }

    const mock = mockPrices[symbol] || { price: 100.00, change: 0.50, changePercent: 0.50, volume: 1000000, marketCap: 50e9 }

    return {
      success: true,
      data: {
        symbol,
        price: mock.price,
        change: mock.change,
        changePercent: mock.changePercent,
        volume: mock.volume,
        marketCap: mock.marketCap,
        previousClose: mock.price - mock.change,
        open: mock.price - (mock.change * 0.5),
        high: mock.price + Math.abs(mock.change * 0.8),
        low: mock.price - Math.abs(mock.change * 0.8),
        avgVolume: mock.volume * 0.85,
        peRatio: 25.4,
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    }
  },

  /**
   * Get historical price data for charting
   */
  async getHistoricalData(
    symbol: string,
    period: string = '1y',
    interval: string = '1d'
  ): Promise<ApiResponse<HistoricalPrice[]>> {
    try {
      const response = await fetch(
        `${PYTHON_API_BASE}/api/technical/history/${symbol}?period=${period}&interval=${interval}`
      )
      return await response.json()
    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch historical data',
        timestamp: new Date().toISOString()
      }
    }
  },

  /**
   * Get technical indicators for a symbol
   */
  async getTechnicalIndicators(
    symbol: string,
    period: string = '1y'
  ): Promise<ApiResponse<TechnicalIndicators>> {
    try {
      const response = await fetch(
        `${PYTHON_API_BASE}/api/technical/indicators/${symbol}?period=${period}`
      )
      const result = await response.json()

      // If API fails, return mock data
      if (!result.success) {
        return this.getMockTechnicalIndicators(symbol)
      }

      return result
    } catch (error) {
      return this.getMockTechnicalIndicators(symbol)
    }
  },

  /**
   * Generate mock technical indicators
   */
  getMockTechnicalIndicators(symbol: string): ApiResponse<TechnicalIndicators> {
    const mockPrice = this.getMockPriceData(symbol).data!.price

    return {
      success: true,
      data: {
        sma20: mockPrice * 0.98,
        sma50: mockPrice * 0.96,
        sma200: mockPrice * 0.92,
        ema20: mockPrice * 0.99,
        rsi: 65.4,
        macd: {
          macd: 1.23,
          signal: 0.98,
          histogram: 0.25
        },
        bollingerBands: {
          upper: mockPrice * 1.02,
          middle: mockPrice,
          lower: mockPrice * 0.98
        },
        stochastic: {
          k: 72.3,
          d: 68.9
        },
        atr: mockPrice * 0.02,
        adx: 28.7,
        cci: 45.2,
        mfi: 58.3,
        obv: 15420000,
        vwap: mockPrice * 1.001,
        ichimoku: {
          tenkanSen: mockPrice * 0.995,
          kijunSen: mockPrice * 0.992,
          senkouSpanA: mockPrice * 0.988,
          senkouSpanB: mockPrice * 0.985,
          chikouSpan: mockPrice * 1.002
        },
        fibonacci: {
          levels: [mockPrice * 1.05, mockPrice * 1.02, mockPrice, mockPrice * 0.98, mockPrice * 0.95],
          retracements: [mockPrice * 1.05, mockPrice * 1.02, mockPrice, mockPrice * 0.98, mockPrice * 0.95]
        },
        supportResistance: {
          support: [mockPrice * 0.95, mockPrice * 0.92, mockPrice * 0.88],
          resistance: [mockPrice * 1.05, mockPrice * 1.08, mockPrice * 1.12]
        }
      },
      timestamp: new Date().toISOString()
    }
  },

  /**
   * Get sentiment analysis for a symbol
   */
  async getSentimentAnalysis(
    symbol: string,
    days: number = 30
  ): Promise<ApiResponse<SentimentAnalysis>> {
    try {
      const response = await fetch(
        `${PYTHON_API_BASE}/api/sentiment/analyze/${symbol}?days=${days}`
      )
      const result = await response.json()

      // If API fails, return mock data
      if (!result.success) {
        return this.getMockSentimentAnalysis(symbol)
      }

      return result
    } catch (error) {
      // Return mock data as fallback
      return this.getMockSentimentAnalysis(symbol)
    }
  },

  /**
   * Generate mock sentiment analysis data
   */
  getMockSentimentAnalysis(symbol: string): ApiResponse<SentimentAnalysis> {
    const sentimentValues = [0.2, -0.1, 0.4, 0.1, -0.3, 0.3, 0.15]
    const randomSentiment = sentimentValues[Math.floor(Math.random() * sentimentValues.length)]

    return {
      success: true,
      data: {
        overall: randomSentiment,
        articles: [
          {
            title: `${symbol} shows strong quarterly performance`,
            summary: 'Analysts are optimistic about recent developments and future growth prospects',
            sentiment: 0.6,
            source: 'Financial News',
            publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            url: 'https://example.com/news/1',
            relevance: 0.9
          },
          {
            title: `Market volatility affects ${symbol} trading`,
            summary: 'Broader market concerns impact stock performance amid global uncertainty',
            sentiment: -0.2,
            source: 'Market Watch',
            publishedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
            url: 'https://example.com/news/2',
            relevance: 0.7
          }
        ],
        trends: [
          {
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            sentiment: randomSentiment - 0.1,
            volume: 850
          },
          {
            date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            sentiment: randomSentiment + 0.05,
            volume: 1200
          },
          {
            date: new Date().toISOString(),
            sentiment: randomSentiment,
            volume: 1100
          }
        ],
        summary: `Recent sentiment analysis for ${symbol} shows ${randomSentiment > 0 ? 'positive' : randomSentiment < 0 ? 'negative' : 'neutral'} market perception with moderate confidence.`,
        keyThemes: ['earnings growth', 'market expansion', 'innovation', 'technical analysis'],
        futureImplications: [
          'Potential for continued growth based on current momentum',
          'Market volatility may create short-term opportunities',
          'Technical indicators suggest stable price action'
        ],
        socialSentiment: {
          reddit: randomSentiment + 0.1,
          twitter: randomSentiment - 0.05,
          overall: randomSentiment
        }
      },
      timestamp: new Date().toISOString()
    }
  },

  /**
   * Get comprehensive stock analysis
   */
  async getStockAnalysis(symbol: string): Promise<ApiResponse<StockAnalysisData>> {
    try {
      // Fetch data from multiple endpoints in parallel
      const [priceResponse, technicalResponse, sentimentResponse] = await Promise.all([
        this.getPriceData(symbol),
        this.getTechnicalIndicators(symbol),
        this.getSentimentAnalysis(symbol)
      ])

      // Use mock data for any failed endpoints
      const priceData = priceResponse.success ? priceResponse.data! : this.getMockPriceData(symbol).data!
      const technicalData = technicalResponse.success ? technicalResponse.data! : this.getMockTechnicalIndicators(symbol).data!
      const sentimentData = sentimentResponse.success ? sentimentResponse.data! : this.getMockSentimentAnalysis(symbol).data!

      // Calculate composite score (mock implementation)
      const fundamentalScore = 65 // Mock fundamental score
      const technicalScore = this.calculateTechnicalScore(technicalData)
      const institutionalScore = 55 // Mock institutional score
      const sentimentScore = this.calculateSentimentScore(sentimentData)

      const compositeScore = {
        total: (fundamentalScore * 0.35) + (technicalScore * 0.30) + (institutionalScore * 0.20) + (sentimentScore * 0.15),
        breakdown: {
          fundamental: fundamentalScore,
          technical: technicalScore,
          institutional: institutionalScore,
          sentiment: sentimentScore
        }
      }

      const analysisData: StockAnalysisData = {
        symbol: symbol.toUpperCase(),
        price: priceData,
        technicals: technicalData,
        fundamentals: {
          // Mock fundamental data
          peRatio: 25.4,
          pegRatio: 1.2,
          pbRatio: 3.8,
          evEbitda: 15.2,
          revenueGrowth: { yoy: 12.5, qoq: 3.2 },
          profitMargins: { gross: 42.1, operating: 28.3, net: 21.7 },
          debtToEquity: 0.65,
          freeCashFlow: 5.2e9,
          roe: 18.4,
          roa: 12.1,
          currentRatio: 2.1,
          quickRatio: 1.8,
          earningsHistory: [],
          sectorAverages: { peRatio: 22.1, pbRatio: 3.2, revenueGrowth: 8.7, profitMargin: 15.2 },
          insiderTrading: []
        },
        sentiment: sentimentData,
        compositeScore,
        lastUpdated: new Date().toISOString()
      }

      return {
        success: true,
        data: analysisData,
        timestamp: new Date().toISOString()
      }

    } catch (error) {
      return {
        success: false,
        error: 'Failed to fetch stock analysis',
        timestamp: new Date().toISOString()
      }
    }
  },

  /**
   * Calculate technical score from indicators
   */
  calculateTechnicalScore(indicators: TechnicalIndicators): number {
    let score = 50 // Base score

    // RSI scoring
    if (indicators.rsi) {
      if (indicators.rsi > 30 && indicators.rsi < 70) score += 10
      else if (indicators.rsi > 70) score -= 5
      else score -= 10
    }

    // MACD scoring
    if (indicators.macd && indicators.macd.histogram > 0) {
      score += 10
    }

    // Moving average trend
    if (indicators.sma20 && indicators.sma50 && indicators.sma200) {
      if (indicators.sma20 > indicators.sma50 && indicators.sma50 > indicators.sma200) {
        score += 15 // Strong uptrend
      }
    }

    // ADX trend strength
    if (indicators.adx && indicators.adx > 25) {
      score += 10 // Strong trend
    }

    return Math.max(0, Math.min(100, score))
  },

  /**
   * Calculate sentiment score
   */
  calculateSentimentScore(sentiment: SentimentAnalysis): number {
    const overallSentiment = sentiment.overall || 0
    // Convert -1 to 1 range to 0 to 100
    return Math.max(0, Math.min(100, (overallSentiment + 1) * 50))
  }
}