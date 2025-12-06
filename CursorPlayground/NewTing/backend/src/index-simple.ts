import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Mock API endpoints for testing
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (email && password) {
    res.json({
      message: 'Login successful',
      token: 'mock-jwt-token-12345',
      user: {
        id: 'user-123',
        email: email,
        created_at: new Date().toISOString(),
      },
    });
  } else {
    res.status(400).json({ error: 'Email and password are required' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body;

  if (email && password) {
    res.json({
      message: 'User registered successfully',
      token: 'mock-jwt-token-12345',
      user: {
        id: 'user-123',
        email: email,
        created_at: new Date().toISOString(),
      },
    });
  } else {
    res.status(400).json({ error: 'Email and password are required' });
  }
});

app.get('/api/papers', (req, res) => {
  res.json({
    papers: [
      {
        id: 'paper-1',
        title: 'Deep Learning for Natural Language Processing',
        authors: ['John Smith', 'Jane Doe'],
        processing_status: 'completed',
        created_at: new Date().toISOString(),
      },
      {
        id: 'paper-2',
        title: 'Quantum Computing Applications in Machine Learning',
        authors: ['Alice Johnson', 'Bob Wilson'],
        processing_status: 'completed',
        created_at: new Date().toISOString(),
      },
    ],
    pagination: {
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
    },
  });
});

app.get('/api/threads', (req, res) => {
  res.json({
    threads: [
      {
        id: 'thread-1',
        paper_title: 'Deep Learning for Natural Language Processing',
        version_type: 'standard',
        total_tweets: 12,
        posted_at: null,
        created_at: new Date().toISOString(),
      },
      {
        id: 'thread-2',
        paper_title: 'Quantum Computing Applications in Machine Learning',
        version_type: 'deep',
        total_tweets: 18,
        posted_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      },
    ],
  });
});

app.get('/api/threads/:id', (req, res) => {
  const { id } = req.params;

  res.json({
    thread: {
      id: id,
      paper_id: 'paper-1',
      paper_title: 'Deep Learning for Natural Language Processing',
      paper_authors: ['John Smith', 'Jane Doe'],
      version_type: 'standard',
      target_audience: 'general',
      hook_tweet: '🧵 THREAD: New breakthrough in deep learning for NLP! This research changes everything we know about language models. Here\'s what you need to know 👇',
      content: [
        {
          id: 'tweet-1',
          text: '1/ Traditional NLP models struggle with context understanding. This new approach solves that by introducing a novel attention mechanism.',
          order: 1,
          character_count: 146,
        },
        {
          id: 'tweet-2',
          text: '2/ The key innovation is a hierarchical attention system that processes text at multiple levels - words, sentences, and paragraphs simultaneously.',
          order: 2,
          character_count: 156,
        },
        {
          id: 'tweet-3',
          text: '3/ Results show 23% improvement in accuracy on standard benchmarks compared to BERT and GPT models. This is huge for the field! 📊',
          order: 3,
          character_count: 139,
        },
      ],
      credits_tweet: '🔗 Read the full paper: arxiv.org/abs/2024.01234 by @johnsmith_ai @janedoe_research\n\n#MachineLearning #NLP #DeepLearning #AI',
      hashtags: ['#MachineLearning', '#NLP', '#DeepLearning', '#AI', '#AcademicTwitter'],
      total_tweets: 5,
      estimated_read_time: 2,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  });
});

app.post('/api/papers/upload', (req, res) => {
  res.json({
    message: 'Paper uploaded and processed successfully',
    paper: {
      id: 'paper-new',
      title: 'Uploaded Paper Title',
      authors: ['Research Author'],
      processing_status: 'completed',
      created_at: new Date().toISOString(),
    },
  });
});

app.post('/api/papers/submit-text', (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Text content is required' });
  }

  res.json({
    message: 'Text content processed successfully',
    paper: {
      id: 'paper-text-' + Date.now(),
      title: 'Text Content: ' + content.substring(0, 50) + (content.length > 50 ? '...' : ''),
      authors: ['Content Author'],
      processing_status: 'completed',
      content_type: 'text',
      source_content: content,
      created_at: new Date().toISOString(),
    },
  });
});

app.post('/api/papers/submit-website', (req, res) => {
  const { url } = req.body;

  if (!url || !url.trim()) {
    return res.status(400).json({ error: 'Website URL is required' });
  }

  try {
    new URL(url);
  } catch (error) {
    return res.status(400).json({ error: 'Invalid URL format' });
  }

  res.json({
    message: 'Website content fetched and processed successfully',
    paper: {
      id: 'paper-web-' + Date.now(),
      title: 'Website Content: ' + url,
      authors: ['Web Content'],
      processing_status: 'completed',
      content_type: 'website',
      source_url: url,
      created_at: new Date().toISOString(),
    },
  });
});

app.post('/api/papers/fetch-arxiv', (req, res) => {
  const { arxiv_id } = req.body;

  if (!arxiv_id || !arxiv_id.trim()) {
    return res.status(400).json({ error: 'ArXiv ID is required' });
  }

  res.json({
    message: 'ArXiv paper fetched successfully',
    paper: {
      id: 'paper-arxiv-' + Date.now(),
      title: 'ArXiv Paper: ' + arxiv_id,
      authors: ['ArXiv Author'],
      processing_status: 'completed',
      content_type: 'arxiv',
      arxiv_id: arxiv_id,
      created_at: new Date().toISOString(),
    },
  });
});

app.post('/api/papers/fetch-doi', (req, res) => {
  const { doi } = req.body;

  if (!doi || !doi.trim()) {
    return res.status(400).json({ error: 'DOI is required' });
  }

  res.json({
    message: 'DOI paper fetched successfully',
    paper: {
      id: 'paper-doi-' + Date.now(),
      title: 'DOI Paper: ' + doi,
      authors: ['DOI Author'],
      processing_status: 'completed',
      content_type: 'doi',
      doi: doi,
      created_at: new Date().toISOString(),
    },
  });
});

app.post('/api/threads/generate', (req, res) => {
  const { paper_id, version_type = 'standard', target_audience = 'general' } = req.body;

  res.json({
    message: 'Thread generated successfully',
    thread: {
      id: 'thread-new',
      paper_id: paper_id,
      version_type: version_type,
      target_audience: target_audience,
      hook_tweet: '🧵 THREAD: Exciting new research findings! This study reveals fascinating insights. Let me break it down for you 👇',
      content: [
        {
          id: 'tweet-1',
          text: '1/ The research tackles a fundamental problem that has puzzled scientists for decades.',
          order: 1,
          character_count: 98,
        },
        {
          id: 'tweet-2',
          text: '2/ Using innovative methodology, the team discovered surprising patterns in their data.',
          order: 2,
          character_count: 95,
        },
      ],
      credits_tweet: '🔗 Full paper link coming soon! Great work by the research team.\n\n#Research #Science #Innovation',
      hashtags: ['#Research', '#Science', '#Innovation', '#AcademicTwitter'],
      total_tweets: 4,
      estimated_read_time: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`📱 Frontend should connect to: http://localhost:${PORT}`);
});

export default app;