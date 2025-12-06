'use client'

import { useState } from 'react'
import { Search, TrendingUp, BarChart3, Activity } from 'lucide-react'
import { validateSymbol, normalizeSymbol } from '@/lib/utils'

export default function StocksPage() {
  const [symbol, setSymbol] = useState('')
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = async (e?: React.FormEvent, directSymbol?: string) => {
    if (e) e.preventDefault()

    const targetSymbol = directSymbol || symbol
    const normalizedSymbol = normalizeSymbol(targetSymbol)

    if (!validateSymbol(normalizedSymbol)) {
      alert('Please enter a valid stock symbol (e.g., AAPL, MSFT)')
      return
    }

    setIsSearching(true)

    // Redirect to the individual stock analysis page
    window.location.href = `/stocks/${normalizedSymbol}`
  }

  const popularSymbols = [
    { symbol: 'AAPL', name: 'Apple Inc.' },
    { symbol: 'MSFT', name: 'Microsoft Corporation' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.' },
    { symbol: 'TSLA', name: 'Tesla Inc.' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation' },
    { symbol: 'META', name: 'Meta Platforms Inc.' },
    { symbol: 'NFLX', name: 'Netflix Inc.' }
  ]

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
            Stock Analysis
          </h1>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Get comprehensive analysis with 15+ technical indicators, fundamental metrics,
            and AI-powered sentiment analysis for any stock symbol.
          </p>
        </div>

      {/* Search Section */}
      <div className="max-w-2xl mx-auto mb-12">
        <form onSubmit={handleSearch} className="relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="Enter stock symbol (e.g., AAPL, MSFT, TSLA)"
              className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border border-slate-600 bg-slate-800/50 backdrop-blur-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              disabled={isSearching}
            />
          </div>
          <button
            type="submit"
            disabled={isSearching || !symbol.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {isSearching ? 'Analyzing...' : 'Analyze'}
          </button>
        </form>
      </div>

      {/* Features Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="text-center p-6 rounded-xl bg-slate-800/30 border border-slate-600">
          <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="h-6 w-6 text-blue-500" />
          </div>
          <h3 className="text-lg font-semibold mb-2 text-white">Technical Analysis</h3>
          <p className="text-sm text-gray-300">
            15+ indicators including RSI, MACD, Bollinger Bands, Ichimoku, and support/resistance levels
          </p>
        </div>

        <div className="text-center p-6 rounded-xl bg-slate-800/30 border border-slate-600">
          <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="h-6 w-6 text-green-500" />
          </div>
          <h3 className="text-lg font-semibold mb-2 text-white">Fundamental Data</h3>
          <p className="text-sm text-gray-300">
            P/E ratios, revenue growth, profit margins, debt analysis, and sector comparisons
          </p>
        </div>

        <div className="text-center p-6 rounded-xl bg-slate-800/30 border border-slate-600">
          <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center mx-auto mb-4">
            <Activity className="h-6 w-6 text-purple-500" />
          </div>
          <h3 className="text-lg font-semibold mb-2 text-white">Sentiment Analysis</h3>
          <p className="text-sm text-gray-300">
            AI-powered news analysis, social sentiment tracking, and future market implications
          </p>
        </div>
      </div>

      {/* Popular Symbols */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-center text-white">Popular Symbols</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {popularSymbols.map((stock) => (
            <button
              key={stock.symbol}
              onClick={() => handleSearch(undefined, stock.symbol)}
              className="p-4 rounded-lg border border-slate-600 bg-slate-800/30 hover:bg-slate-800/50 transition-all duration-200 text-left group"
            >
              <div className="font-semibold text-blue-400 group-hover:text-blue-300 transition-colors">
                {stock.symbol}
              </div>
              <div className="text-sm text-gray-300 mt-1 line-clamp-2">
                {stock.name}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Additional Info */}
      <div className="max-w-4xl mx-auto mt-12 p-6 rounded-xl bg-slate-800/20 border border-slate-600">
        <h3 className="text-lg font-semibold mb-3 text-white">Supported Markets</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="font-medium text-blue-400">NYSE</div>
            <div className="text-gray-300">New York Stock Exchange</div>
          </div>
          <div>
            <div className="font-medium text-blue-400">NASDAQ</div>
            <div className="text-gray-300">NASDAQ Global Market</div>
          </div>
          <div>
            <div className="font-medium text-blue-400">TSX</div>
            <div className="text-gray-300">Toronto Stock Exchange</div>
          </div>
          <div>
            <div className="font-medium text-blue-400">TSXV</div>
            <div className="text-gray-300">TSX Venture Exchange</div>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}