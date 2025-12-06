import Database from 'better-sqlite3';
import path from 'path';

// Database configuration
export const dbConfig = {
  filename: path.join(__dirname, '../../data/app.db'),
  options: {
    verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
  },
};

// Initialize database connection
export const initDatabase = (): Database.Database => {
  const db = new Database(dbConfig.filename, dbConfig.options);

  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  return db;
};

// Singleton database instance
let database: Database.Database | null = null;

export const getDatabase = (): Database.Database => {
  if (!database) {
    database = initDatabase();
  }
  return database;
};

export const closeDatabase = (): void => {
  if (database) {
    database.close();
    database = null;
  }
};