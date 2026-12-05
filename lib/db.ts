// Only import neon if DATABASE_URL is available
let sql: Awaited<ReturnType<typeof initDb>> = null;

async function initDb() {
  if (!process.env.DATABASE_URL) {
    console.warn('DATABASE_URL not set - database features disabled');
    return null;
  }
  
  try {
    const { neon } = await import('@neondatabase/serverless');
    return neon(process.env.DATABASE_URL);
  } catch (error) {
    console.error('Failed to initialize database:', error);
    return null;
  }
}

export async function executeQuery(query: string, params?: unknown[]) {
  if (!sql) {
    sql = await initDb();
  }
  
  if (!sql) {
    throw new Error('Database not available');
  }
  
  try {
    const result = await sql(query, params);
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

export { sql };
