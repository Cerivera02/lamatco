-- Catálogos configurables: tipos y elementos (descripción + abreviación)

CREATE TABLE catalog_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  is_deleted TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_catalog_types_code_active
  ON catalog_types (code)
  WHERE is_deleted IS NULL;

CREATE INDEX idx_catalog_types_not_deleted ON catalog_types (id) WHERE is_deleted IS NULL;

CREATE TABLE catalog_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  catalog_type_id UUID NOT NULL REFERENCES catalog_types (id) ON DELETE RESTRICT,
  description VARCHAR(200) NOT NULL,
  abbreviation VARCHAR(20) NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_catalog_items_type_abbrev_active
  ON catalog_items (catalog_type_id, abbreviation)
  WHERE is_deleted IS NULL;

CREATE INDEX idx_catalog_items_type_id ON catalog_items (catalog_type_id);
CREATE INDEX idx_catalog_items_not_deleted ON catalog_items (id) WHERE is_deleted IS NULL;

CREATE TRIGGER trg_catalog_types_updated_at
  BEFORE UPDATE ON catalog_types
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER trg_catalog_items_updated_at
  BEFORE UPDATE ON catalog_items
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

INSERT INTO catalog_types (code, name, description)
VALUES (
  'specimen',
  'Espécimen',
  'Tipos de espécimen para códigos de muestreo de concreto (ej. cilindro, cubo).'
);
