CREATE TYPE technician_specialty AS ENUM ('campo', 'laboratorio');

ALTER TABLE users
  ADD COLUMN technician_specialties technician_specialty[] NOT NULL DEFAULT '{}';

UPDATE users
SET technician_specialties = ARRAY['campo', 'laboratorio']::technician_specialty[]
WHERE role = 'tecnico';
