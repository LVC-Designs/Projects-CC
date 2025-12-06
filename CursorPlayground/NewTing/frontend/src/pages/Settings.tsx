import React, { useState } from 'react';
import { Twitter, Linkedin, Save, AlertCircle, CheckCircle } from 'lucide-react';

export const Settings: React.FC = () => {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [twitterConnected, setTwitterConnected] = useState(false);
  const [linkedinConnected, setLinkedinConnected] = useState(false);

  const handleConnectTwitter = async () => {
    try {
      // This would integrate with the actual Twitter OAuth flow
      setTwitterConnected(true);
      setMessage({ type: 'success', text: 'Twitter account connected successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to connect Twitter account' });
    }
  };

  const handleConnectLinkedIn = async () => {
    try {
      // This would integrate with the actual LinkedIn OAuth flow
      setLinkedinConnected(true);
      setMessage({ type: 'success', text: 'LinkedIn account connected successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to connect LinkedIn account' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-2">Manage your account and social media connections</p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg flex items-center ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200'
              : 'bg-red-50 border border-red-200'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5 text-green-400" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-400" />
          )}
          <p className={`ml-3 ${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
            {message.text}
          </p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Social Media Connections</h2>
          <p className="text-gray-600 mt-1">
            Connect your social media accounts to automatically post threads
          </p>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Twitter className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Twitter</h3>
                <p className="text-sm text-gray-600">
                  {twitterConnected
                    ? 'Connected to @your_twitter_handle'
                    : 'Connect your Twitter account to post threads automatically'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {twitterConnected && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Connected
                </span>
              )}
              <button
                onClick={handleConnectTwitter}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  twitterConnected
                    ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {twitterConnected ? 'Disconnect' : 'Connect'}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Linkedin className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">LinkedIn</h3>
                <p className="text-sm text-gray-600">
                  {linkedinConnected
                    ? 'Connected to your LinkedIn profile'
                    : 'Connect your LinkedIn account to share professional threads'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {linkedinConnected && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Connected
                </span>
              )}
              <button
                onClick={handleConnectLinkedIn}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  linkedinConnected
                    ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {linkedinConnected ? 'Disconnect' : 'Connect'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Thread Preferences</h2>
          <p className="text-gray-600 mt-1">Customize how your threads are generated</p>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Thread Length
            </label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="quick">Quick (5-7 tweets)</option>
              <option value="standard">Standard (10-15 tweets)</option>
              <option value="deep">Deep (20+ tweets)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Target Audience
            </label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="general">General Public</option>
              <option value="academic">Academic Community</option>
              <option value="specialist">Field Specialists</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Hashtags
            </label>
            <input
              type="text"
              placeholder="#AcademicTwitter, #Research, #Science"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Separate hashtags with commas. These will be added to all threads by default.
            </p>
          </div>

          <div className="flex items-center">
            <input
              id="auto-post"
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="auto-post" className="ml-2 block text-sm text-gray-700">
              Automatically post threads after generation (not recommended for beginners)
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="include-figures"
              type="checkbox"
              defaultChecked
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="include-figures" className="ml-2 block text-sm text-gray-700">
              Include figures and charts in threads when available
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => {
            setSaving(true);
            setTimeout(() => {
              setSaving(false);
              setMessage({ type: 'success', text: 'Settings saved successfully!' });
            }, 1000);
          }}
          disabled={saving}
          className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <Save size={16} />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>
    </div>
  );
};