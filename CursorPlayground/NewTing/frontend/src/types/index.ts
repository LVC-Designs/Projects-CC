export interface User {
  id: string;
  email: string;
  twitter_username?: string;
  created_at: string;
}

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  doi?: string;
  arxiv_id?: string;
  abstract?: string;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  upload_date: string;
  created_at: string;
}

export interface Tweet {
  id: string;
  text: string;
  images?: string[];
  order: number;
  character_count: number;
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
  posted_at?: string;
  twitter_thread_id?: string;
  linkedin_post_id?: string;
  created_at: string;
  updated_at: string;
  paper_title?: string;
  paper_authors?: string[];
}

export interface ThreadGenerationRequest {
  paper_id: string;
  version_type: 'quick' | 'standard' | 'deep';
  target_audience: 'general' | 'academic' | 'specialist';
  custom_hashtags?: string[];
  include_figures?: boolean;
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

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}