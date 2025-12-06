# Stock Analysis Platform

A comprehensive web-based stock and options analysis platform with three main modules for deep market analysis.

## 🚀 Features

### 📊 Individual Stock Deep Analysis
- **Technical Analysis**: 15+ indicators including SMA, EMA, RSI, MACD, Bollinger Bands, Stochastic, ATR, ADX, CCI, MFI, OBV, VWAP, Ichimoku, and Fibonacci retracements
- **Fundamental Analysis**: P/E, PEG, P/B ratios, revenue growth, profit margins, debt analysis, and sector comparisons
- **Sentiment Analysis**: AI-powered news analysis with adjustable timeframes and social media sentiment tracking
- **Composite Scoring**: Weighted scoring system (Fundamental 35%, Technical 30%, Institutional 20%, Sentiment 15%)

### 🔍 Multi-Market Stock Harvester
- **Market Coverage**: NYSE, NASDAQ, CBOE, OTC, TSX, TSXV, TSXA
- **Advanced Screening**: Customizable filters for market cap, price, volume, sectors
- **Weighted Scoring Algorithm**: Comprehensive scoring based on multiple factors
- **Real-time Updates**: Live market data with caching for performance

### 📈 Call Option Selector
- **Volatility Analysis**: IV percentile, skew analysis, term structure
- **Technical Setup**: Chart patterns, breakout detection, momentum analysis
- **Options Flow**: Unusual activity detection and smart money tracking
- **Greeks Calculations**: Delta, Gamma, Theta, Vega analysis

## 🛠 Technical Architecture

### Frontend
- **Framework**: Next.js 14+ with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Charts**: TradingView Lightweight Charts
- **UI Components**: Shadcn/ui with Radix UI primitives
- **State Management**: React hooks and context

### Backend
- **API Layer**: Node.js/Express for WebSocket and additional services
- **Calculation Engine**: Python FastAPI for technical analysis and machine learning
- **Database**: PostgreSQL for persistent data
- **Cache**: Redis for real-time data and performance optimization
- **Data Sources**: Yahoo Finance (yfinance) with architecture ready for premium APIs

### Infrastructure
- **Containerization**: Docker with docker-compose for easy deployment
- **Environment**: Separate development and production configurations
- **Monitoring**: Health checks and logging
- **Security**: CORS configuration, rate limiting, input validation

## 📁 Project Structure

```
stock-analysis-platform/
├── frontend/                 # Next.js application
│   ├── app/
│   │   ├── layout.tsx       # Main layout with navigation
│   │   ├── page.tsx         # Landing page with module cards
│   │   ├── stocks/
│   │   │   ├── page.tsx     # Stock search page
│   │   │   └── [symbol]/    # Individual stock analysis
│   │   ├── screener/        # Stock harvester (coming soon)
│   │   └── options/         # Options selector (coming soon)
│   ├── components/
│   │   ├── ui/              # Reusable UI components
│   │   └── charts/          # Chart components
│   └── lib/
│       ├── api/             # API client functions
│       ├── types.ts         # TypeScript type definitions
│       └── utils.ts         # Utility functions
├── backend/
│   ├── python-services/     # FastAPI calculation engine
│   │   ├── technical/       # Technical analysis indicators
│   │   ├── sentiment/       # News and sentiment analysis
│   │   ├── options/         # Options analysis
│   │   └── main.py          # FastAPI application entry point
│   └── nodejs-api/          # Express API server (future)
├── docker-compose.yml       # Container orchestration
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Docker and Docker Compose (optional)

### Option 1: Docker Setup (Recommended)

1. **Clone the repository**
```bash
git clone <repository-url>
cd StockAnalyzerz
```

2. **Set up environment variables**
```bash
cp backend/python-services/.env.example backend/python-services/.env
cp frontend/.env.local.example frontend/.env.local
```

3. **Start with Docker Compose**
```bash
docker-compose up --build
```

4. **Access the application**
- Frontend: http://localhost:3000
- Python API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

### Option 2: Manual Setup

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

#### Backend Setup
```bash
cd backend/python-services

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\\Scripts\\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

## 📊 Technical Indicators

The platform implements 15 comprehensive technical indicators:

1. **Moving Averages**: SMA (20, 50, 200), EMA (20)
2. **Momentum**: RSI, MACD, Stochastic Oscillator
3. **Volatility**: Bollinger Bands, ATR
4. **Trend**: ADX, CCI
5. **Volume**: OBV, MFI
6. **Price**: VWAP, Ichimoku Cloud
7. **Support/Resistance**: Fibonacci retracements, automated level detection

## 🎯 Composite Scoring System

The platform uses a weighted scoring algorithm:

- **Fundamental Analysis (35%)**
  - Revenue growth (YoY and QoQ)
  - P/E, PEG, P/B ratios
  - Debt-to-equity ratio
  - Free cash flow
  - ROE/ROA metrics

- **Technical Analysis (30%)**
  - Moving average trends
  - RSI momentum
  - MACD signals
  - Volume patterns
  - Support/resistance levels

- **Institutional Sentiment (20%)**
  - Analyst ratings and price targets
  - Insider trading activity
  - Institutional holdings changes
  - Earnings revisions

- **News & Social Sentiment (15%)**
  - News sentiment analysis
  - Social media mentions
  - Sector trends
  - Catalyst events

## 📡 API Endpoints

### Technical Analysis
- `GET /api/technical/indicators/{symbol}` - Get all technical indicators
- `GET /api/technical/price/{symbol}` - Get current price data
- `GET /api/technical/history/{symbol}` - Get historical data for charts

### Sentiment Analysis
- `GET /api/sentiment/analyze/{symbol}` - Comprehensive sentiment analysis
- `GET /api/sentiment/news/{symbol}` - News articles with sentiment
- `GET /api/sentiment/trends/{symbol}` - Sentiment trends over time

### Options Analysis
- `GET /api/options/chain/{symbol}` - Options chain data
- `GET /api/options/analysis/{symbol}` - Options analysis and recommendations
- `GET /api/options/unusual-activity` - Market-wide unusual options activity

## 🔧 Configuration

### Environment Variables

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_PYTHON_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

#### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@localhost:5432/stockanalysis
REDIS_URL=redis://localhost:6379/0
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

## 🧪 Testing

### Frontend Testing
```bash
cd frontend
npm run lint
npm run type-check
npm run build
```

### Backend Testing
```bash
cd backend/python-services
python -m pytest tests/
```

### API Testing
- Visit http://localhost:8000/docs for interactive API documentation
- Use the health check endpoint: http://localhost:8000/health

## 📈 Market Coverage

The platform supports analysis across multiple exchanges:

- **US Markets**: NYSE, NASDAQ, CBOE, OTC
- **Canadian Markets**: TSX, TSXV, TSXA
- **International**: Architecture ready for additional markets

## 🔮 Future Enhancements

### Phase 2 Features
- Interactive TradingView charts integration
- Real-time WebSocket price updates
- Advanced screener with custom formulas
- Options strategy builder

### Phase 3 Features
- Portfolio tracking and analysis
- Backtesting capabilities
- Machine learning price predictions
- Mobile application

### Phase 4 Features
- Social trading features
- Advanced AI analysis
- Real-time alerts system
- Professional API for institutions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, email support@stockanalysisplatform.com or create an issue on GitHub.

## ⚠️ Disclaimer

This platform is for educational and informational purposes only. It does not constitute financial advice. Always do your own research and consult with qualified financial advisors before making investment decisions.

---

Built with ❤️ for the trading and investing community.