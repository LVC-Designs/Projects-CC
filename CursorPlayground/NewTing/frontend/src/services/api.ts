import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { Paper, Thread, ThreadGenerationRequest, ApiResponse, PaginatedResponse } from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  async uploadPDF(file: File, onProgress?: (progress: number) => void): Promise<ApiResponse<Paper>> {
    const formData = new FormData();
    formData.append('file', file);

    const config: AxiosRequestConfig = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };

    if (onProgress) {
      config.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / (progressEvent.total || 1)
        );
        onProgress(percentCompleted);
      };
    }

    const response = await this.api.post('/api/papers/upload', formData, config);
    return response.data;
  }

  async fetchArxivPaper(arxivId: string): Promise<ApiResponse<Paper>> {
    const response = await this.api.post('/api/papers/fetch-arxiv', {
      arxiv_id: arxivId,
    });
    return response.data;
  }

  async fetchDOIPaper(doi: string): Promise<ApiResponse<Paper>> {
    const response = await this.api.post('/api/papers/fetch-doi', {
      doi,
    });
    return response.data;
  }

  async submitTextContent(content: string): Promise<ApiResponse<Paper>> {
    const response = await this.api.post('/api/papers/submit-text', {
      content,
    });
    return response.data;
  }

  async submitWebsiteUrl(url: string): Promise<ApiResponse<Paper>> {
    const response = await this.api.post('/api/papers/submit-website', {
      url,
    });
    return response.data;
  }

  async getPapers(page: number = 1, limit: number = 10): Promise<PaginatedResponse<Paper>> {
    const response = await this.api.get(`/api/papers?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getPaper(id: string): Promise<ApiResponse<Paper>> {
    const response = await this.api.get(`/api/papers/${id}`);
    return response.data;
  }

  async generateThread(request: ThreadGenerationRequest): Promise<ApiResponse<Thread>> {
    const response = await this.api.post('/api/threads/generate', request);
    return response.data;
  }

  async getThreads(paperId?: string): Promise<ApiResponse<Thread[]>> {
    const params = paperId ? { paper_id: paperId } : {};
    const response = await this.api.get('/api/threads', { params });
    return response.data;
  }

  async getThread(id: string): Promise<ApiResponse<Thread>> {
    const response = await this.api.get(`/api/threads/${id}`);
    return response.data;
  }

  async updateThread(id: string, updates: Partial<Thread>): Promise<ApiResponse<Thread>> {
    const response = await this.api.put(`/api/threads/${id}`, updates);
    return response.data;
  }

  async deleteThread(id: string): Promise<ApiResponse> {
    const response = await this.api.delete(`/api/threads/${id}`);
    return response.data;
  }

  async previewThread(id: string): Promise<ApiResponse> {
    const response = await this.api.get(`/api/threads/${id}/preview`);
    return response.data;
  }

  async publishThread(id: string, platforms: string[], scheduleTime?: Date): Promise<ApiResponse> {
    const response = await this.api.post(`/api/threads/${id}/publish`, {
      platforms,
      schedule_time: scheduleTime,
    });
    return response.data;
  }

  async getAnalytics(threadId: string): Promise<ApiResponse> {
    const response = await this.api.get(`/api/threads/${threadId}/analytics`);
    return response.data;
  }

  async login(email: string, password: string): Promise<ApiResponse> {
    const response = await this.api.post('/api/auth/login', {
      email,
      password,
    });
    return response.data;
  }

  async register(email: string, password: string): Promise<ApiResponse> {
    const response = await this.api.post('/api/auth/register', {
      email,
      password,
    });
    return response.data;
  }

  async connectTwitter(): Promise<ApiResponse> {
    const response = await this.api.post('/api/auth/twitter');
    return response.data;
  }

  async connectLinkedIn(): Promise<ApiResponse> {
    const response = await this.api.post('/api/auth/linkedin');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;