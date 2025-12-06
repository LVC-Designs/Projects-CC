import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Send, ArrowLeft, Edit2, Hash } from 'lucide-react';
import { Thread } from '../types';
import apiService from '../services/api';

export const ThreadEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [thread, setThread] = useState<Thread | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingTweet, setEditingTweet] = useState<string | null>(null);
  const [editingHook, setEditingHook] = useState(false);
  const [editingCredits, setEditingCredits] = useState(false);
  const [editingHashtags, setEditingHashtags] = useState(false);

  const loadThread = async () => {
    try {
      setLoading(true);
      const response = await apiService.getThread(id!);
      setThread(response.thread);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load thread');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadThread();
    }
  }, [id]);

  const saveThread = async () => {
    if (!thread) return;

    try {
      setSaving(true);
      await apiService.updateThread(thread.id, {
        content: thread.content,
        hashtags: thread.hashtags,
        hook_tweet: thread.hook_tweet,
        credits_tweet: thread.credits_tweet,
      });
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save thread');
    } finally {
      setSaving(false);
    }
  };

  const updateTweet = (tweetId: string, newText: string) => {
    if (!thread) return;

    const updatedContent = thread.content.map(tweet =>
      tweet.id === tweetId
        ? { ...tweet, text: newText, character_count: newText.length }
        : tweet
    );

    setThread({
      ...thread,
      content: updatedContent,
    });
  };

  const updateHookTweet = (newText: string) => {
    if (!thread) return;
    setThread({ ...thread, hook_tweet: newText });
  };

  const updateCreditsTweet = (newText: string) => {
    if (!thread) return;
    setThread({ ...thread, credits_tweet: newText });
  };

  const updateHashtags = (newHashtags: string) => {
    if (!thread) return;
    const hashtagArray = newHashtags
      .split(/[,\s]+/)
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .map(tag => tag.startsWith('#') ? tag : `#${tag}`);

    setThread({ ...thread, hashtags: hashtagArray });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Thread not found</p>
      </div>
    );
  }

  const getCharacterColor = (count: number) => {
    if (count > 280) return 'text-red-600';
    if (count > 260) return 'text-yellow-600';
    return 'text-gray-500';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft size={20} />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Thread Editor</h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={saveThread}
            disabled={saving}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
          <button
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Send size={16} />
            <span>Publish</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Hook Tweet</h2>
              <button
                onClick={() => setEditingHook(!editingHook)}
                className="text-blue-600 hover:text-blue-700"
              >
                <Edit2 size={16} />
              </button>
            </div>

            {editingHook ? (
              <div className="space-y-2">
                <textarea
                  value={thread.hook_tweet}
                  onChange={(e) => updateHookTweet(e.target.value)}
                  onBlur={() => setEditingHook(false)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={3}
                  autoFocus
                />
                <p className={`text-sm ${getCharacterColor(thread.hook_tweet.length)}`}>
                  {thread.hook_tweet.length}/280 characters
                </p>
              </div>
            ) : (
              <div
                onClick={() => setEditingHook(true)}
                className="p-3 border border-gray-200 rounded-md cursor-text hover:border-gray-300"
              >
                <p className="text-gray-900">{thread.hook_tweet}</p>
                <p className={`text-sm mt-2 ${getCharacterColor(thread.hook_tweet.length)}`}>
                  {thread.hook_tweet.length}/280 characters
                </p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {thread.content.map((tweet, index) => (
              <div key={tweet.id} className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-md font-medium text-gray-900">
                    Tweet {index + 1}
                  </h3>
                  <button
                    onClick={() => setEditingTweet(editingTweet === tweet.id ? null : tweet.id)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Edit2 size={16} />
                  </button>
                </div>

                {editingTweet === tweet.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={tweet.text}
                      onChange={(e) => updateTweet(tweet.id, e.target.value)}
                      onBlur={() => setEditingTweet(null)}
                      className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      rows={3}
                      autoFocus
                    />
                    <p className={`text-sm ${getCharacterColor(tweet.character_count)}`}>
                      {tweet.character_count}/280 characters
                    </p>
                  </div>
                ) : (
                  <div
                    onClick={() => setEditingTweet(tweet.id)}
                    className="p-3 border border-gray-200 rounded-md cursor-text hover:border-gray-300"
                  >
                    <p className="text-gray-900">{tweet.text}</p>
                    <p className={`text-sm mt-2 ${getCharacterColor(tweet.character_count)}`}>
                      {tweet.character_count}/280 characters
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Credits Tweet</h2>
              <button
                onClick={() => setEditingCredits(!editingCredits)}
                className="text-blue-600 hover:text-blue-700"
              >
                <Edit2 size={16} />
              </button>
            </div>

            {editingCredits ? (
              <div className="space-y-2">
                <textarea
                  value={thread.credits_tweet}
                  onChange={(e) => updateCreditsTweet(e.target.value)}
                  onBlur={() => setEditingCredits(false)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={3}
                  autoFocus
                />
                <p className={`text-sm ${getCharacterColor(thread.credits_tweet.length)}`}>
                  {thread.credits_tweet.length}/280 characters
                </p>
              </div>
            ) : (
              <div
                onClick={() => setEditingCredits(true)}
                className="p-3 border border-gray-200 rounded-md cursor-text hover:border-gray-300"
              >
                <p className="text-gray-900">{thread.credits_tweet}</p>
                <p className={`text-sm mt-2 ${getCharacterColor(thread.credits_tweet.length)}`}>
                  {thread.credits_tweet.length}/280 characters
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Thread Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Tweets:</span>
                <span className="font-medium">{thread.total_tweets}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Version:</span>
                <span className="font-medium capitalize">{thread.version_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Audience:</span>
                <span className="font-medium capitalize">{thread.target_audience}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Read Time:</span>
                <span className="font-medium">{thread.estimated_read_time} min</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Hashtags</h3>
              <button
                onClick={() => setEditingHashtags(!editingHashtags)}
                className="text-blue-600 hover:text-blue-700"
              >
                <Hash size={16} />
              </button>
            </div>

            {editingHashtags ? (
              <div className="space-y-2">
                <textarea
                  value={thread.hashtags.join(', ')}
                  onChange={(e) => updateHashtags(e.target.value)}
                  onBlur={() => setEditingHashtags(false)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={3}
                  placeholder="Enter hashtags separated by commas"
                  autoFocus
                />
                <p className="text-sm text-gray-500">
                  Separate hashtags with commas
                </p>
              </div>
            ) : (
              <div
                onClick={() => setEditingHashtags(true)}
                className="cursor-text"
              >
                <div className="flex flex-wrap gap-2">
                  {thread.hashtags.map((hashtag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {hashtag}
                    </span>
                  ))}
                </div>
                {thread.hashtags.length === 0 && (
                  <p className="text-gray-500 text-sm">No hashtags added</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};