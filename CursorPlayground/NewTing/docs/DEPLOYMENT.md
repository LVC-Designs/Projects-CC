# Deployment Guide - Academic Paper Thread Converter

This guide covers deploying the Academic Paper Thread Converter to production environments.

## Production Requirements

### System Requirements

- **Node.js**: 18.x or higher
- **PostgreSQL**: 12.x or higher
- **Redis**: 6.x or higher (for queue management)
- **Storage**: AWS S3 or compatible object storage
- **Memory**: Minimum 2GB RAM
- **CPU**: 2+ cores recommended
- **Disk**: 20GB+ for application and logs

### Security Requirements

- SSL/TLS certificates for HTTPS
- Secure environment variable management
- Database access controls
- API rate limiting
- CORS configuration
- Input validation and sanitization

## Environment Setup

### Environment Variables

Create production environment files with secure values:

#### Backend (.env)

```env
# Server Configuration
PORT=3001
NODE_ENV=production

# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
REDIS_URL=redis://user:password@host:6379

# Security
JWT_SECRET=your-256-bit-secret-key-here

# APIs
OPENAI_API_KEY=your-production-openai-key
TWITTER_API_KEY=your-production-twitter-key
TWITTER_API_SECRET=your-production-twitter-secret
LINKEDIN_CLIENT_ID=your-production-linkedin-id
LINKEDIN_CLIENT_SECRET=your-production-linkedin-secret

# Storage
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_BUCKET_NAME=your-production-bucket
AWS_REGION=us-east-1

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

#### Frontend (.env.production)

```env
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_ENVIRONMENT=production
```

## Database Setup

### PostgreSQL Configuration

1. **Create Production Database**

```sql
CREATE DATABASE paper_thread_converter_prod;
CREATE USER app_user WITH ENCRYPTED PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE paper_thread_converter_prod TO app_user;
```

2. **Run Schema Migration**

```bash
psql -h your-db-host -d paper_thread_converter_prod -U app_user -f backend/src/models/database.sql
```

3. **Configure SSL**

Ensure your PostgreSQL connection uses SSL:

```
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
```

### Redis Configuration

1. **Production Redis Setup**

```bash
# Configure Redis for production
redis-cli CONFIG SET save "900 1 300 10 60 10000"
redis-cli CONFIG SET maxmemory 256mb
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```

2. **Enable Authentication**

```bash
redis-cli CONFIG SET requirepass your-secure-password
```

## Deployment Options

### Option 1: Traditional VPS/Server

#### Prerequisites

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
npm install -g pm2

# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Install Redis
sudo apt-get install redis-server
```

#### Deployment Steps

1. **Clone and Build**

```bash
git clone <your-repo> /opt/academic-thread-converter
cd /opt/academic-thread-converter

# Install dependencies
npm run install:all

# Build application
npm run build
```

2. **Configure PM2**

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: 'academic-thread-backend',
      script: 'dist/index.js',
      cwd: '/opt/academic-thread-converter/backend',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      error_file: '/var/log/academic-thread/backend-error.log',
      out_file: '/var/log/academic-thread/backend-out.log',
      log_file: '/var/log/academic-thread/backend.log'
    }
  ]
};
```

3. **Start Application**

```bash
# Start with PM2
pm2 start ecosystem.config.js

# Enable startup script
pm2 startup
pm2 save
```

4. **Configure Nginx**

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /opt/academic-thread-converter/frontend/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /static/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Option 2: Docker Deployment

#### Dockerfile (Backend)

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY shared/package*.json ./shared/

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY backend ./backend
COPY shared ./shared

# Build application
RUN npm run build

EXPOSE 3001

CMD ["npm", "start"]
```

#### docker-compose.yml

```yaml
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:password@db:5432/academic_thread
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
    volumes:
      - ./uploads:/app/uploads

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "80:80"
    depends_on:
      - backend

  db:
    image: postgres:14
    environment:
      - POSTGRES_DB=academic_thread
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### Option 3: Cloud Deployment (AWS)

#### Using AWS ECS with Fargate

1. **Build and Push Docker Images**

```bash
# Build and tag images
docker build -t your-account.dkr.ecr.region.amazonaws.com/academic-thread-backend .
docker build -t your-account.dkr.ecr.region.amazonaws.com/academic-thread-frontend ./frontend

