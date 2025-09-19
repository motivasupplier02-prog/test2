import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

function buildSslOption() {
  // Dev hotfix: allow self-signed (unsafe; controlled by env)
  if ((process.env.PGSSL ?? '').toLowerCase() === 'require' &&
      (process.env.PGSSL_REJECT_UNAUTH ?? '1') === '0') {
    return { rejectUnauthorized: false } as const;
  }
  // Proper CA verification
  if (process.env.PGSSL_CA && fs.existsSync(process.env.PGSSL_CA)) {
    return { ca: fs.readFileSync(process.env.PGSSL_CA, 'utf8') } as const;
  }
  // No SSL (local non-SSL DB)
  return undefined;
}

export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  ssl: buildSslOption()
});

export const db = drizzle({ client: pool, schema });
