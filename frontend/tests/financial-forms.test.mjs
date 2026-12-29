import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import test from 'node:test'
import vm from 'node:vm'
import { computed, reactive, ref, watch, nextTick, vModelText } from 'vue'

// Execute the actual page setup with Nuxt IO stubbed; no server or database calls.
async function loadForm(page) {
  const calls = []
  const source = readFileSync(new URL(`../app/pages/admin/${page}.vue`, import.meta.url), 'utf8')
  const script = source.match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1]
  const context = vm.createContext({
    computed, reactive, ref, watch, nextTick,
    useApi: () => ({ apiFetch: async (...args) => { calls.push(args); return { data: {} } } }),
    useCookie: () => ref(null),
    useAsyncData: async () => ({ data: ref(null), pending: ref(false), error: ref(null), refresh: async () => {} }),
    useHead: () => {},
    definePageMeta: () => {},
  })
  const submit = page === 'persembahan' ? 'simpanPersembahan' : 'simpanKeuangan'
  const setup = await vm.runInContext(`(async () => { ${stripTypeScriptTypes(script)}; return { form, validasiField, kesalahanForm, submit: ${submit}, edit: bukaFormEdit, sedangMenyimpan, pesanError }; })()`, context)
  return { ...setup, calls }
}

// Use Vue's actual input directive to reproduce type="number" coercion.
function typeNumber(form, field, value) {
  const listeners = {}
  const element = {
    type: 'number', value, composing: false,
    addEventListener: (event, callback) => { listeners[event] = callback },
  }
  vModelText.created(element, { modifiers: {} }, {
    props: { type: 'number', 'onUpdate:modelValue': value => { form[field] = value } },
  })
  listeners.input({ target: element })
}

for (const [page, field] of [['persembahan', 'nominal'], ['keuangan', 'jumlah']]) {
  test(`${page}: existing string amount is accepted`, async () => {
    const { form, validasiField } = await loadForm(page)
    form[field] = '10000.50'
    assert.equal(validasiField(field), true)
  })

  test(`${page}: amount typed into number input is accepted`, async () => {
    const { form, validasiField, kesalahanForm } = await loadForm(page)
    typeNumber(form, field, '10000.50')
    assert.equal(typeof form[field], 'number')
    assert.equal(validasiField(field), true, kesalahanForm[field])
  })

  test(`${page}: empty and nonpositive amounts are rejected`, async () => {
    const { form, validasiField } = await loadForm(page)
    for (const value of ['', '0', '-1', '0.001']) {
      typeNumber(form, field, value)
      assert.equal(validasiField(field), false)
    }
  })

  for (const editing of [false, true]) {
    test(`${page}: ${editing ? 'edit' : 'create'} submits typed amount as a string`, async () => {
      const { form, edit, submit, calls, sedangMenyimpan, pesanError } = await loadForm(page)
      if (editing) edit({ idPersembahan: 7, idKeuangan: 9, idKategori: 1, tanggal: '2026-12-29', nominal: '100', jumlah: '100', jenis: 'PEMASUKAN', sumber: 'Persembahan', keterangan: null })
      Object.assign(form, { idKategori: 1, tanggal: '2026-12-29', sumber: 'Persembahan' })
      typeNumber(form, field, '10000.50')
      await submit()
      assert.equal(calls.length, 1)
      assert.equal(calls[0][1].method, editing ? 'PUT' : 'POST')
      assert.equal(calls[0][1].body[field], '10000.5')
      assert.equal(sedangMenyimpan.value, false)
      assert.equal(pesanError.value, '')
    })
  }
}
