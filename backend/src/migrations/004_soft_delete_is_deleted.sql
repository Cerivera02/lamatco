-- Soft delete: columna is_deleted guarda la fecha de eliminación.
-- NULL = registro visible; con fecha = oculto en consultas normales.

ALTER TABLE users ADD COLUMN IF NOT EXISTS is_deleted TIMESTAMPTZ;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS is_deleted TIMESTAMPTZ;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_deleted TIMESTAMPTZ;

-- Permitir reutilizar email tras soft delete del usuario
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_email_key;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_not_deleted
  ON users (email)
  WHERE is_deleted IS NULL;

CREATE INDEX IF NOT EXISTS idx_users_not_deleted ON users (id) WHERE is_deleted IS NULL;
CREATE INDEX IF NOT EXISTS idx_clients_not_deleted ON clients (id) WHERE is_deleted IS NULL;
CREATE INDEX IF NOT EXISTS idx_projects_not_deleted ON projects (id) WHERE is_deleted IS NULL;
