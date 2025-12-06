# Setup Guide - Academic Paper Thread Converter

This guide will help you set up the Academic Paper Thread Converter application on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js 18+
- PostgreSQL 12+
- Redis (optional, for production queue management)
- Git

## Required API Keys

You'll need to obtain the following API keys:

1. **OpenAI API Key**
   - Visit [OpenAI API](https://platform.openai.com/api-keys)
   - Create an account and generate an API key

2. **Twitter Developer Account**
   - Apply for a [Twitter Developer Account](https://developer.twitter.com/)
   - Create a new app and get API keys

3. **LinkedIn Developer Account** (optional)
   - Apply for [LinkedIn API access](https://www.linkedin.com/developers/)
   - Create an app and get client credentials

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd academic-paper-thread-converter
```

### 2. Install Dependencies

```bash
# Install root dependencies and all workspace packages
npm run install:all
```

### 3. Database Setup

#### PostgreSQL Setup

1. Create a new PostgreSQL database:
```sql
CREATE DATABASE paper_thread_converter;
```

2. Run the database schema:
```bash
psql -d paper_thread_converter -f backend/src/models/database.sql
```

#### Redis Setup (Optional)

For development, Redis is optional. For production, install and start Redis:

```bash
# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis-server

# macOS
brew install redis
brew services start redis

# Windows
# Download and install from https://redis.io/download
```

### 4. Environment Configuration

#### Backend Environment

Copy the example environment file and update with your values:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your configuration:

```env
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/paper_thread_converter

# JWT Secret (generate a strong secret)
JWT_SECRET=your-super-secret-jwt-key-here

# OpenAI API
OPENAI_API_KEY=your-openai-api-key

# Twitter API (from Twitter Developer Console)
TWITTER_API_KEY=your-twitter-api-key
TWITTER_API_SECRET=your-twitter-api-secret
TWITTER_ACCESS_TOKEN=your-twitter-access-token
TWITTER_ACCESS_TOKEN_SECRET=your-twitter-access-token-secret
TWITTER_BEARER_TOKEN=your-twitter-bearer-token

# LinkedIn API (optional)
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret
```

#### Frontend Environment

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_ENVIRONMENT=development
```

### 5. Build the Application

```bash
# Build all packages
npm run build
```

### 6. Start Development Servers

```bash
# Start both frontend and backend in development mode
npm run dev
```

Or start them separately:

```bash
# Backend only
npm run dev:backend

# Frontend only (in another terminal)
npm run dev:frontend
```

## Verification

1. **Backend**: Visit http://localhost:3001/health - should return `{"status": "OK"}`
2. **Frontend**: Visit http://localhost:3000 - should show the application
3. **Database**: Check that tables were created in PostgreSQL

## Production Deployment

### Environment Variables

For production, ensure you:

1. Set `NODE_ENV=production`
2. Use strong, unique secrets for `JWT_SECRET`
3. Use production database URLs
4. Configure proper CORS settings
5. Set up SSL/TLS certificates
6. Configure rate limiting and security headers

### Database Migration

Run the database schema on your production database:

```bash
psql -d production_database -f backend/src/models/database.sql
```

### Build and Deploy

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   - Change the PORT in backend/.env
   - Kill any processes using ports 3000 or 3001

2. **Database Connection Error**
   - Verify PostgreSQL is running
   - Check database credentials in .env
   - Ensure the database exists

3. **API Key Errors**
   - Verify all API keys are correct
   - Check API key permissions and usage limits

4. **File Upload Issues**
   - Ensure the `uploads/` directory exists and is writable
   - Check file size limits in the backend configuration

### Getting Help

- Check the logs in the terminal where you started the servers
- Verify all environment variables are set correctly
- Ensure all prerequisites are installed and running

## Development Tips

1. **Hot Reload**: Both frontend and backend support hot reload during development
2. **Database Reset**: To reset the database, drop and recreate it, then run the schema again
3. **API Testing**: Use tools like Postman or curl to test API endpoints
4. **Logs**: Check browser console and terminal for error messages

## Next Steps

After setup, you can:

1. Register a new account at http://localhost:3000/register
2. Upload your first academic paper
3. Generate and customize threads
4. Connect social media accounts for posting

For detailed usage instructions, see the [User Guide](USER_GUIDE.md).