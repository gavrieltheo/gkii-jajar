import { pool } from '../../database/pool.js';

export type StatusPermohonan = 'DIAJUKAN' | 'PERLU_PERBAIKAN' | 'DIPROSES' | 'SELESAI' | 'DITOLAK';
export type SuratPermohonan = { idPermohonan: number; idJemaat: number; namaLengkap: string; jenisSurat: 'KETERANGAN_JEMAAT'; tujuan: string; tanggalDibutuhkan: string | null; catatanPemohon: string | null; status: StatusPermohonan; catatanAdmin: string | null; dokumenUrl: string | null; createdAt: Date };

const selectPermohonan = `SELECT s.id_permohonan AS "idPermohonan", s.id_jemaat AS "idJemaat", j.nama_lengkap AS "namaLengkap", s.jenis_surat AS "jenisSurat", s.tujuan, TO_CHAR(s.tanggal_dibutuhkan, 'YYYY-MM-DD') AS "tanggalDibutuhkan", s.catatan_pemohon AS "catatanPemohon", s.status, s.catatan_admin AS "catatanAdmin", s.dokumen_url AS "dokumenUrl", s.created_at AS "createdAt" FROM surat_permohonan s JOIN jemaat j ON j.id_jemaat = s.id_jemaat`;

export async function getPermohonanSaya(idJemaat: number): Promise<SuratPermohonan[]> {
  const result = await pool.query<SuratPermohonan>(`${selectPermohonan} WHERE s.id_jemaat = $1 ORDER BY s.created_at DESC`, [idJemaat]);
  return result.rows;
}

export async function getSemuaPermohonan(): Promise<SuratPermohonan[]> {
  const result = await pool.query<SuratPermohonan>(`${selectPermohonan} ORDER BY s.created_at DESC`);
  return result.rows;
}

export async function createPermohonan(idJemaat: number, tujuan: string, tanggalDibutuhkan: string | null, catatanPemohon: string | null): Promise<SuratPermohonan> {
  const result = await pool.query<{ idPermohonan: number }>('INSERT INTO surat_permohonan (id_jemaat, jenis_surat, tujuan, tanggal_dibutuhkan, catatan_pemohon) VALUES ($1, \'KETERANGAN_JEMAAT\', $2, $3, $4) RETURNING id_permohonan AS "idPermohonan"', [idJemaat, tujuan, tanggalDibutuhkan, catatanPemohon]);
  const data = await pool.query<SuratPermohonan>(`${selectPermohonan} WHERE s.id_permohonan = $1`, [result.rows[0].idPermohonan]);
  return data.rows[0];
}

export async function updateStatusPermohonan(idPermohonan: number, status: StatusPermohonan, catatanAdmin: string | null, dokumenUrl: string | null, idAdmin: number): Promise<SuratPermohonan | null> {
  const result = await pool.query<{ idPermohonan: number }>('UPDATE surat_permohonan SET status = $2, catatan_admin = $3, dokumen_url = $4, diproses_oleh = $5, diproses_pada = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id_permohonan = $1 RETURNING id_permohonan AS "idPermohonan"', [idPermohonan, status, catatanAdmin, dokumenUrl, idAdmin]);
  if (!result.rows[0]) return null;
  const data = await pool.query<SuratPermohonan>(`${selectPermohonan} WHERE s.id_permohonan = $1`, [idPermohonan]);
  return data.rows[0] ?? null;
}
