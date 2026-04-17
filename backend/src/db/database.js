import { Kysely, PostgresDialect } from 'kysely';
import pg from 'pg';

const { Pool } = pg;

export function createDb(connectionString) {
  const pool = new Pool({
    connectionString,
  });

  return new Kysely({
    dialect: new PostgresDialect({
      pool,
    }),
  });
}

export async function destroyDb(db) {
  await db.destroy();
}
