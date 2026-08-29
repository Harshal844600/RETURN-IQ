import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import pino from 'pino';
import * as dotenv from 'dotenv';

dotenv.config();

const logger = pino({ name: 'db' });

const connectionString = process.env.DATABASE_URL;

export const pool = new Pool({
  connectionString,
  ssl: connectionString?.includes('supabase') || connectionString?.includes('render') || connectionString?.includes('localhost') === false
    ? { rejectUnauthorized: false }
    : undefined
});

export async function initDb() {
  try {
    logger.info('Initializing database schema...');
    
    // Check connection first
    const client = await pool.connect();
    logger.info('Connected to database successfully.');
    client.release();

    // Read the initialization SQL
    const migrationPath = path.resolve(__dirname, '../../../supabase/migrations/20260829000000_init.sql');
    if (fs.existsSync(migrationPath)) {
      const sql = fs.readFileSync(migrationPath, 'utf8');
      await pool.query(sql);
      logger.info('Database schema successfully migrated/initialized.');
    } else {
      logger.warn(`Migration file not found at ${migrationPath}. Skipping auto-migration.`);
    }
  } catch (error) {
    logger.error({ err: error }, 'Failed to initialize database');
    // Do not crash, let the application run with warnings
  }
}
