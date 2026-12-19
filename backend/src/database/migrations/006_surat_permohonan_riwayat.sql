BEGIN;

CREATE TABLE surat_permohonan_riwayat (
  id_riwayat INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_permohonan INTEGER NOT NULL,
  aksi VARCHAR(30) NOT NULL CHECK (aksi IN ('DIAJUKAN', 'DIPERBAIKI', 'PERLU_PERBAIKAN', 'DIPROSES', 'DITOLAK', 'SELESAI', 'MIGRASI')),
  status VARCHAR(30) NOT NULL CHECK (status IN ('DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES', 'SELESAI', 'DITOLAK')),
  catatan TEXT,
  id_user INTEGER REFERENCES users(id_user) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT surat_permohonan_riwayat_permohonan_fk
    FOREIGN KEY (id_permohonan) REFERENCES surat_permohonan(id_permohonan) ON DELETE CASCADE
);

CREATE INDEX surat_permohonan_riwayat_permohonan_created_idx
  ON surat_permohonan_riwayat (id_permohonan, created_at ASC);

INSERT INTO surat_permohonan_riwayat (id_permohonan, aksi, status, catatan, id_user, created_at)
SELECT
  id_permohonan,
  'MIGRASI',
  status,
  'Riwayat mulai dicatat.',
  diproses_oleh,
  updated_at
FROM surat_permohonan;

COMMIT;
