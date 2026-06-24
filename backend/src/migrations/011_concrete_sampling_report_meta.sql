-- Fecha del reporte, técnico (created_by ya existe) y ensayos por probeta con edad configurable

ALTER TABLE concrete_samplings
  ADD COLUMN report_date DATE NOT NULL DEFAULT CURRENT_DATE;

UPDATE concrete_samplings
SET report_date = (created_at AT TIME ZONE 'UTC')::date;

ALTER TABLE concrete_compression_reports
  ADD COLUMN cylinder_number SMALLINT
    CHECK (cylinder_number IS NULL OR cylinder_number > 0);

ALTER TABLE concrete_compression_reports
  DROP CONSTRAINT IF EXISTS concrete_compression_reports_age_days_check;

ALTER TABLE concrete_compression_reports
  ADD CONSTRAINT concrete_compression_reports_age_days_check
    CHECK (age_days > 0 AND age_days <= 3650);

WITH numbered AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY sampling_id
      ORDER BY age_days ASC, report_kind ASC, created_at ASC
    ) AS num
  FROM concrete_compression_reports
  WHERE is_deleted IS NULL
)
UPDATE concrete_compression_reports r
SET cylinder_number = n.num
FROM numbered n
WHERE r.id = n.id;

ALTER TABLE concrete_compression_reports
  ALTER COLUMN cylinder_number SET NOT NULL;

DROP INDEX IF EXISTS idx_concrete_reports_sampling_age_kind;

CREATE UNIQUE INDEX idx_concrete_reports_sampling_cylinder
  ON concrete_compression_reports (sampling_id, cylinder_number)
  WHERE is_deleted IS NULL;
