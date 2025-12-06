from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import asyncio
from contextlib import asynccontextmanager
from datetime import datetime
import logging
import os
from dotenv import load_dotenv

# Import route modules
from technical.router import router as technical_router
from sentiment.router import router as sentiment_router
from options.router import router as options_router

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting Stock Analysis Backend Services")

    # Initialize background tasks
    # asyncio.create_task(start_market_data_sync())

    yield

    # Shutdown
    logger.info("Shutting down Stock Analysis Backend Services")

app = FastAPI(
    title="Stock Analysis Platform API",
    description="Backend services for stock analysis, technical indicators, and market data",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(technical_router, prefix="/api/technical", tags=["Technical Analysis"])
app.include_router(sentiment_router, prefix="/api/sentiment", tags=["Sentiment Analysis"])
app.include_router(options_router, prefix="/api/options", tags=["Options Analysis"])

@app.get("/")
async def root():
    """Root endpoint for health check"""
    return {
        "message": "Stock Analysis Platform API",
        "version": "1.0.0",
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.get("/health")
async def health_check():
    """Detailed health check endpoint"""
    return {
        "status": "healthy",
        "services": {
            "technical_analysis": "operational",
            "sentiment_analysis": "operational",
            "options_analysis": "operational",
            "market_data": "operational"
        },
        "timestamp": datetime.utcnow().isoformat()
    }

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Global exception: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "Internal server error",
            "timestamp": datetime.utcnow().isoformat()
        }
    )

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        log_level="info"
    )