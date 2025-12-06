# Deployment Guide

This guide covers deployment options for the Stock Analysis Platform.

## 🚀 Deployment Options

### 1. Docker Deployment (Recommended)

#### Prerequisites
- Docker 20.10+
- Docker Compose 2.0+
- 4GB+ RAM
- 20GB+ storage

#### Quick Deploy
```bash
# Clone and navigate to project
git clone <repository-url>
cd StockAnalyzerz

# Copy environment files
cp backend/python-services/.env.example backend/python-services/.env
cp frontend/.env.local.example frontend/.env.local

# Start all services
docker-compose up -d --build

# View logs
docker-compose logs -f
```

#### Production Configuration
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: stockanalysis
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: always

  python-backend:
    build:
      context: ./backend/python-services
    environment:
      - DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/stockanalysis
      - REDIS_URL=redis://redis:6379/0
      - DEBUG=False
    restart: always

  frontend:
    build:
      context: ./frontend
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=${API_URL}
      - NEXT_PUBLIC_PYTHON_API_URL=${PYTHON_API_URL}
    restart: always

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - python-backend
    restart: always
```

### 2. Cloud Deployment

#### AWS Deployment

##### ECS/Fargate
```bash
# Build and push images
docker build -t stock-analysis-frontend ./frontend
docker build -t stock-analysis-backend ./backend/python-services

# Tag and push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com

docker tag stock-analysis-frontend:latest <account>.dkr.ecr.us-east-1.amazonaws.com/stock-analysis-frontend:latest
docker tag stock-analysis-backend:latest <account>.dkr.ecr.us-east-1.amazonaws.com/stock-analysis-backend:latest

docker push <account>.dkr.ecr.us-east-1.amazonaws.com/stock-analysis-frontend:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/stock-analysis-backend:latest
```

##### Terraform Configuration
```hcl
# main.tf
provider "aws" {
  region = "us-east-1"
}

resource "aws_ecs_cluster" "stock_analysis" {
  name = "stock-analysis-cluster"
}

resource "aws_ecs_service" "frontend" {
  name            = "stock-analysis-frontend"
  cluster         = aws_ecs_cluster.stock_analysis.id
  task_definition = aws_ecs_task_definition.frontend.arn
  desired_count   = 2

  load_balancer {
    target_group_arn = aws_lb_target_group.frontend.arn
    container_name   = "frontend"
    container_port   = 3000
  }
}

resource "aws_rds_instance" "postgres" {
  identifier     = "stock-analysis-db"
  engine         = "postgres"
  engine_version = "15.4"
  instance_class = "db.t3.micro"
  allocated_storage = 20

  db_name  = "stockanalysis"
  username = var.db_username
  password = var.db_password

  vpc_security_group_ids = [aws_security_group.rds.id]
  skip_final_snapshot    = true
}
```

#### Google Cloud Platform

##### Cloud Run Deployment
```bash
# Build and deploy frontend
gcloud builds submit --tag gcr.io/PROJECT_ID/stock-analysis-frontend ./frontend
gcloud run deploy stock-analysis-frontend \
  --image gcr.io/PROJECT_ID/stock-analysis-frontend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated

# Build and deploy backend
gcloud builds submit --tag gcr.io/PROJECT_ID/stock-analysis-backend ./backend/python-services
gcloud run deploy stock-analysis-backend \
  --image gcr.io/PROJECT_ID/stock-analysis-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

#### Azure Container Instances
```bash
# Create resource group
az group create --name stock-analysis-rg --location eastus

# Create container instances
az container create \
  --resource-group stock-analysis-rg \
  --name stock-analysis-frontend \
  --image your-registry/stock-analysis-frontend:latest \
  --dns-name-label stock-analysis-frontend \
  --ports 3000

az container create \
  --resource-group stock-analysis-rg \
  --name stock-analysis-backend \
  --image your-registry/stock-analysis-backend:latest \
  --dns-name-label stock-analysis-backend \
  --ports 8000
```

