# Backend - Academic Paper Thread Converter

Node.js/Express backend API for the Academic Paper Thread Converter application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment variables:
```bash
cp .env.example .env
```

3. Set up PostgreSQL database and Redis
4. Update environment variables with your API keys and database credentials
5. Start development server:
```bash
npm run dev
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests

## Tech Stack

- Node.js + Express + TypeScript
- PostgreSQL with pg driver
- Redis with ioredis
- JWT for authentication
- OpenAI API for content generation
- Multer for file uploads
- BullMQ for job queues
- pdf-parse for PDF processing

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/twitter` - Twitter OAuth
- `POST /api/auth/linkedin` - LinkedIn OAuth

### Papers
- `POST /api/papers/upload` - Upload PDF
- `POST /api/papers/fetch-doi` - Fetch paper by DOI
- `GET /api/papers` - Get user's papers
- `GET /api/papers/:id` - Get specific paper

### Threads
- `POST /api/threads/generate` - Generate thread from paper
- `PUT /api/threads/:id` - Edit thread
- `POST /api/threads/:id/publish` - Publish thread
- `GET /api/threads/:id/analytics` - Get thread analytics

## Environment Variables

See `.env.example` for all required environment variables.