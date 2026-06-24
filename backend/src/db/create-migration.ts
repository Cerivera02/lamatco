import fs from 'fs';
import path from 'path';

const MIGRATIONS_DIR = path.join(__dirname, '..', 'migrations');

function getNextMigrationNumber(): string {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    fs.mkdirSync(MIGRATIONS_DIR, { recursive: true });
    return '001';
  }

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  if (files.length === 0) return '001';

  const lastNumber = parseInt(files[files.length - 1].split('_')[0], 10);
  return String(lastNumber + 1).padStart(3, '0');
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

const migrationName = process.argv[2];

if (!migrationName) {
  console.error('Uso: npm run migrate:create -- <nombre_migracion>');
  console.error('Ejemplo: npm run migrate:create -- add_reports_table');
  process.exit(1);
}

const number = getNextMigrationNumber();
const filename = `${number}_${slugify(migrationName)}.sql`;
const filePath = path.join(MIGRATIONS_DIR, filename);

const template = `-- Migración: ${filename}
-- Descripción: ${migrationName}

-- Escribe tu SQL aquí

`;

fs.writeFileSync(filePath, template, 'utf-8');
console.log(`✅ Migración creada: src/migrations/${filename}`);
console.log('   Edita el archivo y luego ejecuta: npm run migrate');
