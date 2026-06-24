import bcrypt from 'bcryptjs';
import { pool } from '../config/database';
import { UserRole } from '../shared/types';

const DEFAULT_ADMIN = {
  email: 'admin@lamatco.com',
  password: 'Admin123!',
  firstName: 'Administrador',
  lastName: 'Sistema',
  role: UserRole.ADMINISTRADOR,
};

async function seedAdmin(): Promise<void> {
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [DEFAULT_ADMIN.email]);

  if (existing.rows.length > 0) {
    console.log('ℹ️  El usuario administrador ya existe, omitiendo seed.');
    return;
  }

  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, 12);

  await pool.query(
    `INSERT INTO users (email, password_hash, first_name, last_name, role)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      DEFAULT_ADMIN.email,
      passwordHash,
      DEFAULT_ADMIN.firstName,
      DEFAULT_ADMIN.lastName,
      DEFAULT_ADMIN.role,
    ],
  );

  console.log('✅ Usuario administrador creado:');
  console.log(`   Email:    ${DEFAULT_ADMIN.email}`);
  console.log(`   Password: ${DEFAULT_ADMIN.password}`);
  console.log('   ⚠️  Cambia la contraseña después del primer inicio de sesión.');
}

async function main(): Promise<void> {
  try {
    console.log('🌱 Ejecutando seed...\n');
    await seedAdmin();
  } catch (error) {
    console.error('❌ Error en seed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
