import { Pool } from 'pg';
import { config } from '../utils/config';

const pool = new Pool({
  connectionString: config.database.url,
  ssl: config.node_env === 'production' ? { rejectUnauthorized: false } : false,
});

export default pool;