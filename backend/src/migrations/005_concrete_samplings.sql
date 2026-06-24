-- Muestreos de concreto y reportes de compresión (7, 14 y 28 días)

CREATE TYPE concrete_report_status AS ENUM ('pendiente', 'completado');

CREATE TABLE concrete_samplings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects (id) ON DELETE RESTRICT,
  code VARCHAR(50) NOT NULL,
  sampled_at TIMESTAMPTZ NOT NULL,
  element VARCHAR(200),
  design_strength NUMERIC(8, 2) NOT NULL,
  slump_cm NUMERIC(6, 2),
  temperature_c NUMERIC(5, 2),
  mix_design VARCHAR(100),
  notes TEXT,
  created_by UUID REFERENCES users (id) ON DELETE SET NULL,
  is_deleted TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_concrete_samplings_project_code
  ON concrete_samplings (project_id, code)
  WHERE is_deleted IS NULL;

CREATE INDEX idx_concrete_samplings_project_id ON concrete_samplings (project_id);
CREATE INDEX idx_concrete_samplings_sampled_at ON concrete_samplings (sampled_at);
CREATE INDEX idx_concrete_samplings_not_deleted ON concrete_samplings (id) WHERE is_deleted IS NULL;

CREATE TABLE concrete_compression_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sampling_id UUID NOT NULL REFERENCES concrete_samplings (id) ON DELETE RESTRICT,
  age_days SMALLINT NOT NULL CHECK (age_days IN (7, 14, 28)),
  scheduled_test_date DATE NOT NULL,
  cylinder_1_strength NUMERIC(8, 2),
  cylinder_2_strength NUMERIC(8, 2),
  average_strength NUMERIC(8, 2),
  compliance_percent NUMERIC(6, 2),
  complies BOOLEAN,
  tested_at TIMESTAMPTZ,
  status concrete_report_status NOT NULL DEFAULT 'pendiente',
  notes TEXT,
  tested_by UUID REFERENCES users (id) ON DELETE SET NULL,
  is_deleted TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_concrete_reports_sampling_age
  ON concrete_compression_reports (sampling_id, age_days)
  WHERE is_deleted IS NULL;

CREATE INDEX idx_concrete_reports_sampling_id ON concrete_compression_reports (sampling_id);
CREATE INDEX idx_concrete_reports_scheduled_date ON concrete_compression_reports (scheduled_test_date);
CREATE INDEX idx_concrete_reports_status ON concrete_compression_reports (status);
CREATE INDEX idx_concrete_reports_not_deleted ON concrete_compression_reports (id) WHERE is_deleted IS NULL;

CREATE TRIGGER trg_concrete_samplings_updated_at
  BEFORE UPDATE ON concrete_samplings
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER trg_concrete_compression_reports_updated_at
  BEFORE UPDATE ON concrete_compression_reports
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();
