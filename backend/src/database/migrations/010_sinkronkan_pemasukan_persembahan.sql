BEGIN;

INSERT INTO keuangan (id_persembahan, jenis, sumber, tanggal, jumlah, keterangan)
SELECT
  p.id_persembahan,
  'PEMASUKAN',
  'Persembahan - ' || k.nama_kategori,
  p.tanggal,
  p.nominal,
  p.keterangan
FROM persembahan p
INNER JOIN kategori_persembahan k ON k.id_kategori = p.id_kategori
WHERE NOT EXISTS (
  SELECT 1 FROM keuangan ke WHERE ke.id_persembahan = p.id_persembahan
);

COMMIT;
