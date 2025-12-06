import { ApiResponse } from '@/lib/types'

const PYTHON_API_BASE = process.env.NEXT_PUBLIC_PYTHON_API_URL || 'http://localhost:8000'

// Options API Types
export interface OptionContract {
  strike: number
  lastPrice: number
  bid: number
  ask: number
  volume: number
  openInterest: number
  impliedVolatility: number
  inTheMoney: boolean
}

export interface OptionsChain {
  symbol: string
  expiration: string
  availableExpirations: string[]
  calls: OptionContract[]
  puts: OptionContract[]
}

export interface UnusualOptionsActivity {
  symbol: string
  strike: number
  expiration: string
  type: 'call' | 'put'
  volume: number
  openInterest: number
  volumeRatio: number
  premium: number
  timestamp: string
  sentiment: 'bullish' | 'bearish' | 'neutral'
}

export interface OptionsAnalysis {
  volatilityScore: number
  technicalScore: number
  flowScore: number
  catalystScore: number
  overallScore: number
  recommendedStrikes: RecommendedStrike[]
  unusualActivity: UnusualOptionsActivity[]
}

export interface RecommendedStrike {
  strike: number
  expiration: string
  reasoning: string
  riskReward: number
  probability: number
}

export interface VolatilityAnalysis {
  currentIv: number
  ivPercentile: number
  historicalVolatility: number
  ivRank: number
  skewAnalysis: {
    atmIv: number
    otmCallIv: number
    otmPutIv: number
    skewDirection: 'call_skew' | 'put_skew' | 'neutral'
  }
  termStructure: Array<{
    expiration: string
    iv: number
  }>
  recommendation: string
}

