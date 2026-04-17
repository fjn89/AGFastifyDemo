import { newDb } from 'pg-mem';
import { Kysely, PostgresDialect } from 'kysely';
import { buildApp } from '../src/app.js';
import { up as initialSchemaUp } from '../src/db/migrations/001_initial_schema.js';

export async function buildTestApp() {
  const memoryDb = newDb({
    autoCreateForeignKeyIndices: true,
  });

  const { Pool } = memoryDb.adapters.createPg();
  const db = new Kysely({
    dialect: new PostgresDialect({
      pool: new Pool(),
    }),
  });

  await initialSchemaUp(db);

  const app = buildApp({
    db,
    env: {
      NODE_ENV: 'test',
      PORT: 0,
      HOST: '127.0.0.1',
      DATABASE_URL: 'postgres://unused',
      JWT_SECRET: 'test-secret',
      CORS_ORIGIN: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:8080',
        'http://127.0.0.1:8080',
      ],
      AUTO_RUN_MIGRATIONS: false,
    },
  });

  await app.ready();

  return {
    app,
    db,
    cleanup: async () => {
      await app.close();
      await db.destroy();
    },
  };
}
