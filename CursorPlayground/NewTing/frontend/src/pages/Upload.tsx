import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, FileText, Link as LinkIcon, AlertCircle, Type, Globe } from 'lucide-react';
// import { Paper } from '../types';
import apiService from '../services/api';

export const Upload: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'upload' | 'arxiv' | 'doi' | 'text' | 'website'>('upload');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [arxivId, setArxivId] = useState('');
  const [doi, setDoi] = useState('');
  const [textContent, setTextContent] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');

  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setUploadProgress(0);

      const response = await apiService.uploadPDF(file, (progress) => {
        setUploadProgress(progress);
      });

      if (response.paper) {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Upload failed');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    multiple: false,
  });

  const handleArxivSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arxivId.trim()) return;

    try {
      setLoading(true);
      setError(null);

      const response = await apiService.fetchArxivPaper(arxivId.trim());
      if (response.paper) {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to fetch ArXiv paper');
    } finally {
      setLoading(false);
    }
  };

  const handleDoiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doi.trim()) return;

    try {
      setLoading(true);
      setError(null);

      const response = await apiService.fetchDOIPaper(doi.trim());
      if (response.paper) {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to fetch DOI paper');
    } finally {
      setLoading(false);
    }
  };

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textContent.trim()) return;

    try {
      setLoading(true);
      setError(null);

      const response = await apiService.submitTextContent(textContent.trim());
      if (response.paper) {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to process text content');
    } finally {
      setLoading(false);
    }
  };

  const handleWebsiteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!websiteUrl.trim()) return;

    try {
      setLoading(true);
      setError(null);

      const response = await apiService.submitWebsiteUrl(websiteUrl.trim());
      if (response.paper) {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to process website content');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Create Thread Content</h1>
        <p className="text-gray-600">
          Upload a PDF, provide an ArXiv ID, enter a DOI, paste text content, or submit a website URL to get started
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="border-b">
          <div className="px-6 py-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">📚 Academic Papers</h3>
                <p className="text-sm text-gray-600 mb-4">Upload research papers and academic documents</p>
                <div className="space-y-2">
                  <button
                    onClick={() => setActiveTab('upload')}
                    className={`w-full flex items-center space-x-2 px-3 py-2 rounded-md text-left text-sm font-medium transition-colors ${
                      activeTab === 'upload'
                        ? 'bg-blue-100 text-blue-700 border border-blue-300'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <UploadIcon size={16} />
                    <span>Upload PDF</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('arxiv')}
                    className={`w-full flex items-center space-x-2 px-3 py-2 rounded-md text-left text-sm font-medium transition-colors ${
                      activeTab === 'arxiv'
                        ? 'bg-blue-100 text-blue-700 border border-blue-300'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <LinkIcon size={16} />
                    <span>ArXiv ID</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('doi')}
                    className={`w-full flex items-center space-x-2 px-3 py-2 rounded-md text-left text-sm font-medium transition-colors ${
                      activeTab === 'doi'
                        ? 'bg-blue-100 text-blue-700 border border-blue-300'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <FileText size={16} />
                    <span>DOI</span>
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">🌐 General Content</h3>
                <p className="text-sm text-gray-600 mb-4">Process any text content or web articles</p>
                <div className="space-y-2">
                  <button
                    onClick={() => setActiveTab('text')}
                    className={`w-full flex items-center space-x-2 px-3 py-2 rounded-md text-left text-sm font-medium transition-colors ${
                      activeTab === 'text'
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Type size={16} />
                    <span>Text/Article</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('website')}
                    className={`w-full flex items-center space-x-2 px-3 py-2 rounded-md text-left text-sm font-medium transition-colors ${
                      activeTab === 'website'
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Globe size={16} />
                    <span>Website URL</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-400" />
                <p className="ml-3 text-red-800">{error}</p>
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <div>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-blue-400 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input {...getInputProps()} />
                <UploadIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {isDragActive ? 'Drop the PDF here' : 'Upload PDF file'}
                </h3>
                <p className="text-gray-500">
                  Drag and drop your PDF file here, or click to select
                </p>
                <p className="text-sm text-gray-400 mt-2">Max file size: 50MB</p>
              </div>

              {loading && uploadProgress > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Uploading...</span>
                    <span className="text-sm text-gray-600">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'arxiv' && (
            <div>
              <form onSubmit={handleArxivSubmit} className="space-y-4">
                <div>
                  <label htmlFor="arxiv-id" className="block text-sm font-medium text-gray-700 mb-2">
                    ArXiv ID
                  </label>
                  <input
                    type="text"
                    id="arxiv-id"
                    value={arxivId}
                    onChange={(e) => setArxivId(e.target.value)}
                    placeholder="e.g., 2301.07041 or arxiv:2301.07041"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Enter the ArXiv ID (e.g., 2301.07041) or paste the full ArXiv URL
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={loading || !arxivId.trim()}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Fetching...' : 'Fetch ArXiv Paper'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'doi' && (
            <div>
              <form onSubmit={handleDoiSubmit} className="space-y-4">
                <div>
                  <label htmlFor="doi" className="block text-sm font-medium text-gray-700 mb-2">
                    DOI
                  </label>
                  <input
                    type="text"
                    id="doi"
                    value={doi}
                    onChange={(e) => setDoi(e.target.value)}
                    placeholder="e.g., 10.1038/nature12373"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Enter the DOI (e.g., 10.1038/nature12373) or paste the full DOI URL
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={loading || !doi.trim()}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Fetching...' : 'Fetch DOI Paper'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'text' && (
            <div>
              <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-amber-400" />
                  <p className="ml-3 text-amber-800 text-sm">
                    <strong>Token Usage Warning:</strong> Processing large text content will consume more AI tokens and may increase processing costs.
                  </p>
                </div>
              </div>
              <form onSubmit={handleTextSubmit} className="space-y-4">
                <div>
                  <label htmlFor="text-content" className="block text-sm font-medium text-gray-700 mb-2">
                    Text/Article Content
                  </label>
                  <textarea
                    id="text-content"
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="Paste your article, blog post, or any text content here..."
                    rows={10}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                    disabled={loading}
                  />
                  <div className="flex justify-between items-center mt-1">
                    <p className="text-sm text-gray-500">
                      Paste any text content you want to convert into a thread
                    </p>
                    <p className="text-sm text-gray-400">
                      {textContent.length} characters
                    </p>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !textContent.trim()}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Processing...' : 'Process Text Content'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'website' && (
            <div>
              <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-amber-400" />
                  <p className="ml-3 text-amber-800 text-sm">
                    <strong>Token Usage Warning:</strong> Fetching and processing website content will consume AI tokens for content extraction and summarization.
                  </p>
                </div>
              </div>
              <form onSubmit={handleWebsiteSubmit} className="space-y-4">
                <div>
                  <label htmlFor="website-url" className="block text-sm font-medium text-gray-700 mb-2">
                    Website URL
                  </label>
                  <input
                    type="url"
                    id="website-url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://example.com/article"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Enter a website URL to fetch and summarize its content into a thread
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={loading || !websiteUrl.trim()}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Fetching...' : 'Fetch Website Content'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};