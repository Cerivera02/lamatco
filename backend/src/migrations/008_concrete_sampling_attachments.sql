CREATE TYPE concrete_sampling_attachment_kind AS ENUM ('slump');

CREATE TABLE concrete_sampling_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sampling_id UUID NOT NULL REFERENCES concrete_samplings(id),
  kind concrete_sampling_attachment_kind NOT NULL DEFAULT 'slump',
  file_name VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_by UUID REFERENCES users(id),
  is_deleted TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_concrete_sampling_attachments_sampling
  ON concrete_sampling_attachments (sampling_id)
  WHERE is_deleted IS NULL;
