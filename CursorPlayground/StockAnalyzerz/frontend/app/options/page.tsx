'use client'

import { useState, useEffect } from 'react'
import { Search, TrendingUp, Activity, AlertTriangle, Target, RefreshCw } from 'lucide-react'
import { optionsApi, UnusualOptionsActivity, RecommendedStrike } from '@/lib/api/options'

export default function OptionsPage() {
  const [symbol, setSymbol] = useState('')
  const [selectedExpiration, setSelectedExpiration] = useState('2024-03-15')
  const [isLoading, setIsLoading] = useState(false)
  const [unusualActivity, setUnusualActivity] = useState<UnusualOptionsActivity[]>([])
  const [recommendedCalls, setRecommendedCalls] = useState<RecommendedStrike[]>([])

  // Load initial data
  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    try {
      const [activityResponse, analysisResponse] = await Promise.all([
        optionsApi.getUnusualActivity(10),
        optionsApi.getOptionsAnalysis('AAPL') // Default analysis
      ])

      if (activityResponse.success && activityResponse.data) {
        setUnusualActivity(activityResponse.data)
      }

      if (analysisResponse.success && analysisResponse.data) {
        setRecommendedCalls(analysisResponse.data.recommendedStrikes)
      }
    } catch (error) {
      console.error('Error loading initial options data:', error)
    }
  }

  const handleAnalyze = async () => {
    if (!symbol.trim()) return

    setIsLoading(true)
    try {
      const response = await optionsApi.getOptionsAnalysis(symbol.toUpperCase())
      if (response.success && response.data) {
        setRecommendedCalls(response.data.recommendedStrikes)
      }
    } catch (error) {
      console.error('Error analyzing options:', error)
    } finally {
      setIsLoading(false)
    }
  }


  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return 'text-green-500'
      case 'bearish': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return <TrendingUp className="h-4 w-4" />
      case 'bearish': return <TrendingUp className="h-4 w-4 rotate-180" />
      default: return <Activity className="h-4 w-4" />
    }
  }

  const getProbabilityColor = (probability: number) => {
    if (probability >= 60) return 'text-green-500'
    if (probability >= 40) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-orange-400 to-red-600 bg-clip-text text-transparent">
          Options Selector
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Advanced options analysis with volatility metrics, unusual flow detection, and profitable call opportunity identification.
          Discover smart money moves and optimize your options strategies.
        </p>
      </div>

      {/* Search Section */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="bg-card/30 rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold mb-4">Options Chain Analysis</h3>
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                placeholder="Enter symbol (e.g., AAPL, MSFT)"
                className="w-full px-4 py-3 rounded-lg border border-border bg-background"
              />
            </div>
            <div>
              <select
                value={selectedExpiration}
                onChange={(e) => setSelectedExpiration(e.target.value)}
                className="px-4 py-3 rounded-lg border border-border bg-background"
              >
                <option value="2024-03-15">Mar 15, 2024</option>
                <option value="2024-03-22">Mar 22, 2024</option>
                <option value="2024-04-19">Apr 19, 2024</option>
                <option value="2024-06-21">Jun 21, 2024</option>
              </select>
            </div>
            <button
              onClick={handleAnalyze}
              disabled={isLoading || !symbol.trim()}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Analyze
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Unusual Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-card/30 rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            <h3 className="text-lg font-semibold">Unusual Options Activity</h3>
          </div>

          <div className="space-y-4">
            {unusualActivity.map((activity, index) => (
              <div key={index} className="p-4 rounded-lg border border-border bg-background/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary">{activity.symbol}</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                      ${activity.strike} {activity.type.toUpperCase()}
                    </span>
                  </div>
                  <div className={`flex items-center gap-1 ${getSentimentColor(activity.sentiment)}`}>
                    {getSentimentIcon(activity.sentiment)}
                    <span className="text-xs font-medium capitalize">{activity.sentiment}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Volume</div>
                    <div className="font-medium">{activity.volume.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Vol Ratio</div>
                    <div className="font-medium text-orange-500">{activity.volumeRatio.toFixed(1)}x</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Premium</div>
                    <div className="font-medium">${(activity.premium / 1000000).toFixed(1)}M</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Expiration</div>
                    <div className="font-medium">{activity.expiration}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Calls */}
        <div className="bg-card/30 rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-6">
            <Target className="h-5 w-5 text-green-500" />
            <h3 className="text-lg font-semibold">Recommended Call Options</h3>
          </div>

          <div className="space-y-4">
            {recommendedCalls.map((call, index) => (
              <div key={index} className="p-4 rounded-lg border border-border bg-background/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary">{symbol || 'Analysis'}</span>
                    <span className="px-2 py-1 bg-green-500/10 text-green-500 rounded text-xs">
                      ${call.strike} CALL
                    </span>
                  </div>
                  <div className={`text-sm font-medium ${getProbabilityColor(call.probability)}`}>
                    {call.probability}% prob
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-3">{call.reasoning}</p>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Risk/Reward</div>
                    <div className="font-medium text-green-500">{call.riskReward.toFixed(1)}:1</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Probability</div>
                    <div className="font-medium">{call.probability}%</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Strike</div>
                    <div className="font-medium">${call.strike}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Expiration</div>
                    <div className="font-medium">{call.expiration}</div>
                  </div>
                </div>

                <button className="w-full mt-3 px-4 py-2 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500/20 transition-colors text-sm font-medium">
                  View Full Analysis
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Analysis Framework */}
      <div className="bg-card/20 rounded-xl border border-border p-6 mb-8">
        <h3 className="text-lg font-semibold mb-6">Options Analysis Framework</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center p-4 rounded-lg bg-background/50">
            <div className="text-2xl font-bold text-blue-500 mb-2">35%</div>
            <div className="text-sm font-medium mb-1">Volatility Analysis</div>
            <div className="text-xs text-muted-foreground">IV percentile, skew, term structure</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-background/50">
            <div className="text-2xl font-bold text-green-500 mb-2">30%</div>
            <div className="text-sm font-medium mb-1">Technical Setup</div>
            <div className="text-xs text-muted-foreground">Chart patterns, breakouts, momentum</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-background/50">
            <div className="text-2xl font-bold text-purple-500 mb-2">20%</div>
            <div className="text-sm font-medium mb-1">Options Flow</div>
            <div className="text-xs text-muted-foreground">Unusual activity, smart money</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-background/50">
            <div className="text-2xl font-bold text-orange-500 mb-2">15%</div>
            <div className="text-sm font-medium mb-1">Catalysts</div>
            <div className="text-xs text-muted-foreground">Earnings, FDA, product launches</div>
          </div>
        </div>
      </div>

      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card/30 rounded-xl border border-border p-6 text-center">
          <div className="text-2xl font-bold text-primary mb-2">VIX</div>
          <div className="text-3xl font-bold mb-1">18.45</div>
          <div className="text-sm text-green-500">-2.3% today</div>
          <div className="text-xs text-muted-foreground mt-2">Market volatility index</div>
        </div>

        <div className="bg-card/30 rounded-xl border border-border p-6 text-center">
          <div className="text-2xl font-bold text-primary mb-2">P/C Ratio</div>
          <div className="text-3xl font-bold mb-1">0.87</div>
          <div className="text-sm text-yellow-500">Neutral</div>
          <div className="text-xs text-muted-foreground mt-2">Put/Call ratio</div>
        </div>

        <div className="bg-card/30 rounded-xl border border-border p-6 text-center">
          <div className="text-2xl font-bold text-primary mb-2">Options Volume</div>
          <div className="text-3xl font-bold mb-1">42.8M</div>
          <div className="text-sm text-green-500">+15% vs avg</div>
          <div className="text-xs text-muted-foreground mt-2">Total daily volume</div>
        </div>
      </div>

      {/* Coming Soon */}
      <div className="mt-8 p-6 rounded-xl border border-dashed border-border bg-card/10">
        <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Advanced Features Coming Soon
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="text-sm">
            <div className="font-medium mb-1">• Live Options Chain</div>
            <div className="text-muted-foreground">Real-time bid/ask and Greeks</div>
          </div>
          <div className="text-sm">
            <div className="font-medium mb-1">• Volatility Surface</div>
            <div className="text-muted-foreground">3D volatility visualization</div>
          </div>
          <div className="text-sm">
            <div className="font-medium mb-1">• Strategy Builder</div>
            <div className="text-muted-foreground">Complex multi-leg strategies</div>
          </div>
        </div>
      </div>
    </div>
  )
}