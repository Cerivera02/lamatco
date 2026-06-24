-- Abreviación de proyecto y espécimen en muestreos (código CONC-ESPECIMEN-PROY-C001)

ALTER TABLE projects
  ADD COLUMN abbreviation VARCHAR(20);

UPDATE projects p
SET abbreviation = UPPER(
  COALESCE(
    NULLIF(SUBSTRING(REGEXP_REPLACE(p.name, '[^A-Za-z0-9]', '', 'g') FROM 1 FOR 6), ''),
    'PRY'
  ) || SUBSTRING(REPLACE(p.id::text, '-', '') FROM 1 FOR 3)
)
WHERE abbreviation IS NULL;

ALTER TABLE projects
  ALTER COLUMN abbreviation SET NOT NULL;

CREATE UNIQUE INDEX idx_projects_abbreviation_active
  ON projects (abbreviation)
  WHERE is_deleted IS NULL;

ALTER TABLE concrete_samplings
  ADD COLUMN specimen_id UUID REFERENCES catalog_items (id) ON DELETE RESTRICT;

CREATE INDEX idx_concrete_samplings_specimen_id ON concrete_samplings (specimen_id);
