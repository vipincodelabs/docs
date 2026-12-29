import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('Set DATABASE_URL');
export const pool = new Pool({ connectionString, max: 5 });
export const db = drizzle({ client: pool, schema });
