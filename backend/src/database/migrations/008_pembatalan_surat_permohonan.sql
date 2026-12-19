BEGIN;

ALTER TABLE surat_permohonan DROP CONSTRAINT surat_permohonan_status_check;
ALTER TABLE surat_permohonan ADD CONSTRAINT surat_permohonan_status_check
  CHECK (status IN ('DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES', 'SELESAI', 'DITOLAK', 'DIBATALKAN'));

ALTER TABLE surat_permohonan_riwayat DROP CONSTRAINT surat_permohonan_riwayat_aksi_check;
ALTER TABLE surat_permohonan_riwayat ADD CONSTRAINT surat_permohonan_riwayat_aksi_check
  CHECK (aksi IN ('DIAJUKAN', 'DIPERBAIKI', 'PERLU_PERBAIKAN', 'DIPROSES', 'DITOLAK', 'SELESAI', 'DIBATALKAN', 'NOMOR_SURAT_DIUBAH', 'MIGRASI'));

ALTER TABLE surat_permohonan_riwayat DROP CONSTRAINT surat_permohonan_riwayat_status_check;
ALTER TABLE surat_permohonan_riwayat ADD CONSTRAINT surat_permohonan_riwayat_status_check
  CHECK (status IN ('DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES', 'SELESAI', 'DITOLAK', 'DIBATALKAN'));

COMMIT;
