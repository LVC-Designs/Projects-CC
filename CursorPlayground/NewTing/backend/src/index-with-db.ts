import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { runMigrations } from './models/migrate';
import { getDatabase } from './config/database';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3005;

// Initialize database
runMigrations();
const db = getDatabase();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'));
    }
  }
});

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (user) {
      res.json({
        message: 'Login successful',
        token: 'mock-jwt-token-12345',
        user: {
          id: user.id,
          email: user.email,
          created_at: user.created_at,
        },
      });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    // Check if user already exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Insert new user (in production, hash the password)
    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash)
      VALUES (?, ?)
    `);

    const result = insertUser.run(email, '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

    res.json({
      message: 'User registered successfully',
      token: 'mock-jwt-token-12345',
      user: {
        id: result.lastInsertRowid,
        email: email,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Papers endpoints
app.get('/api/papers', (req, res) => {
  try {
    const papers = db.prepare(`
      SELECT id, title, authors, processing_status, created_at
      FROM papers
      ORDER BY created_at DESC
      LIMIT 10
    `).all();

    const formattedPapers = papers.map(paper => ({
      ...paper,
      authors: JSON.parse(paper.authors || '[]'),
    }));

    res.json({
      data: formattedPapers,
      pagination: {
        page: 1,
        limit: 10,
        total: formattedPapers.length,
        totalPages: 1,
      },
    });
  } catch (error) {
    console.error('Get papers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/papers/upload', upload.single('file') as any, (req: any, res: any) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log('📁 File uploaded successfully:', {
      originalName: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype
    });

    // Extract title from filename (remove extension and unique prefix)
    const originalName = req.file.originalname;
    const title = originalName.replace(/\.pdf$/i, '');

    const insertPaper = db.prepare(`
      INSERT INTO papers (user_id, title, authors, source_type, pdf_path, processing_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = insertPaper.run(
      'user-sample-123',
      title,
      JSON.stringify(['PDF Author']),
      'upload',
      req.file.path,
      'completed'
    );

    res.json({
      message: 'Paper uploaded and processed successfully',
      paper: {
        id: result.lastInsertRowid,
        title: title,
        authors: ['PDF Author'],
        processing_status: 'completed',
        filename: req.file.filename,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/papers/submit-text', (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Text content is required' });
  }

  try {
    const insertPaper = db.prepare(`
      INSERT INTO papers (user_id, title, authors, source_type, source_content, processing_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const title = 'Text Content: ' + content.substring(0, 50) + (content.length > 50 ? '...' : '');
    const result = insertPaper.run(
      'user-sample-123',
      title,
      JSON.stringify(['Content Author']),
      'text',
      content,
      'completed'
    );

    res.json({
      message: 'Text content processed successfully',
      paper: {
        id: result.lastInsertRowid,
        title: title,
        authors: ['Content Author'],
        processing_status: 'completed',
        content_type: 'text',
        source_content: content,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Text submit error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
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

  try {
    const insertPaper = db.prepare(`
      INSERT INTO papers (user_id, title, authors, source_type, source_identifier, processing_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const title = 'Website Content: ' + url;
    const result = insertPaper.run(
      'user-sample-123',
      title,
      JSON.stringify(['Web Content']),
      'website',
      url,
      'completed'
    );

    res.json({
      message: 'Website content fetched and processed successfully',
      paper: {
        id: result.lastInsertRowid,
        title: title,
        authors: ['Web Content'],
        processing_status: 'completed',
        content_type: 'website',
        source_url: url,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Website submit error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/papers/fetch-arxiv', (req, res) => {
  const { arxiv_id } = req.body;

  if (!arxiv_id || !arxiv_id.trim()) {
    return res.status(400).json({ error: 'ArXiv ID is required' });
  }

  try {
    const insertPaper = db.prepare(`
      INSERT INTO papers (user_id, title, authors, source_type, source_identifier, processing_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const title = 'ArXiv Paper: ' + arxiv_id;
    const result = insertPaper.run(
      'user-sample-123',
      title,
      JSON.stringify(['ArXiv Author']),
      'arxiv',
      arxiv_id,
      'completed'
    );

    res.json({
      message: 'ArXiv paper fetched successfully',
      paper: {
        id: result.lastInsertRowid,
        title: title,
        authors: ['ArXiv Author'],
        processing_status: 'completed',
        content_type: 'arxiv',
        arxiv_id: arxiv_id,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('ArXiv fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/papers/fetch-doi', (req, res) => {
  const { doi } = req.body;

  if (!doi || !doi.trim()) {
    return res.status(400).json({ error: 'DOI is required' });
  }

  try {
    const insertPaper = db.prepare(`
      INSERT INTO papers (user_id, title, authors, source_type, source_identifier, processing_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const title = 'DOI Paper: ' + doi;
    const result = insertPaper.run(
      'user-sample-123',
      title,
      JSON.stringify(['DOI Author']),
      'doi',
      doi,
      'completed'
    );

    res.json({
      message: 'DOI paper fetched successfully',
      paper: {
        id: result.lastInsertRowid,
        title: title,
        authors: ['DOI Author'],
        processing_status: 'completed',
        content_type: 'doi',
        doi: doi,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('DOI fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Threads endpoints
app.get('/api/threads', (req, res) => {
  try {
    const threads = db.prepare(`
      SELECT t.*, p.title as paper_title
      FROM threads t
      LEFT JOIN papers p ON t.paper_id = p.id
      ORDER BY t.created_at DESC
      LIMIT 10
    `).all();

    const formattedThreads = threads.map(thread => ({
      ...thread,
      content: JSON.parse(thread.content || '[]'),
      hashtags: JSON.parse(thread.hashtags || '[]'),
    }));

    res.json({
      threads: formattedThreads,
    });
  } catch (error) {
    console.error('Get threads error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/threads/:id', (req, res) => {
  const { id } = req.params;

  try {
    const thread = db.prepare(`
      SELECT t.*, p.title as paper_title, p.authors as paper_authors
      FROM threads t
      LEFT JOIN papers p ON t.paper_id = p.id
      WHERE t.id = ?
    `).get(id);

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    const formattedThread = {
      ...thread,
      content: JSON.parse(thread.content || '[]'),
      hashtags: JSON.parse(thread.hashtags || '[]'),
      paper_authors: JSON.parse(thread.paper_authors || '[]'),
    };

    res.json({
      thread: formattedThread,
    });
  } catch (error) {
    console.error('Get thread error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/threads/:id', (req, res) => {
  const { id } = req.params;
  const { content, hashtags, hook_tweet, credits_tweet } = req.body;

  try {
    const updateThread = db.prepare(`
      UPDATE threads
      SET content = ?, hashtags = ?, hook_tweet = ?, credits_tweet = ?
      WHERE id = ?
    `);

    updateThread.run(
      JSON.stringify(content),
      JSON.stringify(hashtags),
      hook_tweet,
      credits_tweet,
      id
    );

    res.json({
      message: 'Thread updated successfully',
    });
  } catch (error) {
    console.error('Update thread error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/threads/:id', (req, res) => {
  const { id } = req.params;

  try {
    const deleteThread = db.prepare('DELETE FROM threads WHERE id = ?');
    deleteThread.run(id);

    res.json({
      message: 'Thread deleted successfully',
    });
  } catch (error) {
    console.error('Delete thread error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/threads/generate', (req, res) => {
  const { paper_id, version_type = 'standard', target_audience = 'general' } = req.body;

  try {
    const insertThread = db.prepare(`
      INSERT INTO threads (user_id, paper_id, version_type, target_audience, hook_tweet, content, credits_tweet, hashtags, total_tweets, estimated_read_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const content = JSON.stringify([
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
    ]);

    const result = insertThread.run(
      'user-sample-123',
      paper_id,
      version_type,
      target_audience,
      '🧵 THREAD: Exciting new research findings! This study reveals fascinating insights. Let me break it down for you 👇',
      content,
      '🔗 Full paper link coming soon! Great work by the research team.\n\n#Research #Science #Innovation',
      JSON.stringify(['#Research', '#Science', '#Innovation', '#AcademicTwitter']),
      4,
      1
    );

    res.json({
      message: 'Thread generated successfully',
      thread: {
        id: result.lastInsertRowid,
        paper_id: paper_id,
        version_type: version_type,
        target_audience: target_audience,
        hook_tweet: '🧵 THREAD: Exciting new research findings! This study reveals fascinating insights. Let me break it down for you 👇',
        content: JSON.parse(content),
        credits_tweet: '🔗 Full paper link coming soon! Great work by the research team.\n\n#Research #Science #Innovation',
        hashtags: ['#Research', '#Science', '#Innovation', '#AcademicTwitter'],
        total_tweets: 4,
        estimated_read_time: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Generate thread error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Multer error handling middleware
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 50MB.' });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'Unexpected field name. Expected "file".' });
    }
    return res.status(400).json({ error: `Upload error: ${error.message}` });
  }

  if (error.message === 'Only PDF files are allowed!') {
    return res.status(400).json({ error: 'Only PDF files are allowed.' });
  }

  next(error);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} - Ready for file uploads!`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`📱 Frontend should connect to: http://localhost:${PORT}`);
  console.log(`💾 Database: SQLite (${db.name})`);
});

export default app;