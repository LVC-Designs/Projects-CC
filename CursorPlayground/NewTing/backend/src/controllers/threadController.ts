import { Request, Response } from 'express';
import { ThreadGenerationService } from '../services/threadGenerationService';
import pool from '../models';
import { ThreadGenerationRequest } from '../types';

const threadService = new ThreadGenerationService();

export const generateThread = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      paper_id,
      version_type = 'standard',
      target_audience = 'general',
      custom_hashtags = [],
      include_figures = true,
    }: ThreadGenerationRequest & { custom_hashtags?: string[]; include_figures?: boolean } = req.body;

    if (!paper_id) {
      return res.status(400).json({ error: 'Paper ID is required' });
    }

    if (!['quick', 'standard', 'deep'].includes(version_type)) {
      return res.status(400).json({ error: 'Invalid version type' });
    }

    if (!['general', 'academic', 'specialist'].includes(target_audience)) {
      return res.status(400).json({ error: 'Invalid target audience' });
    }

    const paperResult = await pool.query(
      'SELECT * FROM papers WHERE id = $1 AND user_id = $2',
      [paper_id, userId]
    );

    if (paperResult.rows.length === 0) {
      return res.status(404).json({ error: 'Paper not found' });
    }

    const paper = paperResult.rows[0];

    if (paper.processing_status !== 'completed') {
      return res.status(400).json({
        error: 'Paper processing not completed',
        status: paper.processing_status,
      });
    }

    const request: ThreadGenerationRequest = {
      paper_id,
      version_type,
      target_audience,
      custom_hashtags,
      include_figures,
    };

    const threadData = await threadService.generateThread(paper, request);

    if (custom_hashtags && custom_hashtags.length > 0) {
      threadData.hashtags = [...new Set([...threadData.hashtags, ...custom_hashtags])];
    }

    const savedThread = await threadService.saveThread(threadData);

    res.status(201).json({
      message: 'Thread generated successfully',
      thread: savedThread,
    });
  } catch (error) {
    console.error('Thread generation error:', error);
    res.status(500).json({
      error: 'Failed to generate thread',
      details: error.message,
    });
  }
};

export const getThreads = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { paper_id } = req.query;

    let query = `
      SELECT t.*, p.title as paper_title, p.authors as paper_authors
      FROM threads t
      JOIN papers p ON t.paper_id = p.id
      WHERE p.user_id = $1
    `;
    const values = [userId];

    if (paper_id) {
      query += ' AND t.paper_id = $2';
      values.push(paper_id as string);
    }

    query += ' ORDER BY t.created_at DESC';

    const result = await pool.query(query, values);

    const threads = result.rows.map(row => ({
      ...row,
      content: JSON.parse(row.content),
    }));

    res.json({ threads });
  } catch (error) {
    console.error('Get threads error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getThread = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(
      `SELECT t.*, p.title as paper_title, p.authors as paper_authors
       FROM threads t
       JOIN papers p ON t.paper_id = p.id
       WHERE t.id = $1 AND p.user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    const thread = {
      ...result.rows[0],
      content: JSON.parse(result.rows[0].content),
    };

    res.json({ thread });
  } catch (error) {
    console.error('Get thread error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateThread = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const threadResult = await pool.query(
      `SELECT t.* FROM threads t
       JOIN papers p ON t.paper_id = p.id
       WHERE t.id = $1 AND p.user_id = $2`,
      [id, userId]
    );

    if (threadResult.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    const { content, hashtags, hook_tweet, credits_tweet } = req.body;

    const updates: any = {};
    if (content) updates.content = content;
    if (hashtags) updates.hashtags = hashtags;
    if (hook_tweet) updates.hook_tweet = hook_tweet;
    if (credits_tweet) updates.credits_tweet = credits_tweet;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    const updatedThread = await threadService.updateThread(id, updates);

    res.json({
      message: 'Thread updated successfully',
      thread: updatedThread,
    });
  } catch (error) {
    console.error('Update thread error:', error);
    res.status(500).json({
      error: 'Failed to update thread',
      details: error.message,
    });
  }
};

export const deleteThread = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(
      `DELETE FROM threads
       WHERE id = $1 AND EXISTS (
         SELECT 1 FROM papers p WHERE p.id = threads.paper_id AND p.user_id = $2
       )
       RETURNING id`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    res.json({ message: 'Thread deleted successfully' });
  } catch (error) {
    console.error('Delete thread error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const previewThread = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(
      `SELECT t.*, p.title as paper_title, p.authors as paper_authors
       FROM threads t
       JOIN papers p ON t.paper_id = p.id
       WHERE t.id = $1 AND p.user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    const thread = {
      ...result.rows[0],
      content: JSON.parse(result.rows[0].content),
    };

    const preview = {
      hook_tweet: thread.hook_tweet,
      tweets: thread.content,
      credits_tweet: thread.credits_tweet,
      hashtags: thread.hashtags,
      total_tweets: thread.total_tweets,
      estimated_read_time: thread.estimated_read_time,
      paper_title: thread.paper_title,
      paper_authors: thread.paper_authors,
    };

    res.json({ preview });
  } catch (error) {
    console.error('Preview thread error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};