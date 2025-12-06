'use client'

import { useState } from 'react'
import { Search, Filter, Download, TrendingUp, BarChart3, Activity } from 'lucide-react'

export default function ScreenerPage() {
  const [isLoading, setIsLoading] = useState(false)

  // Mock data for demonstration
  const mockStocks = [
    {
      symbol: 'AAPL',
      name: 'Apple Inc.',
      market: 'NASDAQ',
      sector: 'Technology',
      price: 175.43,
      change: 2.14,
      changePercent: 1.23,
      volume: 52840000,
      marketCap: 2.75e12,
      score: 87,
      scoreBreakdown: { fundamental: 85, technical: 88, institutional: 82, sentiment: 92 }
    },
    {
      symbol: 'MSFT',
      name: 'Microsoft Corporation',
      market: 'NASDAQ',
      sector: 'Technology',
      price: 338.11,
      change: -1.23,
      changePercent: -0.36,
      volume: 23450000,
      marketCap: 2.51e12,
      score: 84,
      scoreBreakdown: { fundamental: 88, technical: 79, institutional: 86, sentiment: 83 }
    },
    {
      symbol: 'GOOGL',
      name: 'Alphabet Inc.',
      market: 'NASDAQ',
      sector: 'Technology',
      price: 142.56,
      change: 3.21,
      changePercent: 2.30,
      volume: 31200000,
      marketCap: 1.78e12,
      score: 81,
      scoreBreakdown: { fundamental: 82, technical: 85, institutional: 78, sentiment: 79 }
    },
    {
      symbol: 'SHOP.TO',
      name: 'Shopify Inc.',
      market: 'TSX',
      sector: 'Technology',
      price: 89.45,
      change: 1.87,
      changePercent: 2.14,
      volume: 1250000,
      marketCap: 112e9,
      score: 76,
      scoreBreakdown: { fundamental: 72, technical: 81, institutional: 74, sentiment: 78 }
    },
    {
      symbol: 'CNR.TO',
      name: 'Canadian National Railway',
      market: 'TSX',
      sector: 'Transportation',
      price: 168.23,
      change: 0.89,
      changePercent: 0.53,
      volume: 845000,
      marketCap: 115e9,
      score: 73,
      scoreBreakdown: { fundamental: 78, technical: 69, institutional: 75, sentiment: 70 }
    }
  ]

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-500'
    if (score >= 40) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getPriceChangeColor = (change: number) => {
    if (change > 0) return 'text-green-500'
    if (change < 0) return 'text-red-500'
    return 'text-gray-500'
  }

  const formatMarketCap = (value: number) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`
    if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`
    if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`
    return `$${value.toFixed(0)}`
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-green-400 to-teal-600 bg-clip-text text-transparent">
          Stock Harvester
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Multi-market screener to discover winning stocks across NYSE, NASDAQ, TSX, TSXV, TSXA, CBOE, and OTC
          with our proprietary weighted scoring algorithm.
        </p>
      </div>

      {/* Filters Section */}
      <div className="bg-card/30 rounded-xl border border-border p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Screening Filters</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Markets</label>
            <select className="w-full px-3 py-2 border border-border rounded-lg bg-background">
              <option>All Markets</option>
              <option>NYSE</option>
              <option>NASDAQ</option>
              <option>TSX</option>
              <option>TSXV</option>
              <option>CBOE</option>
              <option>OTC</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Market Cap</label>
            <select className="w-full px-3 py-2 border border-border rounded-lg bg-background">
              <option>All Sizes</option>
              <option>Large Cap (&gt;$10B)</option>
              <option>Mid Cap ($2B-$10B)</option>
              <option>Small Cap (&lt;$2B)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Sector</label>
            <select className="w-full px-3 py-2 border border-border rounded-lg bg-background">
              <option>All Sectors</option>
              <option>Technology</option>
              <option>Healthcare</option>
              <option>Financial</option>
              <option>Energy</option>
              <option>Transportation</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Min Score</label>
            <select className="w-full px-3 py-2 border border-border rounded-lg bg-background">
              <option>0</option>
              <option>50</option>
              <option>70</option>
              <option>80</option>
              <option>90</option>
            </select>
          </div>
        </div>

        <div className="flex gap-4 mt-6">
          <button
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
            onClick={() => setIsLoading(true)}
          >
            <Search className="h-4 w-4" />
            Screen Market
          </button>
          <button className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-card/50 transition-colors flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Results
          </button>
        </div>
      </div>

      {/* Results Section */}
      <div className="bg-card/30 rounded-xl border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Top Scoring Stocks</h3>
          <div className="text-sm text-muted-foreground">
            Showing {mockStocks.length} results • Updated 2 min ago
          </div>
        </div>

        {/* Results Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4">Symbol</th>
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Market</th>
                <th className="text-left py-3 px-4">Price</th>
                <th className="text-left py-3 px-4">Change</th>
                <th className="text-left py-3 px-4">Volume</th>
                <th className="text-left py-3 px-4">Market Cap</th>
                <th className="text-left py-3 px-4">Score</th>
                <th className="text-left py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {mockStocks.map((stock) => (
                <tr key={stock.symbol} className="border-b border-border/50 hover:bg-card/20 transition-colors">
                  <td className="py-4 px-4">
                    <div className="font-medium text-primary">{stock.symbol}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="text-sm">{stock.name}</div>
                    <div className="text-xs text-muted-foreground">{stock.sector}</div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                      {stock.market}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-medium">${stock.price.toFixed(2)}</td>
                  <td className="py-4 px-4">
                    <div className={`${getPriceChangeColor(stock.change)} font-medium`}>
                      {stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)}
                    </div>
                    <div className={`${getPriceChangeColor(stock.change)} text-xs`}>
                      ({stock.changePercent > 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%)
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm">{stock.volume.toLocaleString()}</td>
                  <td className="py-4 px-4 text-sm">{formatMarketCap(stock.marketCap)}</td>
                  <td className="py-4 px-4">
                    <div className={`${getScoreColor(stock.score)} font-bold text-lg`}>
                      {stock.score}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      F:{stock.scoreBreakdown.fundamental} T:{stock.scoreBreakdown.technical}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <a
                      href={`/stocks/${stock.symbol}`}
                      className="px-3 py-1 bg-primary text-primary-foreground rounded text-xs hover:bg-primary/90 transition-colors"
                    >
                      Analyze
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scoring Methodology */}
      <div className="mt-8 bg-card/20 rounded-xl border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Weighted Scoring Algorithm</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-lg bg-background/50">
            <div className="text-2xl font-bold text-blue-500 mb-2">35%</div>
            <div className="text-sm font-medium mb-1">Fundamental</div>
            <div className="text-xs text-muted-foreground">Revenue growth, P/E ratios, debt analysis</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-background/50">
            <div className="text-2xl font-bold text-green-500 mb-2">30%</div>
            <div className="text-sm font-medium mb-1">Technical</div>
            <div className="text-xs text-muted-foreground">RSI, MACD, moving averages, momentum</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-background/50">
            <div className="text-2xl font-bold text-purple-500 mb-2">20%</div>
            <div className="text-sm font-medium mb-1">Institutional</div>
            <div className="text-xs text-muted-foreground">Analyst ratings, insider trading, holdings</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-background/50">
            <div className="text-2xl font-bold text-orange-500 mb-2">15%</div>
            <div className="text-sm font-medium mb-1">Sentiment</div>
            <div className="text-xs text-muted-foreground">News analysis, social media, trends</div>
          </div>
        </div>
      </div>

      {/* Coming Soon Features */}
      <div className="mt-8 p-6 rounded-xl border border-dashed border-border bg-card/10">
        <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Advanced Features Coming Soon
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="text-sm">
            <div className="font-medium mb-1">• Custom Formulas</div>
            <div className="text-muted-foreground">Build your own screening criteria</div>
          </div>
          <div className="text-sm">
            <div className="font-medium mb-1">• Saved Screeners</div>
            <div className="text-muted-foreground">Save and schedule your favorite screens</div>
          </div>
          <div className="text-sm">
            <div className="font-medium mb-1">• Real-time Alerts</div>
            <div className="text-muted-foreground">Get notified when stocks meet your criteria</div>
          </div>
        </div>
      </div>
    </div>
  )
}