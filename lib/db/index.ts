import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

const globalForDatabase = globalThis as typeof globalThis & { postgresPool?: Pool };

const pool = globalForDatabase.postgresPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 20_000,
  connectionTimeoutMillis: 10_000,
});

if (process.env.NODE_ENV !== 'production') globalForDatabase.postgresPool = pool;

export const db = drizzle(pool, { schema });
