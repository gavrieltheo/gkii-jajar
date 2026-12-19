BEGIN;

ALTER TABLE surat_permohonan
  ADD COLUMN diarsipkan_at TIMESTAMP,
  ADD COLUMN diarsipkan_oleh INTEGER REFERENCES users(id_user) ON DELETE SET NULL;

CREATE INDEX surat_permohonan_arsip_idx
  ON surat_permohonan (diarsipkan_at, created_at DESC);

ALTER TABLE surat_permohonan_riwayat DROP CONSTRAINT surat_permohonan_riwayat_aksi_check;
ALTER TABLE surat_permohonan_riwayat ADD CONSTRAINT surat_permohonan_riwayat_aksi_check
  CHECK (aksi IN ('DIAJUKAN', 'DIPERBAIKI', 'PERLU_PERBAIKAN', 'DIPROSES', 'DITOLAK', 'SELESAI', 'DIBATALKAN', 'NOMOR_SURAT_DIUBAH', 'DIARSIPKAN', 'MIGRASI'));

COMMIT;
