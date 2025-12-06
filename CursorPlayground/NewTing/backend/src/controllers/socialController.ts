import { Request, Response } from 'express';
import { TwitterService } from '../services/twitterService';
import { LinkedInService } from '../services/linkedinService';
import pool from '../models';
import { ThreadPublishRequest } from '../types';

export const publishThread = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;
    const { platforms, schedule_time, tweet_interval = 45 }: ThreadPublishRequest & { tweet_interval?: number } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!platforms || platforms.length === 0) {
      return res.status(400).json({ error: 'At least one platform is required' });
    }

    const threadResult = await pool.query(
      `SELECT t.*, p.title as paper_title, p.authors as paper_authors
       FROM threads t
       JOIN papers p ON t.paper_id = p.id
       WHERE t.id = $1 AND p.user_id = $2`,
      [id, userId]
    );

    if (threadResult.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    const thread = {
      ...threadResult.rows[0],
      content: JSON.parse(threadResult.rows[0].content),
    };

    if (thread.posted_at) {
      return res.status(400).json({ error: 'Thread has already been posted' });
    }

    const userResult = await pool.query(
      'SELECT twitter_access_token, twitter_access_token_secret, linkedin_access_token FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    const results: any = {};

    for (const platform of platforms) {
      try {
        if (platform === 'twitter') {
          if (!user.twitter_access_token || !user.twitter_access_token_secret) {
            results.twitter = { error: 'Twitter account not connected' };
            continue;
          }

          const twitterService = new TwitterService(
            user.twitter_access_token,
            user.twitter_access_token_secret
          );

          const tweetIds = await twitterService.postThread(thread, tweet_interval);

          await pool.query(
            'UPDATE threads SET twitter_thread_id = $1, posted_at = CURRENT_TIMESTAMP WHERE id = $2',
            [tweetIds[0], thread.id]
          );

          results.twitter = { success: true, thread_id: tweetIds[0], tweet_count: tweetIds.length };
        }

        if (platform === 'linkedin') {
          if (!user.linkedin_access_token) {
            results.linkedin = { error: 'LinkedIn account not connected' };
            continue;
          }

          const linkedinService = new LinkedInService(user.linkedin_access_token);

          const postId = await linkedinService.postThread(thread);

          await pool.query(
            'UPDATE threads SET linkedin_post_id = $1, posted_at = CURRENT_TIMESTAMP WHERE id = $2',
            [postId, thread.id]
          );

          results.linkedin = { success: true, post_id: postId };
        }
      } catch (error) {
        results[platform] = { error: error.message };
      }
    }

    await pool.query(
      'UPDATE threads SET updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [thread.id]
    );

    res.json({
      message: 'Thread publishing completed',
      results,
    });
  } catch (error) {
    console.error('Publish thread error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTwitterAuthUrl = async (req: Request, res: Response) => {
  try {
    const twitterService = new TwitterService();
    const authData = await twitterService.getOAuthUrl();

    req.session = req.session || {};
    req.session.twitter_oauth_token_secret = authData.oauth_token_secret;

    res.json({
      auth_url: authData.url,
      oauth_token: authData.oauth_token,
    });
  } catch (error) {
    console.error('Twitter auth URL error:', error);
    res.status(500).json({ error: 'Failed to generate Twitter auth URL' });
  }
};

export const handleTwitterCallback = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { oauth_token, oauth_verifier } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!oauth_token || !oauth_verifier) {
      return res.status(400).json({ error: 'Missing OAuth parameters' });
    }

    const oauth_token_secret = req.session?.twitter_oauth_token_secret;

    if (!oauth_token_secret) {
      return res.status(400).json({ error: 'Missing OAuth token secret from session' });
    }

    const twitterService = new TwitterService();
    const accessData = await twitterService.getAccessToken(
      oauth_token as string,
      oauth_token_secret,
      oauth_verifier as string
    );

    await pool.query(
      `UPDATE users
       SET twitter_id = $1, twitter_username = $2, twitter_access_token = $3, twitter_access_token_secret = $4, updated_at = CURRENT_TIMESTAMP
       WHERE id = $5`,
      [
        accessData.userId,
        accessData.screenName,
        accessData.accessToken,
        accessData.accessSecret,
        userId,
      ]
    );

    delete req.session?.twitter_oauth_token_secret;

    res.json({
      message: 'Twitter account connected successfully',
      twitter_username: accessData.screenName,
    });
  } catch (error) {
    console.error('Twitter callback error:', error);
    res.status(500).json({ error: 'Failed to connect Twitter account' });
  }
};

