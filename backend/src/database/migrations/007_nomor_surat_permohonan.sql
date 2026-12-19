BEGIN;

ALTER TABLE surat_permohonan
  ADD COLUMN nomor_surat VARCHAR(100);

CREATE UNIQUE INDEX surat_permohonan_nomor_surat_unik
  ON surat_permohonan (nomor_surat)
  WHERE nomor_surat IS NOT NULL;

COMMIT;
