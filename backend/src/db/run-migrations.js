import { env } from '../config/env.js';
import { createDb, destroyDb } from './database.js';
import { migrateToLatest } from './migrator.js';
import { ensureAdminUser, ensureDemoUser } from '../modules/auth/auth.bootstrap.js';

const db = createDb(env.DATABASE_URL);

try {
  const results = await migrateToLatest(db);
  for (const result of results) {
    console.log(`${result.migrationName}: ${result.status}`);
  }

  await ensureAdminUser(db, env);
  await ensureDemoUser(db, env);
  console.log('Seed users ensured.');
} finally {
  await destroyDb(db);
}
