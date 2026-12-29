import { pool } from '../../database/pool.js';
import type { PoolClient } from 'pg';

export type StatusPermohonan = 'DIAJUKAN' | 'PERLU_PERBAIKAN' | 'DIPROSES' | 'SELESAI' | 'DITOLAK' | 'DIBATALKAN';
type AksiRiwayat = 'DIAJUKAN' | 'DIPERBAIKI' | 'PERLU_PERBAIKAN' | 'DIPROSES' | 'DITOLAK' | 'SELESAI' | 'DIBATALKAN' | 'NOMOR_SURAT_DIUBAH' | 'DIARSIPKAN' | 'MIGRASI';
export type RiwayatPermohonan = { idRiwayat: number; aksi: AksiRiwayat; status: StatusPermohonan; catatan: string | null; pelaku: string | null; createdAt: Date };
export type SuratPermohonan = { idPermohonan: number; idJemaat: number; namaLengkap: string; jenisSurat: 'KETERANGAN_JEMAAT'; tujuan: string; tanggalDibutuhkan: string | null; catatanPemohon: string | null; status: StatusPermohonan; catatanAdmin: string | null; nomorSurat: string | null; diarsipkan: boolean; dokumenTersedia: boolean; createdAt: Date; riwayat: RiwayatPermohonan[] };

const selectPermohonan = `SELECT s.id_permohonan AS "idPermohonan", s.id_jemaat AS "idJemaat", j.nama_lengkap AS "namaLengkap", s.jenis_surat AS "jenisSurat", s.tujuan, TO_CHAR(s.tanggal_dibutuhkan, 'YYYY-MM-DD') AS "tanggalDibutuhkan", s.catatan_pemohon AS "catatanPemohon", s.status, s.catatan_admin AS "catatanAdmin", s.nomor_surat AS "nomorSurat", s.diarsipkan_at IS NOT NULL AS diarsipkan, s.dokumen_url IS NOT NULL AS "dokumenTersedia", s.created_at AS "createdAt" FROM surat_permohonan s JOIN jemaat j ON j.id_jemaat = s.id_jemaat`;

type SuratPermohonanTanpaRiwayat = Omit<SuratPermohonan, 'riwayat'>;

async function lengkapiRiwayat(permohonan: SuratPermohonanTanpaRiwayat[]): Promise<SuratPermohonan[]> {
  if (!permohonan.length) return [];
  const ids = permohonan.map((item) => item.idPermohonan);
  const result = await pool.query<RiwayatPermohonan & { idPermohonan: number }>(
    `SELECT r.id_riwayat AS "idRiwayat", r.id_permohonan AS "idPermohonan", r.aksi, r.status, r.catatan,
            u.nama AS pelaku, r.created_at AS "createdAt"
     FROM surat_permohonan_riwayat r
     LEFT JOIN users u ON u.id_user = r.id_user
     WHERE r.id_permohonan = ANY($1::integer[])
     ORDER BY r.created_at ASC, r.id_riwayat ASC`,
    [ids]
  );
  const perPermohonan = new Map<number, RiwayatPermohonan[]>();
  for (const item of result.rows) {
    const { idPermohonan, ...riwayat } = item;
    perPermohonan.set(idPermohonan, [...(perPermohonan.get(idPermohonan) ?? []), riwayat]);
  }
  return permohonan.map((item) => ({ ...item, riwayat: perPermohonan.get(item.idPermohonan) ?? [] }));
}

async function ambilPermohonan(idPermohonan: number): Promise<SuratPermohonan | null> {
  const result = await pool.query<SuratPermohonanTanpaRiwayat>(`${selectPermohonan} WHERE s.id_permohonan = $1`, [idPermohonan]);
  return (await lengkapiRiwayat(result.rows))[0] ?? null;
}

async function catatRiwayat(client: PoolClient, idPermohonan: number, aksi: AksiRiwayat, status: StatusPermohonan, catatan: string | null, idUser: number): Promise<void> {
  await client.query(
    'INSERT INTO surat_permohonan_riwayat (id_permohonan, aksi, status, catatan, id_user) VALUES ($1, $2, $3, $4, $5)',
    [idPermohonan, aksi, status, catatan, idUser]
  );
}

