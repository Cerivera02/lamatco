-- Catálogo de espécimen: tabla dedicada (reemplaza catalog_types / catalog_items)

CREATE TABLE specimens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  description VARCHAR(200) NOT NULL,
  abbreviation VARCHAR(20) NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_specimens_abbrev_active
  ON specimens (abbreviation)
  WHERE is_deleted IS NULL;

CREATE INDEX idx_specimens_not_deleted ON specimens (id) WHERE is_deleted IS NULL;

INSERT INTO specimens (id, description, abbreviation, sort_order, is_active, is_deleted, created_at, updated_at)
SELECT
  ci.id,
  ci.description,
  ci.abbreviation,
  ci.sort_order,
  ci.is_active,
  ci.is_deleted,
  ci.created_at,
  ci.updated_at
FROM catalog_items ci
INNER JOIN catalog_types ct ON ct.id = ci.catalog_type_id
WHERE ct.code = 'specimen';

ALTER TABLE concrete_samplings DROP CONSTRAINT IF EXISTS concrete_samplings_specimen_id_fkey;

ALTER TABLE concrete_samplings
  ADD CONSTRAINT concrete_samplings_specimen_id_fkey
  FOREIGN KEY (specimen_id) REFERENCES specimens (id) ON DELETE RESTRICT;

DROP TABLE catalog_items;
DROP TABLE catalog_types;

CREATE TRIGGER trg_specimens_updated_at
  BEFORE UPDATE ON specimens
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();
