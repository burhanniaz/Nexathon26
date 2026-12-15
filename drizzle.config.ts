import { readFileSync } from 'node:fs';
import type { Config } from 'drizzle-kit';

// drizzle-kit runs outside Next.js, so it does not load .env.local itself.
const localEnv = readFileSync('.env.local', 'utf8');
const databaseUrl = process.env.DATABASE_URL ?? localEnv.match(/^DATABASE_URL=(.+)$/m)?.[1];
if (!databaseUrl) throw new Error('DATABASE_URL is required in .env.local');

export default { schema: './db/schema.ts', out: './drizzle', dialect: 'postgresql', dbCredentials: { url: databaseUrl } } satisfies Config;