async function dalamTransaksi<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const value = await callback(client);
    await client.query('COMMIT');
    return value;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function getPermohonanSaya(idJemaat: number): Promise<SuratPermohonan[]> {
  const result = await pool.query<SuratPermohonanTanpaRiwayat>(`${selectPermohonan} WHERE s.id_jemaat = $1 ORDER BY s.created_at DESC`, [idJemaat]);
  return lengkapiRiwayat(result.rows);
}

export async function getSemuaPermohonan(): Promise<SuratPermohonan[]> {
  const result = await pool.query<SuratPermohonanTanpaRiwayat>(`${selectPermohonan} ORDER BY s.created_at DESC`);
  return lengkapiRiwayat(result.rows);
}

export async function createPermohonan(idJemaat: number, idUser: number, tujuan: string, tanggalDibutuhkan: string | null, catatanPemohon: string | null): Promise<SuratPermohonan> {
  const idPermohonan = await dalamTransaksi(async (client) => {
    const result = await client.query<{ idPermohonan: number }>('INSERT INTO surat_permohonan (id_jemaat, jenis_surat, tujuan, tanggal_dibutuhkan, catatan_pemohon) VALUES ($1, \'KETERANGAN_JEMAAT\', $2, $3, $4) RETURNING id_permohonan AS "idPermohonan"', [idJemaat, tujuan, tanggalDibutuhkan, catatanPemohon]);
    const id = result.rows[0].idPermohonan;
    await catatRiwayat(client, id, 'DIAJUKAN', 'DIAJUKAN', catatanPemohon, idUser);
    return id;
  });
  return (await ambilPermohonan(idPermohonan))!;
}

export async function revisiPermohonan(idPermohonan: number, idJemaat: number, idUser: number, tujuan: string, tanggalDibutuhkan: string | null, catatanPemohon: string | null): Promise<SuratPermohonan | null> {
  const diperbarui = await dalamTransaksi(async (client) => {
    const result = await client.query<{ idPermohonan: number }>(
      `UPDATE surat_permohonan
       SET tujuan = $3, tanggal_dibutuhkan = $4, catatan_pemohon = $5, status = 'DIAJUKAN', catatan_admin = NULL, updated_at = CURRENT_TIMESTAMP
       WHERE id_permohonan = $1 AND id_jemaat = $2 AND status = 'PERLU_PERBAIKAN'
       RETURNING id_permohonan AS "idPermohonan"`,
      [idPermohonan, idJemaat, tujuan, tanggalDibutuhkan, catatanPemohon]
    );
    if (!result.rows[0]) return false;
    await catatRiwayat(client, idPermohonan, 'DIPERBAIKI', 'DIAJUKAN', catatanPemohon, idUser);
    return true;
  });
  if (!diperbarui) return null;
  return ambilPermohonan(idPermohonan);
}

export async function tindakLanjutiPermohonan(idPermohonan: number, status: Extract<StatusPermohonan, 'PERLU_PERBAIKAN' | 'DIPROSES' | 'DITOLAK'>, catatanAdmin: string | null, idAdmin: number): Promise<SuratPermohonan | null> {
  const diperbarui = await dalamTransaksi(async (client) => {
    const result = await client.query<{ idPermohonan: number }>(
      `UPDATE surat_permohonan
       SET status = $2, catatan_admin = $3, diproses_oleh = $4, diproses_pada = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id_permohonan = $1
         AND status IN ('DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES')
         AND diarsipkan_at IS NULL
       RETURNING id_permohonan AS "idPermohonan"`,
      [idPermohonan, status, catatanAdmin, idAdmin]
    );
    if (!result.rows[0]) return false;
    await catatRiwayat(client, idPermohonan, status, status, catatanAdmin, idAdmin);
    return true;
  });
  if (!diperbarui) return null;
  return ambilPermohonan(idPermohonan);
}

export async function selesaikanPermohonanDenganDokumen(idPermohonan: number, dokumenPath: string, nomorSurat: string, idAdmin: number): Promise<SuratPermohonan | null> {
  const diperbarui = await dalamTransaksi(async (client) => {
    const result = await client.query<{ idPermohonan: number }>(
      `UPDATE surat_permohonan
       SET status = 'SELESAI', dokumen_url = $2, nomor_surat = $3, diproses_oleh = $4, diproses_pada = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id_permohonan = $1 AND status = 'DIPROSES'
       RETURNING id_permohonan AS "idPermohonan"`,
      [idPermohonan, dokumenPath, nomorSurat, idAdmin]
    );
    if (!result.rows[0]) return false;
    await catatRiwayat(client, idPermohonan, 'SELESAI', 'SELESAI', `Surat final PDF telah diunggah dengan nomor surat ${nomorSurat}.`, idAdmin);
    return true;
  });
  if (!diperbarui) return null;
  return ambilPermohonan(idPermohonan);
}

