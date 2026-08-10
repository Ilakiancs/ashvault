import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';

import * as schema from './schema';

export const DATABASE_NAME = 'burn.db';

/**
 * The single SQLite connection for the app.
 *
 * Opened synchronously so the Drizzle instance is available at module scope —
 * migrations run via `useMigrations` in app/_layout.tsx before any screen reads.
 */
const expoDb = SQLite.openDatabaseSync(DATABASE_NAME, {
  enableChangeListener: true,
});

/** Foreign keys are off by default in SQLite; the log/plan FKs rely on this. */
expoDb.execSync('PRAGMA foreign_keys = ON;');

export const db = drizzle(expoDb, { schema });

export { expoDb, schema };
export type DB = typeof db;
