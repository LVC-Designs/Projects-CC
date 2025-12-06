-- SQLite Database Schema for Academic Paper to Thread Converter

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Papers table
CREATE TABLE IF NOT EXISTS papers (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    authors TEXT, -- JSON string for array
    abstract TEXT,
    full_text TEXT,
    pdf_path TEXT,
    source_type TEXT CHECK(source_type IN ('upload', 'arxiv', 'doi', 'text', 'website')) NOT NULL,
    source_identifier TEXT, -- arxiv_id, doi, url, etc.
    source_content TEXT, -- for text/website content
    processing_status TEXT CHECK(processing_status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Threads table
CREATE TABLE IF NOT EXISTS threads (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT NOT NULL,
    paper_id TEXT NOT NULL,
    version_type TEXT CHECK(version_type IN ('standard', 'detailed', 'simplified')) DEFAULT 'standard',
    target_audience TEXT CHECK(target_audience IN ('general', 'academic', 'industry')) DEFAULT 'general',
    hook_tweet TEXT NOT NULL,
    content TEXT NOT NULL, -- JSON string for tweet array
    credits_tweet TEXT,
    hashtags TEXT, -- JSON string for array
    total_tweets INTEGER NOT NULL,
    estimated_read_time INTEGER, -- in minutes
    posted_at DATETIME,
    scheduled_for DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE
);

-- Social Media Accounts table
CREATE TABLE IF NOT EXISTS social_accounts (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT NOT NULL,
    platform TEXT CHECK(platform IN ('twitter', 'linkedin')) NOT NULL,
    platform_user_id TEXT NOT NULL,
    platform_username TEXT,
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    token_expires_at DATETIME,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user_id, platform)
);

-- Thread Posts table (tracks actual posts to social media)
CREATE TABLE IF NOT EXISTS thread_posts (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    thread_id TEXT NOT NULL,
    social_account_id TEXT NOT NULL,
    platform_post_ids TEXT NOT NULL, -- JSON string for array
    posted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT CHECK(status IN ('posted', 'failed', 'deleted')) DEFAULT 'posted',
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE,
    FOREIGN KEY (social_account_id) REFERENCES social_accounts(id) ON DELETE CASCADE
);

-- Analytics table
CREATE TABLE IF NOT EXISTS analytics (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    thread_post_id TEXT NOT NULL,
    platform TEXT NOT NULL,
    metric_name TEXT NOT NULL, -- 'likes', 'retweets', 'replies', 'views', etc.
    metric_value INTEGER NOT NULL,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (thread_post_id) REFERENCES thread_posts(id) ON DELETE CASCADE
);

-- Job Queue table (for background processing)
CREATE TABLE IF NOT EXISTS job_queue (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    job_type TEXT NOT NULL, -- 'process_pdf', 'generate_thread', 'post_thread', etc.
    payload TEXT NOT NULL, -- JSON string
    status TEXT CHECK(status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
    priority INTEGER DEFAULT 0,
    attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 3,
    error_message TEXT,
    scheduled_for DATETIME DEFAULT CURRENT_TIMESTAMP,
    started_at DATETIME,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_papers_user_id ON papers(user_id);
CREATE INDEX IF NOT EXISTS idx_papers_processing_status ON papers(processing_status);
CREATE INDEX IF NOT EXISTS idx_threads_user_id ON threads(user_id);
CREATE INDEX IF NOT EXISTS idx_threads_paper_id ON threads(paper_id);
CREATE INDEX IF NOT EXISTS idx_thread_posts_thread_id ON thread_posts(thread_id);
CREATE INDEX IF NOT EXISTS idx_analytics_thread_post_id ON analytics(thread_post_id);
CREATE INDEX IF NOT EXISTS idx_job_queue_status ON job_queue(status);
CREATE INDEX IF NOT EXISTS idx_job_queue_scheduled_for ON job_queue(scheduled_for);

-- Create triggers to update updated_at timestamps
CREATE TRIGGER IF NOT EXISTS update_users_updated_at
    AFTER UPDATE ON users
    BEGIN
        UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER IF NOT EXISTS update_papers_updated_at
    AFTER UPDATE ON papers
    BEGIN
        UPDATE papers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER IF NOT EXISTS update_threads_updated_at
    AFTER UPDATE ON threads
    BEGIN
        UPDATE threads SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER IF NOT EXISTS update_social_accounts_updated_at
    AFTER UPDATE ON social_accounts
    BEGIN
        UPDATE social_accounts SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;