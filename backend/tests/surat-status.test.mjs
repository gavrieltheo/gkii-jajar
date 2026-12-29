import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import vm from 'node:vm'

// Run the service's actual UPDATE and transaction SQL in an isolated SQLite DB.
// PostgreSQL-specific read queries are stubbed. This is not a PostgreSQL or HTTP integration test.
function harness(t, status, archived) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(`CREATE TABLE surat_permohonan (
    id_permohonan INTEGER PRIMARY KEY, status TEXT, diarsipkan_at TEXT,
    catatan_admin TEXT, diproses_oleh INTEGER, diproses_pada TEXT, updated_at TEXT
  ); CREATE TABLE surat_permohonan_riwayat (
    id_permohonan INTEGER, aksi TEXT, status TEXT, catatan TEXT, id_user INTEGER
  );`)
  db.prepare('INSERT INTO surat_permohonan (id_permohonan, status, diarsipkan_at) VALUES (?, ?, ?)')
    .run(1, status, archived ? '2026-12-29' : null)
  let released = false
  const client = {
    async query(sql, params = []) {
      const bindings = Object.fromEntries(params.map((value, index) => [`$${index + 1}`, value]))
      const statement = db.prepare(sql)
      const rows = /RETURNING/i.test(sql) ? statement.all(bindings) : (statement.run(bindings), [])
      return { rows }
    },
    release() { released = true },
  }
  const pool = {
    connect: async () => client,
    async query(sql) {
      if (sql.includes('FROM surat_permohonan s')) {
        return { rows: [db.prepare('SELECT id_permohonan AS idPermohonan, status FROM surat_permohonan WHERE id_permohonan = 1').get()] }
      }
      if (sql.includes('FROM surat_permohonan_riwayat r')) return { rows: [] }
      throw new Error(`Unexpected read query: ${sql}`)
    },
  }
  const source = readFileSync(new URL('../src/modules/surat-permohonan/surat-permohonan.service.ts', import.meta.url), 'utf8')
  const script = stripTypeScriptTypes(source).replace(/^import .*;\s*$/gm, '').replace(/^export /gm, '')
  const change = vm.runInNewContext(`${script}; tindakLanjutiPermohonan`, { pool })
  return {
    change,
    snapshot: () => db.prepare('SELECT * FROM surat_permohonan').get(),
    history: () => db.prepare('SELECT * FROM surat_permohonan_riwayat').all(),
    released: () => released,
  }
}

for (const original of ['DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES', 'SELESAI', 'DITOLAK', 'DIBATALKAN']) {
  for (const archived of [false, true]) {
    for (const target of ['PERLU_PERBAIKAN', 'DIPROSES', 'DITOLAK']) {
      test(`${original}${archived ? ' archived' : ''} -> ${target}`, async t => {
        const h = harness(t, original, archived)
        const before = h.snapshot()
        const result = await h.change(1, target, 'Catatan admin', 2)
        const allowed = !archived && ['DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES'].includes(original)
        if (allowed) {
          assert.equal(result.status, target)
          assert.equal(h.snapshot().status, target)
          assert.equal(h.history().length, 1)
          assert.equal(h.history()[0].aksi, target)
        } else {
          assert.equal(result, null)
          assert.deepEqual(h.snapshot(), before)
          assert.equal(h.history().length, 0)
        }
        assert.equal(h.released(), true)
      })
    }
  }
}

test('a stale action cannot reopen a request rejected by an earlier action', async t => {
  const h = harness(t, 'DIAJUKAN', false)
  await h.change(1, 'DITOLAK', 'Ditolak', 2)
  assert.equal(await h.change(1, 'DIPROSES', null, 2), null)
  assert.equal(h.snapshot().status, 'DITOLAK')
  assert.equal(h.history().length, 1)
})
