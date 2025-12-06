// Market and Exchange Types
export type Market = 'NYSE' | 'NASDAQ' | 'CBOE' | 'OTC' | 'TSX' | 'TSXV' | 'TSXA'

// Price Data Types
export interface PriceData {
  symbol: string
  price: number
  change: number
  changePercent: number
  volume: number
  marketCap: number
  previousClose: number
  open: number
  high: number
  low: number
  avgVolume: number
  peRatio?: number
  timestamp: string
}

export interface HistoricalPrice {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
  adjustedClose: number
}

// Technical Analysis Types
export interface TechnicalIndicators {
  sma20: number
  sma50: number
  sma200: number
  ema20: number
  rsi: number
  macd: {
    macd: number
    signal: number
    histogram: number
  }
  bollingerBands: {
    upper: number
    middle: number
    lower: number
  }
  stochastic: {
    k: number
    d: number
  }
  atr: number
  adx: number
  cci: number
  mfi: number
  obv: number
  vwap: number
  ichimoku: {
    tenkanSen: number
    kijunSen: number
    senkouSpanA: number
    senkouSpanB: number
    chikouSpan: number
  }
  fibonacci: {
    levels: number[]
    retracements: number[]
  }
  supportResistance: {
    support: number[]
    resistance: number[]
  }
}

// Fundamental Analysis Types
export interface FundamentalMetrics {
  peRatio: number
  pegRatio: number
  pbRatio: number
  evEbitda: number
  revenueGrowth: {
    yoy: number
    qoq: number
  }
  profitMargins: {
    gross: number
    operating: number
    net: number
  }
  debtToEquity: number
  freeCashFlow: number
  roe: number
  roa: number
  currentRatio: number
  quickRatio: number
  earningsHistory: EarningsRecord[]
  sectorAverages: SectorMetrics
  insiderTrading: InsiderTrade[]
}

export interface EarningsRecord {
  date: string
  reported: number
  estimate: number
  beat: boolean
  surprise: number
}

export interface SectorMetrics {
  peRatio: number
  pbRatio: number
  revenueGrowth: number
  profitMargin: number
}

export interface InsiderTrade {
  date: string
  insider: string
  transaction: 'buy' | 'sell'
  shares: number
  value: number
}

// Sentiment Analysis Types
export interface SentimentAnalysis {
  overall: number // -1 to 1
  articles: NewsArticle[]
  trends: SentimentTrend[]
  summary: string
  keyThemes: string[]
  futureImplications: string[]
  socialSentiment: {
    reddit: number
    twitter: number
    overall: number
  }
}

export interface NewsArticle {
  title: string
  summary: string
  sentiment: number
  source: string
  publishedAt: string
  url: string
  relevance: number
}

export interface SentimentTrend {
  date: string
  sentiment: number
  volume: number
}

// Composite Scoring Types
export interface ScoreBreakdown {
  fundamental: number
  technical: number
  institutional: number
  sentiment: number
}

export interface CompositeScore {
  total: number
  breakdown: ScoreBreakdown
  historical: HistoricalScore[]
}

export interface HistoricalScore {
  date: string
  score: number
  breakdown: ScoreBreakdown
}

// Stock Analysis Types
export interface StockAnalysisData {
  symbol: string
  price: PriceData
  technicals: TechnicalIndicators
  fundamentals: FundamentalMetrics
  sentiment: SentimentAnalysis
  compositeScore: CompositeScore
  lastUpdated: string
}

// Options Types
export interface OptionChain {
  symbol: string
  expirationDates: string[]
  strikes: OptionsStrike[]
}

export interface OptionsStrike {
  strike: number
  call: OptionContract
  put: OptionContract
}

export interface OptionContract {
  symbol: string
  lastPrice: number
  bid: number
  ask: number
  volume: number
  openInterest: number
  impliedVolatility: number
  delta: number
  gamma: number
  theta: number
  vega: number
  rho: number
  timeValue: number
  intrinsicValue: number
}

export interface OptionsAnalysis {
  symbol: string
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
}

// Screener Types
export interface ScreenerFilters {
  markets: Market[]
  marketCapMin?: number
  marketCapMax?: number
  priceMin?: number
  priceMax?: number
  volumeMin?: number
  sectors?: string[]
  scoreMin?: number
  customFilters?: CustomFilter[]
}

export interface CustomFilter {
  field: string
  operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte'
  value: number
}

export interface ScreenerResult {
  symbol: string
  name: string
  market: Market
  sector: string
  price: number
  change: number
  changePercent: number
  volume: number
  marketCap: number
  score: number
  scoreBreakdown: ScoreBreakdown
  keyMetrics: {
    peRatio: number
    pbRatio: number
    revenueGrowth: number
    debtToEquity: number
  }
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  timestamp: string
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// Chart Types
export interface ChartData {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface IndicatorSeries {
  name: string
  data: { time: string; value: number }[]
  color: string
}

// UI Types
export interface ModuleCard {
  title: string
  description: string
  icon: React.ComponentType
  gradient: string
  href: string
}

export interface LoadingState {
  isLoading: boolean
  message?: string
}

export interface ErrorState {
  hasError: boolean
  message: string
  retry?: () => void
}