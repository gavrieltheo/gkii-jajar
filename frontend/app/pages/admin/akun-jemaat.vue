<script setup lang="ts">
type Jemaat = { idJemaat: number; namaLengkap: string; telepon: string | null; statusJemaat: string }
const { apiFetch } = useApi()
const tokenAdmin = useCookie<string | null>('gkii_admin_token')
const authorization = computed(() => ({ Authorization: `Bearer ${tokenAdmin.value}` }))
const { data: daftarJemaat, pending } = await useAsyncData('admin-akun-jemaat', async () => (await apiFetch<Jemaat[]>('/jemaat', { headers: authorization.value })).data)
const idJemaat = ref<number | null>(null)
const email = ref('')
const password = ref('')
const pesan = ref('')
const error = ref('')
const menyimpan = ref(false)
async function buatAkun() {
  pesan.value = ''; error.value = ''
  if (!idJemaat.value || !email.value.trim() || password.value.length < 12) { error.value = 'Pilih jemaat, isi email, dan gunakan password minimal 12 karakter.'; return }
  menyimpan.value = true
  try { await apiFetch(`/jemaat/${idJemaat.value}/akun`, { method: 'POST', headers: authorization.value, body: { email: email.value, password: password.value } }); pesan.value = 'Akun jemaat dibuat. Sampaikan password sementara ini secara pribadi, lalu hapus dari catatan Anda.'; password.value = '' }
  catch (caught: unknown) { error.value = (caught as { data?: { message?: string } }).data?.message ?? 'Akun belum dapat dibuat.' }
  finally { menyimpan.value = false }
}
useHead({ title: 'Akun Jemaat | Admin GKII Jajar Solo' })
definePageMeta({ layout: 'admin', middleware: ['admin'] })
</script>

<template><div>
  <div class="page-heading"><div><p class="page-label mb-2">PORTAL JEMAAT</p><h1 class="h2 mb-2">Aktivasi akun jemaat</h1><p class="text-secondary mb-0">Buat akun hanya setelah identitas jemaat diverifikasi.</p></div></div>
  <section class="data-panel p-4"><div v-if="pesan" class="alert alert-success" role="status">{{ pesan }}</div><div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div><form class="row g-3" @submit.prevent="buatAkun"><div class="col-12"><label for="jemaat" class="form-label">Jemaat</label><select id="jemaat" v-model.number="idJemaat" class="form-select" :disabled="pending"><option :value="null">Pilih jemaat</option><option v-for="jemaat in daftarJemaat" :key="jemaat.idJemaat" :value="jemaat.idJemaat">{{ jemaat.namaLengkap }}{{ jemaat.telepon ? ` — ${jemaat.telepon}` : '' }}</option></select></div><div class="col-md-6"><label for="email" class="form-label">Email akun</label><input id="email" v-model="email" type="email" class="form-control" autocomplete="off" required></div><div class="col-md-6"><label for="password" class="form-label">Password sementara</label><input id="password" v-model="password" type="password" minlength="12" class="form-control" autocomplete="new-password" required><div class="form-text">Minimal 12 karakter. Password tidak ditampilkan lagi setelah dibuat.</div></div><div class="col-12"><button type="submit" class="btn btn-gkii-primary" :disabled="menyimpan">{{ menyimpan ? 'Membuat akun…' : 'Buat akun jemaat' }}</button></div></form></section>
</div></template>

<style scoped>
.page-heading{margin-bottom:1.5rem}.page-label{color:var(--gkii-gold-500);font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase}.data-panel{background:var(--gkii-surface);border:1px solid var(--gkii-border);box-shadow:0 .5rem 1.5rem rgb(18 63 50 / 6%)}.form-control,.form-select{min-height:44px}
</style>
