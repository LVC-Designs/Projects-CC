-- Database schema for Academic Paper Thread Converter

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  twitter_id VARCHAR(255),
  twitter_username VARCHAR(255),
  twitter_access_token VARCHAR(255),
  twitter_access_token_secret VARCHAR(255),
  linkedin_id VARCHAR(255),
  linkedin_access_token VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Papers table
CREATE TABLE papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  authors TEXT[], -- Array of author names
  doi VARCHAR(255),
  arxiv_id VARCHAR(255),
  pdf_url VARCHAR(500),
  pdf_path VARCHAR(500), -- Local file path
  abstract TEXT,
  content_text TEXT, -- Extracted text content
  sections JSONB, -- Structured sections (abstract, methods, results, etc.)
  figures JSONB, -- Array of figure metadata
  upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  embargo_until TIMESTAMP,
  processing_status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Threads table
CREATE TABLE threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paper_id UUID NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
  version_type VARCHAR(50) NOT NULL, -- quick, standard, deep
  content JSONB NOT NULL, -- Array of tweet objects with text, images, etc.
  hashtags TEXT[], -- Array of hashtags
  hook_tweet TEXT, -- The opening tweet
  credits_tweet TEXT, -- The closing tweet with credits
  total_tweets INTEGER,
  estimated_read_time INTEGER, -- In minutes
  target_audience VARCHAR(50), -- general, academic, specialist
  posted_at TIMESTAMP,
  twitter_thread_id VARCHAR(255), -- Twitter thread ID if posted
  linkedin_post_id VARCHAR(255), -- LinkedIn post ID if posted
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Analytics table
CREATE TABLE analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL, -- twitter, linkedin
  likes INTEGER DEFAULT 0,
  retweets INTEGER DEFAULT 0,
  replies INTEGER DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  engagement_rate DECIMAL(5,2), -- Percentage
  click_through_rate DECIMAL(5,2), -- Percentage
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Author mentions table (for tagging co-authors)
CREATE TABLE author_mentions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paper_id UUID NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
  author_name VARCHAR(255) NOT NULL,
  twitter_handle VARCHAR(255),
  linkedin_profile VARCHAR(255),
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Job queue table (for async processing)
CREATE TABLE job_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type VARCHAR(100) NOT NULL, -- pdf_processing, thread_generation, posting
  payload JSONB NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 3,
  error_message TEXT,
  scheduled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_twitter_id ON users(twitter_id);
CREATE INDEX idx_papers_user_id ON papers(user_id);
CREATE INDEX idx_papers_doi ON papers(doi);
CREATE INDEX idx_papers_arxiv_id ON papers(arxiv_id);
CREATE INDEX idx_papers_status ON papers(processing_status);
CREATE INDEX idx_threads_paper_id ON threads(paper_id);
CREATE INDEX idx_threads_posted_at ON threads(posted_at);
CREATE INDEX idx_analytics_thread_id ON analytics(thread_id);
CREATE INDEX idx_analytics_platform ON analytics(platform);
CREATE INDEX idx_author_mentions_paper_id ON author_mentions(paper_id);
CREATE INDEX idx_job_queue_status ON job_queue(status);
CREATE INDEX idx_job_queue_job_type ON job_queue(job_type);

-- Triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_papers_updated_at BEFORE UPDATE ON papers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_threads_updated_at BEFORE UPDATE ON threads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();