### 3. VPS/Dedicated Server

#### Ubuntu/Debian Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Setup firewall
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable

# Clone and deploy
git clone <repository-url> /opt/stock-analysis
cd /opt/stock-analysis
docker-compose -f docker-compose.prod.yml up -d
```

#### Nginx Configuration
```nginx
# /etc/nginx/sites-available/stock-analysis
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/python/ {
        proxy_pass http://localhost:8000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /ws {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

## 🔒 Security Configuration

### SSL/TLS Setup
```bash
# Using Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Environment Security
```bash
# .env.production
DATABASE_URL=postgresql://user:secure_password@localhost:5432/stockanalysis
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-256-bit-secret-key
JWT_SECRET=your-jwt-secret-key
CORS_ORIGINS=https://your-domain.com
RATE_LIMIT_PER_MINUTE=30
RATE_LIMIT_PER_HOUR=500
```

### Database Security
```sql
-- Create dedicated database user
CREATE USER stock_analysis_app WITH PASSWORD 'secure_password';
GRANT CONNECT ON DATABASE stockanalysis TO stock_analysis_app;
GRANT USAGE ON SCHEMA public TO stock_analysis_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO stock_analysis_app;
```

## 📊 Monitoring & Logging

### Health Checks
```bash
# Add to crontab for monitoring
*/5 * * * * curl -f http://localhost:8000/health || echo "Backend down" | mail admin@yoursite.com
*/5 * * * * curl -f http://localhost:3000/ || echo "Frontend down" | mail admin@yoursite.com
```

### Log Management
```yaml
# docker-compose.yml logging
services:
  python-backend:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  frontend:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

### Prometheus Monitoring
```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'stock-analysis-backend'
    static_configs:
      - targets: ['localhost:8000']
    metrics_path: /metrics

  - job_name: 'stock-analysis-frontend'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: /api/metrics
```

## 🚀 Performance Optimization

### Database Optimization
```sql
-- Create indexes for better performance
CREATE INDEX idx_symbol_date ON price_data(symbol, date);
CREATE INDEX idx_sentiment_symbol ON sentiment_data(symbol);
CREATE INDEX idx_technical_symbol_date ON technical_data(symbol, date);
```

### Redis Configuration
```redis
# redis.conf
maxmemory 2gb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
```

### CDN Setup
```javascript
// next.config.js
module.exports = {
  assetPrefix: process.env.NODE_ENV === 'production' ? 'https://cdn.your-domain.com' : '',
  images: {
    domains: ['cdn.your-domain.com'],
  },
}
```

## 🔄 CI/CD Pipeline

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Test Backend
        run: |
          cd backend/python-services
          pip install -r requirements.txt
          python -m pytest tests/

      - name: Test Frontend
        run: |
          cd frontend
          npm ci
          npm run lint
          npm run type-check

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to production
        run: |
          ssh user@your-server "cd /opt/stock-analysis && git pull && docker-compose -f docker-compose.prod.yml up -d --build"
```

## 📋 Backup Strategy

### Database Backup
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
docker exec postgres_container pg_dump -U user stockanalysis > /backups/stockanalysis_$DATE.sql
find /backups -name "stockanalysis_*.sql" -mtime +7 -delete
```

### Application Backup
```bash
#!/bin/bash
# app_backup.sh
tar -czf /backups/app_$(date +%Y%m%d).tar.gz /opt/stock-analysis --exclude=node_modules --exclude=.git
```

## 🎯 Scaling Considerations

### Horizontal Scaling
- Use load balancer (nginx, AWS ALB, etc.)
- Scale backend services independently
- Implement database read replicas
- Use Redis cluster for cache

### Performance Monitoring
- Monitor API response times
- Track database query performance
- Monitor memory and CPU usage
- Set up alerts for high traffic

---

For additional deployment support, please refer to the main README.md or contact the development team.