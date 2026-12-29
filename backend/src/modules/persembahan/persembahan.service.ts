import { pool } from '../../database/pool.js';
import type { PoolClient } from 'pg';

export type Persembahan = {
  idPersembahan: number;
  idKategori: number;
  namaKategori: string;
  tanggal: string;
  nominal: string;
  keterangan: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type PersembahanInput = {
  idKategori: number;
  tanggal: string;
  nominal: string;
  keterangan: string | null;
};

const persembahanSelect = `
  SELECT
    p.id_persembahan AS "idPersembahan",
    p.id_kategori AS "idKategori",
    k.nama_kategori AS "namaKategori",
    TO_CHAR(p.tanggal, 'YYYY-MM-DD') AS tanggal,
    p.nominal::TEXT AS nominal,
    p.keterangan,
    p.created_at AS "createdAt",
    p.updated_at AS "updatedAt"
  FROM persembahan p
  INNER JOIN kategori_persembahan k ON k.id_kategori = p.id_kategori
`;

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

async function namaKategori(client: PoolClient, idKategori: number): Promise<string> {
  const result = await client.query<{ namaKategori: string }>(
    'SELECT nama_kategori AS "namaKategori" FROM kategori_persembahan WHERE id_kategori = $1',
    [idKategori]
  );
  return result.rows[0]?.namaKategori ?? 'Persembahan';
}

async function sinkronkanPemasukan(client: PoolClient, idPersembahan: number, input: PersembahanInput): Promise<void> {
  const kategori = await namaKategori(client, input.idKategori);
  await client.query(
    `INSERT INTO keuangan (id_persembahan, jenis, sumber, tanggal, jumlah, keterangan)
     VALUES ($1, 'PEMASUKAN', $2, $3, $4, $5)
     ON CONFLICT (id_persembahan) DO UPDATE SET
       sumber = EXCLUDED.sumber,
       tanggal = EXCLUDED.tanggal,
       jumlah = EXCLUDED.jumlah,
       keterangan = EXCLUDED.keterangan,
       updated_at = CURRENT_TIMESTAMP`,
    [idPersembahan, `Persembahan - ${kategori}`, input.tanggal, input.nominal, input.keterangan]
  );
}

export async function sinkronkanPemasukanPersembahan(): Promise<void> {
  await pool.query(`
    INSERT INTO keuangan (id_persembahan, jenis, sumber, tanggal, jumlah, keterangan)
    SELECT
      p.id_persembahan,
      'PEMASUKAN',
      CONCAT('Persembahan - ', k.nama_kategori),
      p.tanggal,
      p.nominal,
      p.keterangan
    FROM persembahan p
    INNER JOIN kategori_persembahan k ON k.id_kategori = p.id_kategori
    WHERE NOT EXISTS (
      SELECT 1 FROM keuangan x WHERE x.id_persembahan = p.id_persembahan
    )
  `);
}

export async function getAllPersembahan(
  search = ''
): Promise<Persembahan[]> {
  const result = await pool.query<Persembahan>(
    `
      ${persembahanSelect}
      WHERE k.nama_kategori ILIKE $1 OR p.keterangan ILIKE $1
      ORDER BY p.tanggal DESC, p.id_persembahan DESC
    `,
    [`%${search.trim()}%`]
  );

  return result.rows;
}

export async function getPersembahanById(
  idPersembahan: number
): Promise<Persembahan | null> {
  const result = await pool.query<Persembahan>(
    `
      ${persembahanSelect}
      WHERE p.id_persembahan = $1
    `,
    [idPersembahan]
  );

  return result.rows[0] ?? null;
}

export async function createPersembahan(
  input: PersembahanInput
): Promise<Persembahan> {
  const idPersembahan = await dalamTransaksi(async (client) => {
    const result = await client.query<{ idPersembahan: number }>(
      `INSERT INTO persembahan (id_kategori, tanggal, nominal, keterangan)
       VALUES ($1, $2, $3, $4)
       RETURNING id_persembahan AS "idPersembahan"`,
      [input.idKategori, input.tanggal, input.nominal, input.keterangan]
    );
    const id = result.rows[0].idPersembahan;
    await sinkronkanPemasukan(client, id, input);
    return id;
  });

  const persembahan = await getPersembahanById(idPersembahan);

  if (!persembahan) {
    throw new Error('Persembahan yang baru dibuat tidak ditemukan.');
  }

  return persembahan;
}

export async function updatePersembahan(
  idPersembahan: number,
  input: PersembahanInput
): Promise<Persembahan | null> {
  const diperbarui = await dalamTransaksi(async (client) => {
    const result = await client.query<{ idPersembahan: number }>(
      `UPDATE persembahan
       SET id_kategori = $2, tanggal = $3, nominal = $4, keterangan = $5,
           updated_at = CURRENT_TIMESTAMP
       WHERE id_persembahan = $1
       RETURNING id_persembahan AS "idPersembahan"`,
      [idPersembahan, input.idKategori, input.tanggal, input.nominal, input.keterangan]
    );
    if (!result.rows[0]) return false;
    await sinkronkanPemasukan(client, idPersembahan, input);
    return true;
  });

  if (!diperbarui) {
    return null;
  }

  return getPersembahanById(idPersembahan);
}

export async function deletePersembahan(
  idPersembahan: number
): Promise<boolean> {
  return dalamTransaksi(async (client) => {
    await client.query('DELETE FROM keuangan WHERE id_persembahan = $1', [idPersembahan]);
    const result = await client.query(
      'DELETE FROM persembahan WHERE id_persembahan = $1',
      [idPersembahan]
    );
    return result.rowCount === 1;
  });
}
