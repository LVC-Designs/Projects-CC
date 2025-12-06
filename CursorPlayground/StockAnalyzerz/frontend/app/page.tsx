'use client'

import Link from 'next/link'
import { BarChart3, Scan, TrendingUp, Activity, DollarSign, LineChart } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-500 to-emerald-400 bg-clip-text text-transparent">
            Professional Stock Analysis Platform
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Comprehensive analysis across multiple markets including NYSE, NASDAQ, TSX, and more.
            Make informed investment decisions with our advanced technical, fundamental, and sentiment analysis tools.
          </p>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="text-center p-6 rounded-lg bg-white/10 backdrop-blur border border-white/20">
            <div className="flex items-center justify-center mb-3">
              <Activity className="h-8 w-8 text-blue-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">15+</h3>
            <p className="text-gray-300">Technical Indicators</p>
          </div>
          <div className="text-center p-6 rounded-lg bg-white/10 backdrop-blur border border-white/20">
            <div className="flex items-center justify-center mb-3">
              <DollarSign className="h-8 w-8 text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">7</h3>
            <p className="text-gray-300">Market Exchanges</p>
          </div>
          <div className="text-center p-6 rounded-lg bg-white/10 backdrop-blur border border-white/20">
            <div className="flex items-center justify-center mb-3">
              <LineChart className="h-8 w-8 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">Real-time</h3>
            <p className="text-gray-300">Market Data</p>
          </div>
        </div>

        {/* Main Modules */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Link href="/stocks">
            <div className="group relative overflow-hidden rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl bg-gradient-to-br from-blue-500 to-purple-600 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="mb-4 flex items-center justify-between">
                  <BarChart3 className="h-8 w-8 text-white/90" />
                  <div className="h-2 w-2 rounded-full bg-white/60 group-hover:bg-white/90 transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Stock Analysis</h3>
                <p className="text-white/80 text-sm leading-relaxed">
                  Deep dive analysis with 15+ technical indicators, fundamental metrics, and AI-powered sentiment analysis
                </p>
                <div className="mt-4 flex items-center text-white/70">
                  <span className="text-xs font-medium">Explore</span>
                  <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/screener">
            <div className="group relative overflow-hidden rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl bg-gradient-to-br from-green-500 to-teal-600 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="mb-4 flex items-center justify-between">
                  <Scan className="h-8 w-8 text-white/90" />
                  <div className="h-2 w-2 rounded-full bg-white/60 group-hover:bg-white/90 transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Stock Harvester</h3>
                <p className="text-white/80 text-sm leading-relaxed">
                  Multi-market screener to discover winning stocks across NYSE, NASDAQ, TSX, and more
                </p>
                <div className="mt-4 flex items-center text-white/70">
                  <span className="text-xs font-medium">Explore</span>
                  <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/options">
            <div className="group relative overflow-hidden rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl bg-gradient-to-br from-orange-500 to-red-600 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="mb-4 flex items-center justify-between">
                  <TrendingUp className="h-8 w-8 text-white/90" />
                  <div className="h-2 w-2 rounded-full bg-white/60 group-hover:bg-white/90 transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Options Selector</h3>
                <p className="text-white/80 text-sm leading-relaxed">
                  Advanced options analysis with volatility metrics and unusual flow detection
                </p>
                <div className="mt-4 flex items-center text-white/70">
                  <span className="text-xs font-medium">Explore</span>
                  <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Features Section */}
        <div className="bg-white/10 backdrop-blur rounded-2xl border border-white/20 p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8 text-white">Platform Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="h-12 w-12 rounded-lg bg-blue-500/20 flex items-center justify-center mx-auto mb-3">
                <BarChart3 className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="font-semibold mb-2 text-white">Technical Analysis</h3>
              <p className="text-sm text-gray-300">15+ indicators including RSI, MACD, Bollinger Bands, and more</p>
            </div>
            <div className="text-center">
              <div className="h-12 w-12 rounded-lg bg-green-500/20 flex items-center justify-center mx-auto mb-3">
                <DollarSign className="h-6 w-6 text-green-400" />
              </div>
              <h3 className="font-semibold mb-2 text-white">Fundamental Data</h3>
              <p className="text-sm text-gray-300">P/E ratios, revenue growth, debt analysis, and sector comparisons</p>
            </div>
            <div className="text-center">
              <div className="h-12 w-12 rounded-lg bg-purple-500/20 flex items-center justify-center mx-auto mb-3">
                <Activity className="h-6 w-6 text-purple-400" />
              </div>
              <h3 className="font-semibold mb-2 text-white">Sentiment Analysis</h3>
              <p className="text-sm text-gray-300">AI-powered news analysis and social media sentiment tracking</p>
            </div>
            <div className="text-center">
              <div className="h-12 w-12 rounded-lg bg-orange-500/20 flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="h-6 w-6 text-orange-400" />
              </div>
              <h3 className="font-semibold mb-2 text-white">Options Flow</h3>
              <p className="text-sm text-gray-300">Unusual activity detection and smart money tracking</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4 text-white">Ready to Start Analyzing?</h2>
          <p className="text-gray-300 mb-6">
            Choose a module above to begin your market analysis journey
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/stocks"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Analyze a Stock
            </Link>
            <Link
              href="/screener"
              className="px-6 py-3 bg-white/10 backdrop-blur border border-white/20 text-white rounded-lg font-medium hover:bg-white/20 transition-colors"
            >
              Screen the Market
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}