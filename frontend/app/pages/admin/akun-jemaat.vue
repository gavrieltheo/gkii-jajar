<script setup lang="ts">
type Jemaat = { idJemaat: number; namaLengkap: string; telepon: string | null; statusJemaat: string }
const { apiFetch } = useApi()
const tokenAdmin = useCookie<string | null>('gkii_admin_token')
const authorization = computed(() => ({ Authorization: `Bearer ${tokenAdmin.value}` }))
const { data: daftarJemaat, pending } = await useAsyncData(
  'admin-akun-jemaat',
  async () => (await apiFetch<Jemaat[]>('/jemaat', { headers: authorization.value })).data,
  { server: false, default: () => [] }
)
const idJemaat = ref<number | null>(null)
const email = ref('')
const pesan = ref('')
const error = ref('')
const menyimpan = ref(false)
async function buatAkun() {
  pesan.value = ''; error.value = ''
  if (!idJemaat.value || !email.value.trim()) { error.value = 'Pilih jemaat dan isi email Google-nya.'; return }
  menyimpan.value = true
  try { await apiFetch(`/jemaat/${idJemaat.value}/akun`, { method: 'POST', headers: authorization.value, body: { email: email.value } }); pesan.value = 'Akses Google jemaat sudah diaktifkan. Jemaat dapat masuk memakai email ini setelah Login Google dikonfigurasi.'; email.value = '' }
  catch (caught: unknown) { error.value = (caught as { data?: { message?: string } }).data?.message ?? 'Akun belum dapat dibuat.' }
  finally { menyimpan.value = false }
}
useHead({ title: 'Akun Jemaat | Admin GKII Jajar Solo' })
definePageMeta({ layout: 'admin', middleware: ['admin'] })
</script>

<template><div>
  <div class="page-heading"><div><p class="page-label mb-2">PORTAL JEMAAT</p><h1 class="h2 mb-2">Aktivasi akses Google jemaat</h1><p class="text-secondary mb-0">Aktifkan hanya setelah identitas serta email Google jemaat diverifikasi.</p></div></div>
  <section class="data-panel"><div class="form-content"><div v-if="pesan" class="alert alert-success" role="status">{{ pesan }}</div><div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div><form class="row g-3" @submit.prevent="buatAkun"><div class="col-12"><label for="jemaat" class="form-label">Jemaat</label><select id="jemaat" v-model.number="idJemaat" class="form-select" :disabled="pending"><option :value="null">Pilih jemaat</option><option v-for="jemaat in daftarJemaat" :key="jemaat.idJemaat" :value="jemaat.idJemaat">{{ jemaat.namaLengkap }}{{ jemaat.telepon ? ` — ${jemaat.telepon}` : '' }}</option></select></div><div class="col-12"><label for="email" class="form-label">Email Google yang disetujui</label><input id="email" v-model="email" type="email" class="form-control" autocomplete="off" required><div class="form-text">Tidak ada password jemaat. Email ini harus sama dengan akun Google yang dipakai jemaat saat masuk.</div></div><div class="col-12"><button type="submit" class="btn btn-gkii-primary" :disabled="menyimpan">{{ menyimpan ? 'Mengaktifkan…' : 'Aktifkan akses Google' }}</button></div></form></div></section>
</div></template>

<style scoped>
.page-heading{margin-bottom:1.5rem}.page-label{color:var(--gkii-gold-500);font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase}.data-panel{background:var(--gkii-surface);border:1px solid var(--gkii-border);border-radius:var(--radius-lg);overflow:hidden}.form-content{max-width:44rem;padding:1.5rem}.alert{border-radius:var(--radius-md);margin-bottom:1.25rem}.form-control,.form-select{min-height:44px}.btn:focus-visible,.form-control:focus-visible,.form-select:focus-visible{outline:3px solid var(--gkii-gold-500);outline-offset:2px}@media(max-width:575.98px){.form-content{padding:1rem}.page-heading{margin-bottom:1rem}}
</style>
