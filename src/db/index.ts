import 'server-only';
import type { NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from './schema';

/**
 * Database (DD-02).
 * - `DATABASE_URL` ho (Vercel/Neon): Neon ka HTTP driver.
 * - Na ho (sirf local): PGlite, yani project ke `.pglite/` folder mein chalne wala Postgres.
 *   Migrations (`drizzle/`) khud lag jati hain. Neon account ke baghair admin aur card chal jate hain.
 *
 * Dono par Drizzle ka ek hi API hai, is liye type ek rakha hai.
 */
export type Db = NeonHttpDatabase<typeof schema>;

const LOCAL_DB_DIR = '.pglite';

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import('@neondatabase/serverless');
    const { drizzle } = await import('drizzle-orm/neon-http');
    return drizzle({ client: neon(url), schema });
  }
  if (process.env.VERCEL) {
    throw new Error('DATABASE_URL set nahi hai. Vercel par Neon jorein (OPERATIONS §3).');
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const db = drizzle({ client: new PGlite(LOCAL_DB_DIR), schema });
  await migrate(db, { migrationsFolder: 'drizzle' });
  return db as unknown as Db;
}

// Dev mein har file save par module dobara chalta hai. Connection ek hi rahe, warna PGlite ka folder lock ho jata hai.
const store = globalThis as unknown as { __maDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  store.__maDb ??= connect().catch((err) => {
    store.__maDb = undefined;
    throw err;
  });
  return store.__maDb;
}

export { schema };
