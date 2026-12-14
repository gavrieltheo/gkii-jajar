BEGIN;

ALTER TABLE users DROP CONSTRAINT users_role_check;
ALTER TABLE users
  ADD CONSTRAINT users_role_check CHECK (role IN ('ADMIN', 'JEMAAT'));

ALTER TABLE users
  ADD COLUMN id_jemaat INTEGER UNIQUE;

ALTER TABLE users
  ADD CONSTRAINT users_jemaat_fk
  FOREIGN KEY (id_jemaat)
  REFERENCES jemaat(id_jemaat)
  ON UPDATE CASCADE
  ON DELETE RESTRICT;

CREATE TABLE surat_permohonan (
  id_permohonan INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_jemaat INTEGER NOT NULL,
  jenis_surat VARCHAR(50) NOT NULL CHECK (jenis_surat = 'KETERANGAN_JEMAAT'),
  tujuan VARCHAR(200) NOT NULL,
  tanggal_dibutuhkan DATE,
  catatan_pemohon TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'DIAJUKAN'
    CHECK (status IN ('DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES', 'SELESAI', 'DITOLAK')),
  catatan_admin TEXT,
  dokumen_url TEXT,
  diproses_oleh INTEGER REFERENCES users(id_user) ON DELETE SET NULL,
  diproses_pada TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT surat_permohonan_jemaat_fk
    FOREIGN KEY (id_jemaat) REFERENCES jemaat(id_jemaat) ON DELETE RESTRICT
);

CREATE INDEX surat_permohonan_jemaat_status_idx
  ON surat_permohonan (id_jemaat, status, created_at DESC);

CREATE INDEX surat_permohonan_status_idx
  ON surat_permohonan (status, created_at DESC);

COMMIT;