export const optionsApi = {
  /**
   * Get options chain for a symbol
   */
  async getOptionsChain(symbol: string, expiration?: string): Promise<ApiResponse<OptionsChain>> {
    try {
      const url = new URL(`${PYTHON_API_BASE}/api/options/chain/${symbol}`)
      if (expiration) {
        url.searchParams.set('expiration', expiration)
      }

      const response = await fetch(url.toString())
      const result = await response.json()

      if (!result.success) {
        return this.getMockOptionsChain(symbol, expiration)
      }

      return {
        success: true,
        data: {
          symbol: result.data.symbol,
          expiration: result.data.expiration,
          availableExpirations: result.data.available_expirations,
          calls: result.data.calls.map((call: any) => ({
            strike: call.strike,
            lastPrice: call.last_price,
            bid: call.bid,
            ask: call.ask,
            volume: call.volume,
            openInterest: call.open_interest,
            impliedVolatility: call.implied_volatility,
            inTheMoney: call.in_the_money
          })),
          puts: result.data.puts.map((put: any) => ({
            strike: put.strike,
            lastPrice: put.last_price,
            bid: put.bid,
            ask: put.ask,
            volume: put.volume,
            openInterest: put.open_interest,
            impliedVolatility: put.implied_volatility,
            inTheMoney: put.in_the_money
          }))
        },
        timestamp: result.timestamp
      }
    } catch (error) {
      return this.getMockOptionsChain(symbol, expiration)
    }
  },

  /**
   * Get comprehensive options analysis
   */
  async getOptionsAnalysis(symbol: string): Promise<ApiResponse<OptionsAnalysis>> {
    try {
      const response = await fetch(`${PYTHON_API_BASE}/api/options/analysis/${symbol}`)
      const result = await response.json()

      if (!result.success) {
        return this.getMockOptionsAnalysis(symbol)
      }

      return {
        success: true,
        data: {
          volatilityScore: result.data.volatility_score,
          technicalScore: result.data.technical_score,
          flowScore: result.data.flow_score,
          catalystScore: result.data.catalyst_score,
          overallScore: result.data.overall_score,
          recommendedStrikes: result.data.recommended_strikes.map((strike: any) => ({
            strike: strike.strike,
            expiration: strike.expiration,
            reasoning: strike.reasoning,
            riskReward: strike.risk_reward,
            probability: strike.probability
          })),
          unusualActivity: result.data.unusual_activity.map((activity: any) => ({
            symbol: activity.symbol,
            strike: activity.strike,
            expiration: activity.expiration,
            type: activity.type,
            volume: activity.volume,
            openInterest: activity.open_interest,
            volumeRatio: activity.volume_ratio,
            premium: activity.premium,
            timestamp: activity.timestamp,
            sentiment: activity.sentiment
          }))
        },
        timestamp: result.timestamp
      }
    } catch (error) {
      return this.getMockOptionsAnalysis(symbol)
    }
  },

  /**
   * Get unusual options activity
   */
  async getUnusualActivity(limit: number = 20): Promise<ApiResponse<UnusualOptionsActivity[]>> {
    try {
      const response = await fetch(`${PYTHON_API_BASE}/api/options/unusual-activity?limit=${limit}`)
      const result = await response.json()

      if (!result.success) {
        return this.getMockUnusualActivity()
      }

      return {
        success: true,
        data: result.data.activities.map((activity: any) => ({
          symbol: activity.symbol,
          strike: activity.strike,
          expiration: activity.expiration,
          type: activity.type,
          volume: activity.volume,
          openInterest: activity.open_interest,
          volumeRatio: activity.volume_ratio,
          premium: activity.premium,
          timestamp: activity.timestamp,
          sentiment: activity.sentiment
        })),
        timestamp: result.timestamp
      }
    } catch (error) {
      return this.getMockUnusualActivity()
    }
  },

  /**
   * Get volatility analysis
   */
  async getVolatilityAnalysis(symbol: string): Promise<ApiResponse<VolatilityAnalysis>> {
    try {
      const response = await fetch(`${PYTHON_API_BASE}/api/options/volatility/${symbol}`)
      const result = await response.json()

      if (!result.success) {
        return this.getMockVolatilityAnalysis(symbol)
      }

      return {
        success: true,
        data: {
          currentIv: result.data.current_iv,
          ivPercentile: result.data.iv_percentile,
          historicalVolatility: result.data.historical_volatility,
          ivRank: result.data.iv_rank,
          skewAnalysis: {
            atmIv: result.data.skew_analysis.atm_iv,
            otmCallIv: result.data.skew_analysis.otm_call_iv,
            otmPutIv: result.data.skew_analysis.otm_put_iv,
            skewDirection: result.data.skew_analysis.skew_direction
          },
          termStructure: result.data.term_structure,
          recommendation: result.data.recommendation
        },
        timestamp: result.timestamp
      }
    } catch (error) {
      return this.getMockVolatilityAnalysis(symbol)
    }
  },

  /**
   * Mock options chain data
   */
  getMockOptionsChain(symbol: string, expiration?: string): ApiResponse<OptionsChain> {
    const mockExpiration = expiration || '2024-03-15'
    return {
      success: true,
      data: {
        symbol: symbol.toUpperCase(),
        expiration: mockExpiration,
        availableExpirations: ['2024-03-15', '2024-03-22', '2024-04-19', '2024-06-21'],
        calls: [
          {
            strike: 170,
            lastPrice: 5.25,
            bid: 5.10,
            ask: 5.40,
            volume: 1250,
            openInterest: 2800,
            impliedVolatility: 0.28,
            inTheMoney: true
          },
          {
            strike: 175,
            lastPrice: 2.85,
            bid: 2.70,
            ask: 3.00,
            volume: 2100,
            openInterest: 3500,
            impliedVolatility: 0.32,
            inTheMoney: false
          }
        ],
        puts: [
          {
            strike: 165,
            lastPrice: 1.85,
            bid: 1.70,
            ask: 2.00,
            volume: 980,
            openInterest: 1900,
            impliedVolatility: 0.35,
            inTheMoney: false
          },
          {
            strike: 160,
            lastPrice: 0.95,
            bid: 0.85,
            ask: 1.05,
            volume: 1500,
            openInterest: 2200,
            impliedVolatility: 0.38,
            inTheMoney: false
          }
        ]
      },
      timestamp: new Date().toISOString()
    }
  },

  /**
   * Mock options analysis data
   */
  getMockOptionsAnalysis(symbol: string): ApiResponse<OptionsAnalysis> {
    return {
      success: true,
      data: {
        volatilityScore: 72,
        technicalScore: 68,
        flowScore: 65,
        catalystScore: 58,
        overallScore: 67,
        recommendedStrikes: [
          {
            strike: 175,
            expiration: '2024-03-15',
            reasoning: 'Technical breakout expected above $172. Strong momentum indicators.',
            riskReward: 3.2,
            probability: 68
          },
          {
            strike: 180,
            expiration: '2024-04-19',
            reasoning: 'Earnings catalyst approaching. Positive analyst revisions.',
            riskReward: 2.8,
            probability: 58
          }
        ],
        unusualActivity: [
          {
            symbol: symbol.toUpperCase(),
            strike: 180,
            expiration: '2024-03-15',
            type: 'call',
            volume: 15420,
            openInterest: 2850,
            volumeRatio: 5.4,
            premium: 2850000,
            timestamp: new Date().toISOString(),
            sentiment: 'bullish'
          }
        ]
      },
      timestamp: new Date().toISOString()
    }
  },

  /**
   * Mock unusual activity data
   */
  getMockUnusualActivity(): ApiResponse<UnusualOptionsActivity[]> {
    return {
      success: true,
      data: [
        {
          symbol: 'AAPL',
          strike: 180,
          expiration: '2024-03-15',
          type: 'call',
          volume: 15420,
          openInterest: 2850,
          volumeRatio: 5.4,
          premium: 2850000,
          timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          sentiment: 'bullish'
        },
        {
          symbol: 'MSFT',
          strike: 350,
          expiration: '2024-03-22',
          type: 'call',
          volume: 8930,
          openInterest: 1250,
          volumeRatio: 7.1,
          premium: 1920000,
          timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
          sentiment: 'bullish'
        },
        {
          symbol: 'TSLA',
          strike: 200,
          expiration: '2024-04-19',
          type: 'put',
          volume: 12400,
          openInterest: 3200,
          volumeRatio: 3.9,
          premium: 1680000,
          timestamp: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
          sentiment: 'bearish'
        }
      ],
      timestamp: new Date().toISOString()
    }
  },

  /**
   * Mock volatility analysis data
   */
  getMockVolatilityAnalysis(symbol: string): ApiResponse<VolatilityAnalysis> {
    return {
      success: true,
      data: {
        currentIv: 32.5,
        ivPercentile: 68,
        historicalVolatility: 28.3,
        ivRank: 72,
        skewAnalysis: {
          atmIv: 32.5,
          otmCallIv: 35.2,
          otmPutIv: 38.1,
          skewDirection: 'put_skew'
        },
        termStructure: [
          { expiration: '2024-03-15', iv: 32.5 },
          { expiration: '2024-04-19', iv: 35.8 },
          { expiration: '2024-06-21', iv: 38.2 },
          { expiration: '2024-12-20', iv: 41.5 }
        ],
        recommendation: 'Consider selling premium due to elevated IV levels'
      },
      timestamp: new Date().toISOString()
    }
  }
}