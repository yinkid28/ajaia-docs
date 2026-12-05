import "server-only";

/*
  One small query function for the whole app: query(sql, params) -> rows.

  - In production (Vercel), DATABASE_URL points at a hosted Postgres (Neon),
    reached with Neon's serverless driver.
  - Locally, if DATABASE_URL is not set, the app uses PGlite: real Postgres
    compiled to WebAssembly, stored in the .data/ folder. Reviewers can run the
    project with no database setup at all, and the SQL is identical in both.
*/

type Row = Record<string, unknown>;
type QueryFn = (text: string, params?: unknown[]) => Promise<Row[]>;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id    TEXT PRIMARY KEY,
  name  TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS documents (
  id         TEXT PRIMARY KEY,
  owner_id   TEXT NOT NULL REFERENCES users(id),
  title      TEXT NOT NULL,
  content    TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS document_shares (
  document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (document_id, user_id)
);

CREATE INDEX IF NOT EXISTS documents_owner_idx ON documents(owner_id);
CREATE INDEX IF NOT EXISTS shares_user_idx ON document_shares(user_id);
`;

// Seeded test accounts. Sign-in is mocked: pick a user, no password.
export const SEED_USERS = [
  { id: "u_ada", name: "Ada Okafor", email: "ada@example.com" },
  { id: "u_bayo", name: "Bayo Adeyemi", email: "bayo@example.com" },
  { id: "u_chidi", name: "Chidi Nwosu", email: "chidi@example.com" },
];

async function createQuery(): Promise<QueryFn> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("@neondatabase/serverless");
    const pool = new Pool({ connectionString: url });
    return async (text, params = []) => (await pool.query(text, params)).rows as Row[];
  }
  if (process.env.VERCEL) {
    // Serverless file systems are read-only and short-lived, so a local database can't work there.
    throw new Error("DATABASE_URL is not set. Connect a Postgres database (e.g. Neon) to this deployment.");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR || "./.data/pglite";
  if (!dir.includes("://")) {
    // PGlite won't create missing parent folders on first run, so do it here.
    const { mkdirSync } = await import("node:fs");
    mkdirSync(dir, { recursive: true });
  }
  const db = new PGlite(dir);
  return async (text, params = []) => (await db.query<Row>(text, params)).rows;
}

async function init(): Promise<QueryFn> {
  const query = await createQuery();
  for (const statement of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) {
    await query(statement);
  }
  for (const u of SEED_USERS) {
    await query(
      "INSERT INTO users (id, name, email) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING",
      [u.id, u.name, u.email],
    );
  }
  return query;
}

// Keep one connection and run the schema once per server process.
const globalForDb = globalThis as unknown as { __dbReady?: Promise<QueryFn> };

export function db(): Promise<QueryFn> {
  if (!globalForDb.__dbReady) {
    globalForDb.__dbReady = init().catch((err) => {
      globalForDb.__dbReady = undefined; // allow a retry on the next request
      throw err;
    });
  }
  return globalForDb.__dbReady;
}

export async function query<T = Row>(text: string, params?: unknown[]): Promise<T[]> {
  const q = await db();
  return (await q(text, params)) as T[];
}
