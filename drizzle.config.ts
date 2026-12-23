import { loadEnvConfig } from '@next/env';
import { defineConfig } from 'drizzle-kit';

// .env.local wahi tareeqe se jaise Next padhta hai
loadEnvConfig(process.cwd());

/**
 * `npm run db:generate`: schema badalne ke baad nayi migration (drizzle/ folder, commit karein).
 * `npm run db:migrate`: migrations Neon par lagayein (DATABASE_URL chahiye).
 * Local PGlite par migrations app khud lagati hai (src/db/index.ts).
 */
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
});
