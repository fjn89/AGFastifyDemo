import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Migrator } from 'kysely';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationFolder = path.join(__dirname, 'migrations');

class EsmFileMigrationProvider {
  async getMigrations() {
    const migrations = {};
    const files = await fs.readdir(migrationFolder);

    for (const fileName of files) {
      if (!fileName.endsWith('.js') && !fileName.endsWith('.mjs')) {
        continue;
      }

      const migrationKey = fileName.slice(0, fileName.lastIndexOf('.'));
      const fileUrl = pathToFileURL(path.join(migrationFolder, fileName)).href;
      const migrationModule = await import(fileUrl);
      const migration = migrationModule.default ?? migrationModule;

      if (typeof migration?.up === 'function') {
        migrations[migrationKey] = migration;
      }
    }

    return migrations;
  }
}

export async function migrateToLatest(db) {
  const migrator = new Migrator({
    db,
    provider: new EsmFileMigrationProvider(),
  });

  const { error, results } = await migrator.migrateToLatest();

  if (error) {
    throw error;
  }

  return results ?? [];
}
