-- Porcentaje de f'c requerido por ensayo (7→60%, 14→80%, 28/testigo→90%, o valor personalizado)

ALTER TABLE concrete_compression_reports
  ADD COLUMN required_fc_percent NUMERIC(5, 2);

UPDATE concrete_compression_reports
SET required_fc_percent = CASE
  WHEN age_days = 7 THEN 60
  WHEN age_days = 14 THEN 80
  WHEN age_days = 28 THEN 90
  ELSE 90
END;

ALTER TABLE concrete_compression_reports
  ALTER COLUMN required_fc_percent SET NOT NULL;

ALTER TABLE concrete_compression_reports
  ADD CONSTRAINT concrete_compression_reports_required_fc_percent_check
    CHECK (required_fc_percent > 0 AND required_fc_percent <= 100);
