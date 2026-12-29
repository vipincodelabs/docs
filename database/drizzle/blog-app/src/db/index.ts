import 'server-only';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

if (!process.env.DATABASE_URL) throw new Error('Add DATABASE_URL to .env');

// Keep one pool while Next.js reloads files during development.
const globalDb = globalThis as unknown as { blogPool?: Pool };
const pool = globalDb.blogPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});
if (process.env.NODE_ENV !== 'production') globalDb.blogPool = pool;

export const db = drizzle({ client: pool });
