ALTER TABLE usuarios
  ADD COLUMN IF NOT EXISTS avatar_imagen bytea,
  ADD COLUMN IF NOT EXISTS avatar_tipo text;

CREATE INDEX IF NOT EXISTS usuarios_avatar_subido_idx
  ON usuarios (avatar) WHERE avatar_imagen IS NOT NULL;
