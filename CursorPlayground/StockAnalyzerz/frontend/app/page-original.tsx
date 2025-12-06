'use client'

import { ModuleCard } from '@/components/ui/module-card'
import { BarChart3, Scan, TrendingUp, Activity, DollarSign, LineChart } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-500 to-emerald-400 bg-clip-text text-transparent">
          Professional Stock Analysis Platform
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          Comprehensive analysis across multiple markets including NYSE, NASDAQ, TSX, and more.
          Make informed investment decisions with our advanced technical, fundamental, and sentiment analysis tools.
        </p>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <div className="text-center p-6 rounded-lg bg-card/50 border border-border">
          <div className="flex items-center justify-center mb-3">
            <Activity className="h-8 w-8 text-blue-500" />
          </div>
          <h3 className="text-2xl font-bold mb-1">15+</h3>
          <p className="text-muted-foreground">Technical Indicators</p>
        </div>
        <div className="text-center p-6 rounded-lg bg-card/50 border border-border">
          <div className="flex items-center justify-center mb-3">
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold mb-1">7</h3>
          <p className="text-muted-foreground">Market Exchanges</p>
        </div>
        <div className="text-center p-6 rounded-lg bg-card/50 border border-border">
          <div className="flex items-center justify-center mb-3">
            <LineChart className="h-8 w-8 text-purple-500" />
          </div>
          <h3 className="text-2xl font-bold mb-1">Real-time</h3>
          <p className="text-muted-foreground">Market Data</p>
        </div>
      </div>

      {/* Main Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <ModuleCard
          title="Stock Analysis"
          description="Deep dive analysis with 15+ technical indicators, fundamental metrics, and AI-powered sentiment analysis for any stock symbol"
          icon={BarChart3}
          gradient="from-blue-500 to-purple-600"
          href="/stocks"
        />
        <ModuleCard
          title="Stock Harvester"
          description="Multi-market screener to discover winning stocks across NYSE, NASDAQ, TSX, and more with customizable weighted scoring"
          icon={Scan}
          gradient="from-green-500 to-teal-600"
          href="/screener"
        />
        <ModuleCard
          title="Options Selector"
          description="Advanced options analysis with volatility metrics, unusual flow detection, and profitable call opportunity identification"
          icon={TrendingUp}
          gradient="from-orange-500 to-red-600"
          href="/options"
        />
      </div>

      {/* Features Section */}
      <div className="bg-card/30 rounded-2xl border border-border p-8 mb-16">
        <h2 className="text-3xl font-bold text-center mb-8">Platform Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
              <BarChart3 className="h-6 w-6 text-blue-500" />
            </div>
            <h3 className="font-semibold mb-2">Technical Analysis</h3>
            <p className="text-sm text-muted-foreground">15+ indicators including RSI, MACD, Bollinger Bands, and more</p>
          </div>
          <div className="text-center">
            <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center mx-auto mb-3">
              <DollarSign className="h-6 w-6 text-green-500" />
            </div>
            <h3 className="font-semibold mb-2">Fundamental Data</h3>
            <p className="text-sm text-muted-foreground">P/E ratios, revenue growth, debt analysis, and sector comparisons</p>
          </div>
          <div className="text-center">
            <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center mx-auto mb-3">
              <Activity className="h-6 w-6 text-purple-500" />
            </div>
            <h3 className="font-semibold mb-2">Sentiment Analysis</h3>
            <p className="text-sm text-muted-foreground">AI-powered news analysis and social media sentiment tracking</p>
          </div>
          <div className="text-center">
            <div className="h-12 w-12 rounded-lg bg-orange-500/10 flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="h-6 w-6 text-orange-500" />
            </div>
            <h3 className="font-semibold mb-2">Options Flow</h3>
            <p className="text-sm text-muted-foreground">Unusual activity detection and smart money tracking</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Ready to Start Analyzing?</h2>
        <p className="text-muted-foreground mb-6">
          Choose a module above to begin your market analysis journey
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/stocks"
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Analyze a Stock
          </a>
          <a
            href="/screener"
            className="px-6 py-3 bg-card border border-border text-foreground rounded-lg font-medium hover:bg-card/80 transition-colors"
          >
            Screen the Market
          </a>
        </div>
      </div>
    </div>
  )
}