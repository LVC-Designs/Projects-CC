import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Stock Analysis Platform',
  description: 'Professional stock and options analysis platform with deep insights',
  keywords: ['stocks', 'options', 'analysis', 'trading', 'financial', 'markets'],
  authors: [{ name: 'Stock Analysis Platform' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={cn(inter.className, 'min-h-screen bg-slate-900 text-white antialiased')}>
        <div className="relative flex min-h-screen flex-col">
          {/* Navigation Header */}
          <header className="sticky top-0 z-50 w-full border-b border-slate-700 bg-slate-900/95 backdrop-blur">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600"></div>
                <h1 className="text-xl font-bold text-white">Stock Analysis Platform</h1>
              </div>
              <nav className="hidden md:flex items-center space-x-6">
                <a
                  href="/"
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  Home
                </a>
                <a
                  href="/stocks"
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  Stock Analysis
                </a>
                <a
                  href="/screener"
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  Screener
                </a>
                <a
                  href="/options"
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  Options
                </a>
              </nav>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1">
            {children}
          </main>

          {/* Footer */}
          <footer className="border-t border-slate-700 bg-slate-900">
            <div className="container mx-auto px-4 py-6">
              <div className="text-center text-sm text-gray-400">
                © 2024 Stock Analysis Platform. Built for professional traders and investors.
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}