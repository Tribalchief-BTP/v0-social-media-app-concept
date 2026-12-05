import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

const globalForDatabase = globalThis as typeof globalThis & { postgresPool?: Pool };

export const pool = globalForDatabase.postgresPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 20_000,
  connectionTimeoutMillis: 10_000,
});

if (process.env.NODE_ENV !== 'production') globalForDatabase.postgresPool = pool;

export const db = drizzle(pool, { schema });

export function getDatabaseErrorContext(error: unknown) {
  const cause = error && typeof error === 'object' && 'cause' in error ? error.cause : null;
  const code = cause && typeof cause === 'object' && 'code' in cause && typeof cause.code === 'string'
    ? cause.code
    : 'unknown';

  return {
    errorName: error instanceof Error ? error.name : 'UnknownError',
    databaseCode: /^[0-9A-Z]{5}$/.test(code) ? code : 'unknown',
  };
}
