-- Tabla de clientes vinculada a usuarios con rol 'cliente'

CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
  company_name VARCHAR(200) NOT NULL,
  phone VARCHAR(30),
  address TEXT,
  tax_id VARCHAR(50),
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_clients_user_id ON clients (user_id);
CREATE INDEX idx_clients_not_deleted ON clients (id) WHERE is_deleted IS NULL;
CREATE INDEX idx_clients_company_name ON clients (company_name);
CREATE INDEX idx_clients_is_active ON clients (is_active);

CREATE TRIGGER trg_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();
