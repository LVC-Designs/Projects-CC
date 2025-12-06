export interface User {
  id: string;
  email: string;
  password_hash?: string;
  twitter_id?: string;
  twitter_username?: string;
  twitter_access_token?: string;
  twitter_access_token_secret?: string;
  linkedin_id?: string;
  linkedin_access_token?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Paper {
  id: string;
  user_id: string;
  title: string;
  authors: string[];
  doi?: string;
  arxiv_id?: string;
  pdf_url?: string;
  pdf_path?: string;
  abstract?: string;
  content_text?: string;
  sections?: PaperSections;
  figures?: Figure[];
  upload_date: Date;
  embargo_until?: Date;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  error_message?: string;
  created_at: Date;
  updated_at: Date;
}

export interface PaperSections {
  abstract?: string;
  introduction?: string;
  methods?: string;
  results?: string;
  discussion?: string;
  conclusion?: string;
  references?: string;
  [key: string]: string | undefined;
}

export interface Figure {
  id: string;
  caption: string;
  page: number;
  bbox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  image_url?: string;
  image_path?: string;
}

export interface Thread {
  id: string;
  paper_id: string;
  version_type: 'quick' | 'standard' | 'deep';
  content: Tweet[];
  hashtags: string[];
  hook_tweet: string;
  credits_tweet: string;
  total_tweets: number;
  estimated_read_time: number;
  target_audience: 'general' | 'academic' | 'specialist';
  posted_at?: Date;
  twitter_thread_id?: string;
  linkedin_post_id?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Tweet {
  id: string;
  text: string;
  images?: string[];
  order: number;
  character_count: number;
}

export interface Analytics {
  id: string;
  thread_id: string;
  platform: 'twitter' | 'linkedin';
  likes: number;
  retweets: number;
  replies: number;
  impressions: number;
  engagement_rate?: number;
  click_through_rate?: number;
  recorded_at: Date;
}

export interface AuthorMention {
  id: string;
  paper_id: string;
  author_name: string;
  twitter_handle?: string;
  linkedin_profile?: string;
  verified: boolean;
  created_at: Date;
}

export interface JobQueue {
  id: string;
  job_type: 'pdf_processing' | 'thread_generation' | 'posting';
  payload: any;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  attempts: number;
  max_attempts: number;
  error_message?: string;
  scheduled_at: Date;
  started_at?: Date;
  completed_at?: Date;
  created_at: Date;
}

export interface ThreadGenerationRequest {
  paper_id: string;
  version_type: 'quick' | 'standard' | 'deep';
  target_audience: 'general' | 'academic' | 'specialist';
  custom_hashtags?: string[];
  include_figures?: boolean;
}

export interface ThreadPublishRequest {
  thread_id: string;
  platforms: ('twitter' | 'linkedin')[];
  schedule_time?: Date;
  tweet_interval?: number;
}

export interface ApiResponse<T = any> {
  message?: string;
  error?: string;
  data?: T;
  [key: string]: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}