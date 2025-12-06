# Academic Paper to Thread Converter

A full-stack web application that converts academic papers (PDFs) into Twitter/LinkedIn threads and automatically posts them with relevant hashtags.

## Features

- **PDF Processing**: Upload PDFs or provide ArXiv/DOI links
- **AI-Powered Thread Generation**: Converts papers into engaging social media threads
- **Auto-Publishing**: Automatically posts to Twitter and LinkedIn
- **Analytics**: Track engagement metrics
- **Smart Features**: Author tagging, hashtag generation, visual abstracts

## Tech Stack

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL + Redis
- **AI**: OpenAI/Anthropic API
- **Storage**: AWS S3/Cloudinary
- **Authentication**: OAuth 2.0

## Project Structure

```
├── frontend/          # React frontend application
├── backend/           # Node.js/Express backend API
├── shared/            # Shared types and utilities
└── docs/              # Documentation
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 12+
- Redis
- OpenAI API key
- Twitter Developer Account
- LinkedIn Developer Account

### Installation

1. Clone the repository
2. Install dependencies for both frontend and backend
3. Set up environment variables
4. Run database migrations
5. Start the development servers

Detailed setup instructions are in each directory's README.

## Environment Variables

Create `.env` files in both frontend and backend directories with the required variables (see `.env.example` files).

## License

MIT