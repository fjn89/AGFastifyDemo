import { buildApp } from './app.js';
import { env } from './config/env.js';
import { createDb } from './db/database.js';
import { migrateToLatest } from './db/migrator.js';
import { ensureAdminUser, ensureDemoUser } from './modules/auth/auth.bootstrap.js';

const db = createDb(env.DATABASE_URL);
const app = buildApp({ db, env });

try {
  if (env.AUTO_RUN_MIGRATIONS) {
    await migrateToLatest(db);
  }

  await ensureAdminUser(db, env);
  await ensureDemoUser(db, env);

  await app.listen({
    port: env.PORT,
    host: env.HOST,
  });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

const shutdown = async () => {
  await app.close();
  await db.destroy();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
