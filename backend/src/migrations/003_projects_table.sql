-- Proyectos: un cliente puede tener varios proyectos; cada proyecto pertenece a un solo cliente

CREATE TYPE project_status AS ENUM ('activo', 'pausado', 'finalizado');

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  location VARCHAR(255),
  status project_status NOT NULL DEFAULT 'activo',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_client_id ON projects (client_id);
CREATE INDEX idx_projects_not_deleted ON projects (id) WHERE is_deleted IS NULL;
CREATE INDEX idx_projects_status ON projects (status);
CREATE INDEX idx_projects_is_active ON projects (is_active);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();