# Push to ECR
aws ecr get-login-password --region region | docker login --username AWS --password-stdin your-account.dkr.ecr.region.amazonaws.com
docker push your-account.dkr.ecr.region.amazonaws.com/academic-thread-backend
docker push your-account.dkr.ecr.region.amazonaws.com/academic-thread-frontend
```

2. **Create ECS Task Definition**

```json
{
  "family": "academic-thread-converter",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/academic-thread-backend",
      "portMappings": [
        {
          "containerPort": 3001,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:academic-thread/db-url"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/academic-thread-converter",
          "awslogs-region": "region",
          "awslogs-stream-prefix": "backend"
        }
      }
    }
  ]
}
```

## SSL/TLS Configuration

### Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificates
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Monitoring and Logging

### Application Monitoring

1. **PM2 Monitoring**

```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs

# Restart application
pm2 restart all
```

2. **Health Checks**

Configure health check endpoints:

```bash
# Backend health check
curl http://localhost:3001/health

# Set up monitoring (example with UptimeRobot or similar)
```

### Log Management

1. **Log Rotation**

```bash
# Configure logrotate
sudo nano /etc/logrotate.d/academic-thread

/var/log/academic-thread/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
}
```

2. **Centralized Logging** (Optional)

Consider using services like:
- AWS CloudWatch Logs
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Grafana + Loki

## Security Considerations

### Application Security

1. **Environment Variables**

```bash
# Use a secrets manager in production
export JWT_SECRET=$(aws secretsmanager get-secret-value --secret-id jwt-secret --query SecretString --output text)
```

2. **Rate Limiting**

Configure rate limiting in nginx:

```nginx
http {
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/m;

    server {
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://localhost:3001;
        }
    }
}
```

3. **CORS Configuration**

```javascript
// In your Express app
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || false,
  credentials: true
}));
```

### Database Security

1. **Connection Security**
   - Use SSL connections
   - Restrict network access
   - Use strong passwords
   - Regular security updates

2. **Backup Strategy**

```bash
# Automated backups
pg_dump -h host -U user -d database > backup_$(date +%Y%m%d_%H%M%S).sql

# Set up cron job for regular backups
0 2 * * * /usr/local/bin/backup-script.sh
```

## Performance Optimization

### Backend Optimization

1. **Node.js Performance**

```javascript
// Use clustering for CPU-intensive tasks
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  // Start your app
  require('./app');
}
```

2. **Database Optimization**

```sql
-- Add indexes for better query performance
CREATE INDEX idx_papers_user_id_created_at ON papers(user_id, created_at DESC);
CREATE INDEX idx_threads_paper_id_created_at ON threads(paper_id, created_at DESC);
```

### Frontend Optimization

1. **Build Optimization**

```bash
# Build with optimizations
npm run build

# Serve with compression
npm install -g serve
serve -s build -l 3000
```

2. **CDN Configuration**

Configure CloudFront or similar CDN for static assets.

## Troubleshooting

### Common Issues

1. **High Memory Usage**
   - Monitor Node.js memory leaks
   - Optimize PDF processing
   - Configure proper garbage collection

2. **Database Connection Issues**
   - Check connection pooling
   - Monitor connection counts
   - Verify SSL configuration

3. **API Rate Limits**
   - Monitor third-party API usage
   - Implement proper error handling
   - Use exponential backoff

### Monitoring Commands

```bash
# System resources
htop
df -h
free -m

# Application status
pm2 status
pm2 logs --lines 100

# Database status
psql -c "SELECT * FROM pg_stat_activity;"

# Redis status
redis-cli info
```

## Maintenance

### Regular Tasks

1. **Updates**
   - Security patches
   - Dependency updates
   - Database maintenance

2. **Backups**
   - Database backups
   - File system backups
   - Configuration backups

3. **Monitoring**
   - Check error logs
   - Monitor resource usage
   - Verify backup integrity

### Scaling Considerations

As your application grows:

1. **Horizontal Scaling**
   - Load balancers
   - Multiple application instances
   - Database read replicas

2. **Caching**
   - Redis for session storage
   - Application-level caching
   - CDN for static assets

3. **Microservices**
   - Separate PDF processing service
   - Dedicated queue workers
   - Independent scaling components