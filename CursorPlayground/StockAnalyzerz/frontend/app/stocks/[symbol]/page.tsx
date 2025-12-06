'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft, RefreshCw, TrendingUp, TrendingDown, Activity } from 'lucide-react'
import Link from 'next/link'
import { stocksApi } from '@/lib/api/stocks'
import { StockAnalysisData } from '@/lib/types'
import { formatCurrency, formatPercent, getPriceChangeColor, getScoreColor, cn } from '@/lib/utils'

export default function StockAnalysisPage() {
  const params = useParams()
  const symbol = params.symbol as string

  const [analysisData, setAnalysisData] = useState<StockAnalysisData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (symbol) {
      fetchAnalysisData()
    }
  }, [symbol])

  const fetchAnalysisData = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await stocksApi.getStockAnalysis(symbol)

      if (response.success && response.data) {
        setAnalysisData(response.data)
      } else {
        setError(response.error || 'Failed to fetch analysis data')
      }
    } catch (err) {
      setError('An unexpected error occurred')
      console.error('Error fetching analysis:', err)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <div className="text-lg font-medium">Analyzing {symbol}...</div>
            <div className="text-sm text-muted-foreground mt-2">
              Fetching technical indicators, fundamental data, and sentiment analysis
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !analysisData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="p-8 rounded-xl border border-border bg-card/30">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold mb-2">Analysis Failed</h2>
            <p className="text-muted-foreground mb-6">
              {error || 'Unable to fetch analysis data for this symbol'}
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={fetchAnalysisData}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Try Again
              </button>
              <Link
                href="/stocks"
                className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-card/50 transition-colors"
              >
                Back to Search
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const { price, fundamentals, sentiment, compositeScore } = analysisData

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link
            href="/stocks"
            className="p-2 rounded-lg border border-border hover:bg-card/50 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{symbol}</h1>
            <div className="text-sm text-muted-foreground">
              Last updated: {new Date(analysisData.lastUpdated).toLocaleString()}
            </div>
          </div>
        </div>
        <button
          onClick={fetchAnalysisData}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Price Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="col-span-1 md:col-span-2 p-6 rounded-xl border border-border bg-card/30">
          <div className="text-sm text-muted-foreground mb-1">Current Price</div>
          <div className="text-3xl font-bold mb-2">{formatCurrency(price.price)}</div>
          <div className={cn('flex items-center gap-2', getPriceChangeColor(price.change))}>
            {price.change >= 0 ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <TrendingDown className="h-4 w-4" />
            )}
            <span className="font-medium">
              {price.change >= 0 ? '+' : ''}{formatCurrency(price.change)} (
              {price.changePercent >= 0 ? '+' : ''}{formatPercent(price.changePercent)})
            </span>
          </div>
        </div>

        <div className="p-6 rounded-xl border border-border bg-card/30">
          <div className="text-sm text-muted-foreground mb-1">Volume</div>
          <div className="text-xl font-bold">{price.volume?.toLocaleString() || 'N/A'}</div>
          <div className="text-sm text-muted-foreground">
            Avg: {price.avgVolume?.toLocaleString() || 'N/A'}
          </div>
        </div>

        <div className="p-6 rounded-xl border border-border bg-card/30">
          <div className="text-sm text-muted-foreground mb-1">Market Cap</div>
          <div className="text-xl font-bold">
            {price.marketCap ? `$${(price.marketCap / 1e9).toFixed(1)}B` : 'N/A'}
          </div>
          <div className="text-sm text-muted-foreground">
            P/E: {price.peRatio?.toFixed(1) || 'N/A'}
          </div>
        </div>
      </div>

      {/* Composite Score */}
      <div className="mb-8">
        <div className="p-6 rounded-xl border border-border bg-card/30">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Composite Score</h2>
            <div className={cn('text-2xl font-bold', getScoreColor(compositeScore.total))}>
              {compositeScore.total.toFixed(0)}/100
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 rounded-lg bg-background/50">
              <div className="text-sm text-muted-foreground mb-1">Fundamental</div>
              <div className={cn('text-lg font-bold', getScoreColor(compositeScore.breakdown.fundamental))}>
                {compositeScore.breakdown.fundamental.toFixed(0)}
              </div>
              <div className="text-xs text-muted-foreground">35% weight</div>
            </div>

            <div className="text-center p-3 rounded-lg bg-background/50">
              <div className="text-sm text-muted-foreground mb-1">Technical</div>
              <div className={cn('text-lg font-bold', getScoreColor(compositeScore.breakdown.technical))}>
                {compositeScore.breakdown.technical.toFixed(0)}
              </div>
              <div className="text-xs text-muted-foreground">30% weight</div>
            </div>

            <div className="text-center p-3 rounded-lg bg-background/50">
              <div className="text-sm text-muted-foreground mb-1">Institutional</div>
              <div className={cn('text-lg font-bold', getScoreColor(compositeScore.breakdown.institutional))}>
                {compositeScore.breakdown.institutional.toFixed(0)}
              </div>
              <div className="text-xs text-muted-foreground">20% weight</div>
            </div>

            <div className="text-center p-3 rounded-lg bg-background/50">
              <div className="text-sm text-muted-foreground mb-1">Sentiment</div>
              <div className={cn('text-lg font-bold', getScoreColor(compositeScore.breakdown.sentiment))}>
                {compositeScore.breakdown.sentiment.toFixed(0)}
              </div>
              <div className="text-xs text-muted-foreground">15% weight</div>
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Fundamental Analysis */}
        <div className="p-6 rounded-xl border border-border bg-card/30">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-500" />
            Fundamental Analysis
          </h3>

          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground">P/E Ratio</span>
              <span className="font-medium">{fundamentals.peRatio.toFixed(1)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground">PEG Ratio</span>
              <span className="font-medium">{fundamentals.pegRatio.toFixed(1)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground">Revenue Growth (YoY)</span>
              <span className={cn('font-medium', fundamentals.revenueGrowth.yoy > 0 ? 'text-bull' : 'text-bear')}>
                {fundamentals.revenueGrowth.yoy > 0 ? '+' : ''}{fundamentals.revenueGrowth.yoy.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground">Debt to Equity</span>
              <span className="font-medium">{fundamentals.debtToEquity.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-muted-foreground">ROE</span>
              <span className="font-medium">{fundamentals.roe.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Sentiment Analysis */}
        <div className="p-6 rounded-xl border border-border bg-card/30">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-purple-500" />
            Sentiment Analysis
          </h3>

          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-muted-foreground">Overall Sentiment</span>
              <span className={cn('font-bold', sentiment.overall > 0 ? 'text-bull' : sentiment.overall < 0 ? 'text-bear' : 'text-neutral')}>
                {sentiment.overall > 0 ? 'Positive' : sentiment.overall < 0 ? 'Negative' : 'Neutral'}
              </span>
            </div>
            <div className="w-full bg-border rounded-full h-2">
              <div
                className={cn('h-2 rounded-full', sentiment.overall > 0 ? 'bg-bull' : sentiment.overall < 0 ? 'bg-bear' : 'bg-neutral')}
                style={{ width: `${Math.abs(sentiment.overall) * 50 + 50}%` }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm">
              <span className="text-muted-foreground">Recent Articles: </span>
              <span className="font-medium">{sentiment.articles?.length || 0}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Key Themes: </span>
              <span className="font-medium">
                {sentiment.keyThemes?.slice(0, 2).join(', ') || 'Loading...'}
              </span>
            </div>
          </div>

          {sentiment.summary && (
            <div className="mt-4 p-3 rounded-lg bg-background/50">
              <div className="text-sm text-muted-foreground">{sentiment.summary}</div>
            </div>
          )}
        </div>
      </div>

      {/* Coming Soon Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="p-6 rounded-xl border border-dashed border-border bg-card/10">
          <h3 className="text-lg font-bold mb-2">Technical Indicators</h3>
          <p className="text-muted-foreground text-sm mb-4">
            Interactive charts with 15+ technical indicators including RSI, MACD, Bollinger Bands, and more.
          </p>
          <div className="text-xs text-muted-foreground">Coming in next update</div>
        </div>

        <div className="p-6 rounded-xl border border-dashed border-border bg-card/10">
          <h3 className="text-lg font-bold mb-2">Advanced Analytics</h3>
          <p className="text-muted-foreground text-sm mb-4">
            Institutional holdings, earnings forecasts, analyst recommendations, and insider trading activity.
          </p>
          <div className="text-xs text-muted-foreground">Coming in next update</div>
        </div>
      </div>
    </div>
  )
}