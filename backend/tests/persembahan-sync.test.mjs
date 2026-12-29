import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import vm from 'node:vm'

function harness(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(`CREATE TABLE kategori_persembahan (id_kategori INTEGER PRIMARY KEY, nama_kategori TEXT);
    INSERT INTO kategori_persembahan VALUES (1, 'Kantong Umum'), (2, 'Diakonia');
    CREATE TABLE persembahan (id_persembahan INTEGER PRIMARY KEY AUTOINCREMENT, id_kategori INTEGER, tanggal TEXT, nominal TEXT, keterangan TEXT, updated_at TEXT);
    CREATE TABLE keuangan (id_keuangan INTEGER PRIMARY KEY AUTOINCREMENT, id_persembahan INTEGER UNIQUE, jenis TEXT, sumber TEXT, tanggal TEXT, jumlah TEXT, keterangan TEXT, updated_at TEXT);`)

  const client = {
    async query(sql, params = []) {
      const statement = db.prepare(sql)
      const bindings = Object.fromEntries(params.map((value, index) => [`$${index + 1}`, value]))
      const rows = /^(\s*SELECT|\s*WITH)/i.test(sql) || /RETURNING/i.test(sql) ? statement.all(bindings) : []
      if (!rows.length && !/^(\s*SELECT|\s*WITH)/i.test(sql) && !/RETURNING/i.test(sql)) statement.run(bindings)
      return { rows, rowCount: rows.length || (rows.length === 0 && !/^(\s*SELECT|\s*WITH)/i.test(sql) ? db.prepare('SELECT changes() AS count').get().count : 0) }
    },
    release() {},
  }
  const pool = {
    connect: async () => client,
    async query(sql, params = []) {
      if (sql.includes('FROM persembahan p')) {
        const row = db.prepare('SELECT p.id_persembahan AS idPersembahan, p.id_kategori AS idKategori, k.nama_kategori AS namaKategori, p.tanggal, p.nominal, p.keterangan FROM persembahan p JOIN kategori_persembahan k ON k.id_kategori = p.id_kategori WHERE p.id_persembahan = ?').get(params[0])
        return { rows: row ? [row] : [] }
      }
      throw new Error(`Unexpected read query: ${sql}`)
    },
  }
  const source = readFileSync(new URL('../src/modules/persembahan/persembahan.service.ts', import.meta.url), 'utf8')
  const script = stripTypeScriptTypes(source).replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '')
  const service = vm.runInNewContext(`${script}; ({ createPersembahan, updatePersembahan, deletePersembahan })`, { pool })
  return { ...service, db }
}

test('createPersembahan atomically creates the automatic income', async t => {
  const h = harness(t)
  const result = await h.createPersembahan({ idKategori: 1, tanggal: '2026-12-29', nominal: '1500000.00', keterangan: 'Ibadah Minggu' })
  const income = h.db.prepare('SELECT * FROM keuangan WHERE id_persembahan = ?').get(result.idPersembahan)
  assert.equal(income.jenis, 'PEMASUKAN')
  assert.equal(income.sumber, 'Persembahan - Kantong Umum')
  assert.equal(income.jumlah, '1500000.00')
})

test('updatePersembahan keeps the linked income synchronized', async t => {
  const h = harness(t)
  const created = await h.createPersembahan({ idKategori: 1, tanggal: '2026-12-29', nominal: '100000.00', keterangan: null })
  await h.updatePersembahan(created.idPersembahan, { idKategori: 2, tanggal: '2026-12-30', nominal: '250000.00', keterangan: 'Diakonia' })
  const income = h.db.prepare('SELECT * FROM keuangan WHERE id_persembahan = ?').get(created.idPersembahan)
  assert.equal(income.sumber, 'Persembahan - Diakonia')
  assert.equal(income.tanggal, '2026-12-30')
  assert.equal(income.jumlah, '250000.00')
  assert.equal(income.keterangan, 'Diakonia')
})

test('deletePersembahan removes the linked automatic income', async t => {
  const h = harness(t)
  const created = await h.createPersembahan({ idKategori: 1, tanggal: '2026-12-29', nominal: '50000.00', keterangan: null })
  assert.equal(await h.deletePersembahan(created.idPersembahan), true)
  assert.equal(h.db.prepare('SELECT COUNT(*) AS count FROM persembahan').get().count, 0)
  assert.equal(h.db.prepare('SELECT COUNT(*) AS count FROM keuangan').get().count, 0)
})