export async function permohonanSiapDiunggah(idPermohonan: number): Promise<boolean> {
  const result = await pool.query<{ idPermohonan: number }>(
    `SELECT id_permohonan AS "idPermohonan"
     FROM surat_permohonan
     WHERE id_permohonan = $1 AND status = 'DIPROSES'`,
    [idPermohonan]
  );
  return Boolean(result.rows[0]);
}

export async function ubahNomorSurat(idPermohonan: number, nomorSurat: string, idAdmin: number): Promise<SuratPermohonan | null> {
  const diperbarui = await dalamTransaksi(async (client) => {
    const result = await client.query<{ idPermohonan: number }>(
      `UPDATE surat_permohonan SET nomor_surat = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id_permohonan = $1 AND status = 'SELESAI' RETURNING id_permohonan AS "idPermohonan"`,
      [idPermohonan, nomorSurat]
    );
    if (!result.rows[0]) return false;
    await catatRiwayat(client, idPermohonan, 'NOMOR_SURAT_DIUBAH', 'SELESAI', `Nomor surat ditetapkan atau diperbarui menjadi ${nomorSurat}.`, idAdmin);
    return true;
  });
  return diperbarui ? ambilPermohonan(idPermohonan) : null;
}

export async function batalkanPermohonan(idPermohonan: number, catatanAdmin: string, idAdmin: number): Promise<SuratPermohonan | null> {
  const diperbarui = await dalamTransaksi(async (client) => {
    const result = await client.query<{ idPermohonan: number }>(
      `UPDATE surat_permohonan SET status = 'DIBATALKAN', catatan_admin = $2, diproses_oleh = $3, diproses_pada = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id_permohonan = $1 AND status NOT IN ('SELESAI', 'DIBATALKAN') RETURNING id_permohonan AS "idPermohonan"`,
      [idPermohonan, catatanAdmin, idAdmin]
    );
    if (!result.rows[0]) return false;
    await catatRiwayat(client, idPermohonan, 'DIBATALKAN', 'DIBATALKAN', catatanAdmin, idAdmin);
    return true;
  });
  return diperbarui ? ambilPermohonan(idPermohonan) : null;
}

export async function arsipkanPermohonan(idPermohonan: number, idAdmin: number): Promise<SuratPermohonan | null> {
  const diperbarui = await dalamTransaksi(async (client) => {
    const result = await client.query<{ status: StatusPermohonan }>(
      `UPDATE surat_permohonan SET diarsipkan_at = CURRENT_TIMESTAMP, diarsipkan_oleh = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id_permohonan = $1 AND diarsipkan_at IS NULL AND status IN ('SELESAI', 'DITOLAK', 'DIBATALKAN')
       RETURNING status`,
      [idPermohonan, idAdmin]
    );
    const status = result.rows[0]?.status;
    if (!status) return false;
    await catatRiwayat(client, idPermohonan, 'DIARSIPKAN', status, 'Permohonan diarsipkan.', idAdmin);
    return true;
  });
  return diperbarui ? ambilPermohonan(idPermohonan) : null;
}

export async function getDokumenPathUntukJemaat(idPermohonan: number, idJemaat: number): Promise<string | null> {
  const result = await pool.query<{ dokumenUrl: string | null }>(
    'SELECT dokumen_url AS "dokumenUrl" FROM surat_permohonan WHERE id_permohonan = $1 AND id_jemaat = $2 AND status = \'SELESAI\'',
    [idPermohonan, idJemaat]
  );
  return result.rows[0]?.dokumenUrl ?? null;
}

export async function getDokumenPathUntukAdmin(idPermohonan: number): Promise<string | null> {
  const result = await pool.query<{ dokumenUrl: string | null }>(
    'SELECT dokumen_url AS "dokumenUrl" FROM surat_permohonan WHERE id_permohonan = $1 AND status = \'SELESAI\'',
    [idPermohonan]
  );
  return result.rows[0]?.dokumenUrl ?? null;
}
