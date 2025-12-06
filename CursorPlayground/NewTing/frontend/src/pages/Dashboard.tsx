import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, Eye, Edit, Trash2, Clock, Users } from 'lucide-react';
import { Paper, Thread } from '../types';
import apiService from '../services/api';

export const Dashboard: React.FC = () => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [papersResponse, threadsResponse] = await Promise.all([
        apiService.getPapers(1, 5),
        apiService.getThreads(),
      ]);

      setPapers(papersResponse.data || []);
      setThreads(threadsResponse.threads || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const deleteThread = async (threadId: string) => {
    if (!window.confirm('Are you sure you want to delete this thread?')) {
      return;
    }

    try {
      await apiService.deleteThread(threadId);
      setThreads(threads.filter(t => t.id !== threadId));
    } catch (err: any) {
      setError(err.message || 'Failed to delete thread');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <Link
          to="/upload"
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          <span>New Paper</span>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900">{papers.length}</p>
              <p className="text-gray-600">Papers Uploaded</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900">{threads.length}</p>
              <p className="text-gray-600">Threads Generated</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900">
                {threads.filter(t => t.posted_at).length}
              </p>
              <p className="text-gray-600">Threads Posted</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">Recent Papers</h2>
          </div>
          <div className="p-6">
            {papers.length > 0 ? (
              <div className="space-y-4">
                {papers.map((paper) => (
                  <div key={paper.id} className="flex items-start space-x-3">
                    <FileText className="h-5 w-5 text-gray-400 mt-1" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {paper.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        {paper.authors.slice(0, 2).join(', ')}
                        {paper.authors.length > 2 && ` +${paper.authors.length - 2} more`}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            paper.processing_status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : paper.processing_status === 'processing'
                              ? 'bg-yellow-100 text-yellow-800'
                              : paper.processing_status === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {paper.processing_status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No papers uploaded yet</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">Recent Threads</h2>
          </div>
          <div className="p-6">
            {threads.length > 0 ? (
              <div className="space-y-4">
                {threads.slice(0, 5).map((thread) => (
                  <div key={thread.id} className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {thread.paper_title || 'Untitled Paper'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {thread.version_type} • {thread.total_tweets} tweets
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            thread.posted_at
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {thread.posted_at ? 'Posted' : 'Draft'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 ml-4">
                      <Link
                        to={`/thread/${thread.id}`}
                        className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        title="View thread"
                      >
                        <Eye size={16} />
                      </Link>
                      <Link
                        to={`/thread/${thread.id}`}
                        className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                        title="Edit thread"
                      >
                        <Edit size={16} />
                      </Link>
                      <button
                        onClick={() => deleteThread(thread.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete thread"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No threads generated yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};