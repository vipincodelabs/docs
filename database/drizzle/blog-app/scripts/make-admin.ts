import 'dotenv/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { users } from '../src/db/schema';

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !process.env.DATABASE_URL) throw new Error('Usage: npm run admin -- your@email.com; add .env first');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
try {
  const db = drizzle({ client: pool });
  const rows = await db.update(users).set({ role: 'admin' }).where(eq(users.email, email))
    .returning({ email: users.email });
  if (rows.length === 0) throw new Error('Register this account in the app first');
  console.log('Admin account:', rows[0].email);
} finally {
  await pool.end();
}
