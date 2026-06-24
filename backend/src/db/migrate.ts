import fs from 'fs';
import path from 'path';
import { pool } from '../config/database';

const MIGRATIONS_DIR = path.join(__dirname, '..', 'migrations');

interface MigrationRecord {
  id: number;
  name: string;
  applied_at: Date;
}

async function ensureMigrationsTable(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

async function getAppliedMigrations(): Promise<string[]> {
  const result = await pool.query<MigrationRecord>('SELECT name FROM schema_migrations ORDER BY id');
  return result.rows.map((row) => row.name);
}

function getMigrationFiles(): string[] {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    fs.mkdirSync(MIGRATIONS_DIR, { recursive: true });
    return [];
  }

  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort();
}

async function applyMigration(filename: string): Promise<void> {
  const filePath = path.join(MIGRATIONS_DIR, filename);
  const sql = fs.readFileSync(filePath, 'utf-8');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [filename]);
    await client.query('COMMIT');
    console.log(`✅ Migración aplicada: ${filename}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function runMigrations(): Promise<void> {
  console.log('🔄 Iniciando migraciones...\n');

  await ensureMigrationsTable();

  const applied = await getAppliedMigrations();
  const pending = getMigrationFiles().filter((file) => !applied.includes(file));

  if (pending.length === 0) {
    console.log('✨ No hay migraciones pendientes.');
    return;
  }

  for (const migration of pending) {
    await applyMigration(migration);
  }

  console.log(`\n✅ ${pending.length} migración(es) aplicada(s) correctamente.`);
}

async function main(): Promise<void> {
  try {
    await runMigrations();
  } catch (error) {
    console.error('❌ Error al ejecutar migraciones:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
