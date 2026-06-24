-- Tipo de reporte (ensayo principal o probeta de reserva a 28 días)

CREATE TYPE concrete_report_kind AS ENUM ('ensayo', 'reserva');

ALTER TABLE concrete_compression_reports
  ADD COLUMN report_kind concrete_report_kind NOT NULL DEFAULT 'ensayo';

DROP INDEX idx_concrete_reports_sampling_age;

CREATE UNIQUE INDEX idx_concrete_reports_sampling_age_kind
  ON concrete_compression_reports (sampling_id, age_days, report_kind)
  WHERE is_deleted IS NULL;

CREATE INDEX idx_concrete_reports_kind ON concrete_compression_reports (report_kind);

-- Respaldo a 28 días para muestreos ya existentes
INSERT INTO concrete_compression_reports (sampling_id, age_days, scheduled_test_date, report_kind)
SELECT
  cs.id,
  28,
  r.scheduled_test_date,
  'reserva'
FROM concrete_samplings cs
INNER JOIN concrete_compression_reports r
  ON r.sampling_id = cs.id
 AND r.age_days = 28
 AND r.report_kind = 'ensayo'
 AND r.is_deleted IS NULL
WHERE cs.is_deleted IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM concrete_compression_reports r2
    WHERE r2.sampling_id = cs.id
      AND r2.age_days = 28
      AND r2.report_kind = 'reserva'
      AND r2.is_deleted IS NULL
  );
