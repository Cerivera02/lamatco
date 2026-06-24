ALTER TABLE concrete_samplings
  ADD COLUMN concrete_supplier VARCHAR(200),
  ADD COLUMN remission_number VARCHAR(100),
  ADD COLUMN truck_number VARCHAR(50),
  ADD COLUMN plant_departure_at TIMESTAMPTZ,
  ADD COLUMN pour_start_at TIMESTAMPTZ,
  ADD COLUMN concrete_type VARCHAR(100),
  ADD COLUMN ambient_temperature_c NUMERIC(5, 2),
  ADD COLUMN truck_volume NUMERIC(10, 2),
  ADD COLUMN accumulated_volume NUMERIC(10, 2),
  ADD COLUMN responsible_engineer VARCHAR(200),
  ADD COLUMN sampled_cylinders_count SMALLINT
    CHECK (sampled_cylinders_count IS NULL OR sampled_cylinders_count >= 0),
  ADD COLUMN test_location VARCHAR(200);

UPDATE concrete_samplings
SET pour_start_at = sampled_at
WHERE pour_start_at IS NULL;
