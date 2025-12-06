import fs from 'fs';
import path from 'path';
import { getDatabase } from '../config/database';

export const runMigrations = (): void => {
  console.log('🔄 Running database migrations...');

  const db = getDatabase();

  // Create data directory if it doesn't exist
  const dataDir = path.join(__dirname, '../../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('📁 Created data directory');
  }

  try {
    // Read and execute schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Execute the entire schema at once
    db.exec(schema);

    console.log('✅ Database migrations completed successfully');

    // Insert some sample data for testing
    insertSampleData();

  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
};

const insertSampleData = (): void => {
  const db = getDatabase();

  try {
    // Check if users already exist
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };

    if (userCount.count === 0) {
      console.log('📝 Inserting sample data...');

      // Insert sample user (password: 'password' hashed with bcrypt)
      const insertUser = db.prepare(`
        INSERT INTO users (id, email, password_hash)
        VALUES (?, ?, ?)
      `);

      const userId = 'user-sample-123';
      insertUser.run(
        userId,
        'demo@example.com',
        '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' // password: password
      );

      // Insert sample papers
      const insertPaper = db.prepare(`
        INSERT INTO papers (id, user_id, title, authors, abstract, source_type, processing_status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      insertPaper.run(
        'paper-1',
        userId,
        'Deep Learning for Natural Language Processing',
        JSON.stringify(['John Smith', 'Jane Doe']),
        'This paper presents a comprehensive study on deep learning techniques for natural language processing tasks.',
        'upload',
        'completed'
      );

      insertPaper.run(
        'paper-2',
        userId,
        'Quantum Computing Applications in Machine Learning',
        JSON.stringify(['Alice Johnson', 'Bob Wilson']),
        'An exploration of how quantum computing can enhance machine learning algorithms.',
        'arxiv',
        'completed'
      );

      // Insert sample threads
      const insertThread = db.prepare(`
        INSERT INTO threads (id, user_id, paper_id, version_type, target_audience, hook_tweet, content, credits_tweet, hashtags, total_tweets, estimated_read_time)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const threadContent = JSON.stringify([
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
      ]);

      insertThread.run(
        'thread-1',
        userId,
        'paper-1',
        'standard',
        'general',
        '🧵 THREAD: New breakthrough in deep learning for NLP! This research changes everything we know about language models. Here\'s what you need to know 👇',
        threadContent,
        '🔗 Read the full paper: arxiv.org/abs/2024.01234 by @johnsmith_ai @janedoe_research\n\n#MachineLearning #NLP #DeepLearning #AI',
        JSON.stringify(['#MachineLearning', '#NLP', '#DeepLearning', '#AI', '#AcademicTwitter']),
        5,
        2
      );

      console.log('✅ Sample data inserted successfully');
    }
  } catch (error) {
    console.error('❌ Failed to insert sample data:', error);
  }
};