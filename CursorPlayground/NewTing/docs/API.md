# API Documentation - Academic Paper Thread Converter

This document describes the REST API endpoints for the Academic Paper Thread Converter application.

## Base URL

```
http://localhost:3001/api
```

## Authentication

Most endpoints require authentication via JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow this format:

```json
{
  "message": "Success message",
  "data": {},
  "error": "Error message (if applicable)"
}
```

## Endpoints

### Authentication

#### POST /auth/register

Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "jwt-token-here",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### POST /auth/login

Login with existing credentials.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt-token-here",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### GET /auth/profile

Get current user profile. Requires authentication.

**Response:**
```json
{
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "twitter_username": "twitter_handle",
    "linkedin_connected": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### Papers

#### POST /papers/upload

Upload a PDF file for processing. Requires authentication.

**Request:** Multipart form data with 'pdf' file field

**Response:**
```json
{
  "message": "Paper uploaded and processed successfully",
  "paper": {
    "id": "paper-uuid",
    "title": "Extracted Paper Title",
    "authors": ["Author 1", "Author 2"],
    "processing_status": "completed",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### POST /papers/fetch-arxiv

Fetch a paper from ArXiv by ID. Requires authentication.

**Request Body:**
```json
{
  "arxiv_id": "2301.07041"
}
```

**Response:**
```json
{
  "message": "ArXiv paper fetched and processed successfully",
  "paper": {
    "id": "paper-uuid",
    "title": "Paper Title from ArXiv",
    "authors": ["Author 1", "Author 2"],
    "arxiv_id": "2301.07041",
    "abstract": "Paper abstract...",
    "processing_status": "completed"
  }
}
```

#### POST /papers/fetch-doi

Fetch a paper by DOI. Requires authentication.

**Request Body:**
```json
{
  "doi": "10.1038/nature12373"
}
```

#### GET /papers

Get user's papers with pagination. Requires authentication.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "papers": [
    {
      "id": "paper-uuid",
      "title": "Paper Title",
      "authors": ["Author 1"],
      "processing_status": "completed",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

#### GET /papers/:id

Get a specific paper by ID. Requires authentication.

**Response:**
```json
{
  "paper": {
    "id": "paper-uuid",
    "title": "Full Paper Title",
    "authors": ["Author 1", "Author 2"],
    "abstract": "Paper abstract...",
    "content_text": "Full extracted text...",
    "sections": {
      "abstract": "Abstract text...",
      "introduction": "Introduction text...",
      "methods": "Methods text...",
      "results": "Results text...",
      "discussion": "Discussion text..."
    },
    "figures": [
      {
        "id": "fig-1",
        "caption": "Figure 1: Description",
        "page": 3
      }
    ],
    "processing_status": "completed"
  }
}
```

### Threads

#### POST /threads/generate

Generate a thread from a paper. Requires authentication.

**Request Body:**
```json
{
  "paper_id": "paper-uuid",
  "version_type": "standard",
  "target_audience": "general",
  "custom_hashtags": ["#MyHashtag"],
  "include_figures": true
}
```

**Response:**
```json
{
  "message": "Thread generated successfully",
  "thread": {
    "id": "thread-uuid",
    "paper_id": "paper-uuid",
    "version_type": "standard",
    "target_audience": "general",
    "hook_tweet": "🧵 THREAD: Fascinating new research shows...",
    "content": [
      {
        "id": "tweet-1",
        "text": "1/ This study reveals...",
        "order": 1,
        "character_count": 156
      }
    ],
    "credits_tweet": "🔗 Read the full paper: [link] by @authors",
    "hashtags": ["#AcademicTwitter", "#Research"],
    "total_tweets": 12,
    "estimated_read_time": 4
  }
}
```

#### GET /threads

Get user's threads. Requires authentication.

**Query Parameters:**
- `paper_id` (optional): Filter by paper ID

**Response:**
```json
{
  "threads": [
    {
      "id": "thread-uuid",
      "paper_title": "Associated Paper Title",
      "version_type": "standard",
      "total_tweets": 12,
      "posted_at": null,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### GET /threads/:id

Get a specific thread. Requires authentication.

#### PUT /threads/:id

Update a thread. Requires authentication.

**Request Body:**
```json
{
  "content": [
    {
      "id": "tweet-1",
      "text": "Updated tweet text...",
      "order": 1,
      "character_count": 123
    }
  ],
  "hashtags": ["#UpdatedHashtag"],
  "hook_tweet": "Updated hook tweet...",
  "credits_tweet": "Updated credits tweet..."
}
```

#### DELETE /threads/:id

Delete a thread. Requires authentication.

#### GET /threads/:id/preview

Get a formatted preview of a thread. Requires authentication.

**Response:**
```json
{
  "preview": {
    "hook_tweet": "🧵 THREAD: ...",
    "tweets": [...],
    "credits_tweet": "🔗 Read more...",
    "hashtags": ["#Research"],
    "total_tweets": 12,
    "estimated_read_time": 4
  }
}
```

### Social Media Integration

#### POST /social/threads/:id/publish

Publish a thread to social media platforms. Requires authentication.

**Request Body:**
```json
{
  "platforms": ["twitter", "linkedin"],
  "tweet_interval": 45
}
```

**Response:**
```json
{
  "message": "Thread publishing completed",
  "results": {
    "twitter": {
      "success": true,
      "thread_id": "twitter-thread-id",
      "tweet_count": 12
    },
    "linkedin": {
      "success": true,
      "post_id": "linkedin-post-id"
    }
  }
}
```

#### GET /social/twitter/auth

Get Twitter OAuth URL. Requires authentication.

**Response:**
```json
{
  "auth_url": "https://api.twitter.com/oauth/authorize?oauth_token=...",
  "oauth_token": "oauth-token"
}
```

#### POST /social/twitter/callback

Handle Twitter OAuth callback. Requires authentication.

**Query Parameters:**
- `oauth_token`: OAuth token from Twitter
- `oauth_verifier`: OAuth verifier from Twitter

#### GET /social/linkedin/auth

Get LinkedIn OAuth URL. Requires authentication.

#### POST /social/linkedin/callback

Handle LinkedIn OAuth callback. Requires authentication.

#### GET /social/threads/:id/analytics

Get analytics for a published thread. Requires authentication.

**Response:**
```json
{
  "thread_id": "thread-uuid",
  "posted_at": "2024-01-01T00:00:00Z",
  "platforms": {
    "twitter": true,
    "linkedin": true
  },
  "live_analytics": {
    "twitter": {
      "total": {
        "likes": 156,
        "retweets": 23,
        "replies": 8,
        "impressions": 2341
      },
      "engagement_rate": 8.0
    },
    "linkedin": {
      "likes": 89,
      "comments": 12,
      "shares": 15
    }
  }
}
```

## Error Handling

The API uses standard HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

Error responses include details:

```json
{
  "error": "Detailed error message",
  "details": "Additional context (optional)"
}
```

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- Authentication endpoints: 5 requests per minute
- File upload endpoints: 10 requests per hour
- Other endpoints: 100 requests per minute

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## Development Notes

- All timestamps are in ISO 8601 format (UTC)
- File uploads are limited to 50MB
- PDF processing may take 30-60 seconds for large files
- Thread generation typically takes 10-30 seconds
- Social media posting respects platform rate limits