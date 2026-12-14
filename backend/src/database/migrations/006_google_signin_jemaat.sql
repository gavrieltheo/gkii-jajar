BEGIN;

ALTER TABLE users
  ADD COLUMN google_sub VARCHAR(255) UNIQUE;

COMMENT ON COLUMN users.google_sub IS
  'Google OpenID Connect subject. Diisi saat jemaat pertama kali berhasil login dengan Google.';

COMMIT;