export const getLinkedInAuthUrl = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const state = `user_${userId}_${Date.now()}`;
    const authUrl = await LinkedInService.getOAuthUrl(state);

    req.session = req.session || {};
    req.session.linkedin_state = state;

    res.json({
      auth_url: authUrl,
      state,
    });
  } catch (error) {
    console.error('LinkedIn auth URL error:', error);
    res.status(500).json({ error: 'Failed to generate LinkedIn auth URL' });
  }
};

export const handleLinkedInCallback = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { code, state } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!code || !state) {
      return res.status(400).json({ error: 'Missing OAuth parameters' });
    }

    const sessionState = req.session?.linkedin_state;

    if (state !== sessionState) {
      return res.status(400).json({ error: 'Invalid state parameter' });
    }

    const accessData = await LinkedInService.getAccessToken(code as string, state as string);

    const linkedinService = new LinkedInService(accessData.access_token);
    const profile = await linkedinService.getProfile();

    await pool.query(
      `UPDATE users
       SET linkedin_id = $1, linkedin_access_token = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [profile.id, accessData.access_token, userId]
    );

    delete req.session?.linkedin_state;

    res.json({
      message: 'LinkedIn account connected successfully',
      profile: {
        id: profile.id,
        name: `${profile.firstName} ${profile.lastName}`,
      },
    });
  } catch (error) {
    console.error('LinkedIn callback error:', error);
    res.status(500).json({ error: 'Failed to connect LinkedIn account' });
  }
};

export const getThreadAnalytics = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const threadResult = await pool.query(
      `SELECT t.*, p.title as paper_title
       FROM threads t
       JOIN papers p ON t.paper_id = p.id
       WHERE t.id = $1 AND p.user_id = $2`,
      [id, userId]
    );

    if (threadResult.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    const thread = threadResult.rows[0];

    if (!thread.posted_at) {
      return res.status(400).json({ error: 'Thread has not been posted yet' });
    }

    const userResult = await pool.query(
      'SELECT twitter_access_token, twitter_access_token_secret, linkedin_access_token FROM users WHERE id = $1',
      [userId]
    );

    const user = userResult.rows[0];
    const analytics: any = {};

    if (thread.twitter_thread_id && user.twitter_access_token && user.twitter_access_token_secret) {
      try {
        const twitterService = new TwitterService(
          user.twitter_access_token,
          user.twitter_access_token_secret
        );

        const threadContent = JSON.parse(thread.content);
        const tweetIds = [thread.twitter_thread_id]; // This would need to be stored properly

        analytics.twitter = await twitterService.getThreadAnalytics(tweetIds);
      } catch (error) {
        analytics.twitter = { error: error.message };
      }
    }

    if (thread.linkedin_post_id && user.linkedin_access_token) {
      try {
        const linkedinService = new LinkedInService(user.linkedin_access_token);
        analytics.linkedin = await linkedinService.getPostAnalytics(thread.linkedin_post_id);
      } catch (error) {
        analytics.linkedin = { error: error.message };
      }
    }

    const analyticsResult = await pool.query(
      'SELECT * FROM analytics WHERE thread_id = $1 ORDER BY recorded_at DESC',
      [id]
    );

    res.json({
      thread_id: id,
      posted_at: thread.posted_at,
      platforms: {
        twitter: !!thread.twitter_thread_id,
        linkedin: !!thread.linkedin_post_id,
      },
      live_analytics: analytics,
      historical_analytics: analyticsResult.rows,
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};