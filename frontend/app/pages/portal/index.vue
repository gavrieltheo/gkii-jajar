<script setup lang="ts">
type Status = 'DIAJUKAN' | 'PERLU_PERBAIKAN' | 'DIPROSES' | 'SELESAI' | 'DITOLAK'
type Permohonan = { idPermohonan: number; tujuan: string; tanggalDibutuhkan: string | null; catatanPemohon: string | null; status: Status; catatanAdmin: string | null; dokumenTersedia: boolean; createdAt: string }
const { apiFetch } = useApi()
const token = useCookie<string | null>('gkii_jemaat_token')
const data = useCookie<{ nama: string } | null>('gkii_jemaat_data')
if (!token.value) await navigateTo('/portal/login')
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))
const tujuan = ref('')
const tanggalDibutuhkan = ref('')
const catatanPemohon = ref('')
const pesan = ref('')
const error = ref('')
const mengirim = ref(false)
const revisiId = ref<number | null>(null)
const revisi = reactive({ tujuan: '', tanggalDibutuhkan: '', catatanPemohon: '' })
const mengirimRevisi = ref(false)
const { data: daftar, refresh } = await useAsyncData('permohonan-saya', async () => (await apiFetch<Permohonan[]>('/surat-permohonan/saya', { headers: headers.value })).data)
function label(status: Status) { return ({ DIAJUKAN: 'Diajukan', PERLU_PERBAIKAN: 'Perlu perbaikan', DIPROSES: 'Diproses', SELESAI: 'Selesai', DITOLAK: 'Ditolak' })[status] }
async function kirim() {
  pesan.value = ''; error.value = ''
  if (!tujuan.value.trim()) { error.value = 'Tujuan surat wajib diisi.'; return }
  mengirim.value = true
  try {
    await apiFetch('/surat-permohonan', { method: 'POST', headers: headers.value, body: { tujuan: tujuan.value, tanggalDibutuhkan: tanggalDibutuhkan.value || null, catatanPemohon: catatanPemohon.value || null } })
    tujuan.value = ''; tanggalDibutuhkan.value = ''; catatanPemohon.value = ''
    pesan.value = 'Permohonan berhasil dikirim.'; await refresh()
  } catch (caught: unknown) { error.value = (caught as { data?: { message?: string } }).data?.message ?? 'Permohonan belum dapat dikirim.' } finally { mengirim.value = false }
}
function mulaiRevisi(item: Permohonan) { revisiId.value = item.idPermohonan; revisi.tujuan = item.tujuan; revisi.tanggalDibutuhkan = item.tanggalDibutuhkan ?? ''; revisi.catatanPemohon = item.catatanPemohon ?? ''; pesan.value = ''; error.value = '' }
async function kirimUlang() {
  if (!revisiId.value || !revisi.tujuan.trim()) return
  mengirimRevisi.value = true; pesan.value = ''; error.value = ''
  try {
    await apiFetch(`/surat-permohonan/${revisiId.value}`, { method: 'PUT', headers: headers.value, body: { tujuan: revisi.tujuan, tanggalDibutuhkan: revisi.tanggalDibutuhkan || null, catatanPemohon: revisi.catatanPemohon || null } })
    revisiId.value = null; pesan.value = 'Perbaikan berhasil dikirim ulang untuk ditinjau admin.'; await refresh()
  } catch (caught: unknown) { error.value = (caught as { data?: { message?: string } }).data?.message ?? 'Perbaikan belum dapat dikirim ulang.' } finally { mengirimRevisi.value = false }
}
async function unduhDokumen(idPermohonan: number) {
  error.value = ''
  try { const result = await apiFetch<{ url: string }>(`/surat-permohonan/${idPermohonan}/dokumen`, { headers: headers.value }); window.open(result.data.url, '_blank', 'noopener') } catch (caught: unknown) { error.value = (caught as { data?: { message?: string } }).data?.message ?? 'Dokumen belum dapat diunduh.' }
}
async function keluar() { token.value = null; data.value = null; await navigateTo('/portal/login') }
useHead({ title: 'Portal Jemaat | GKII Jajar Solo' })
</script>

<template>
  <main class="portal"><header><NuxtLink to="/">GKII Jajar Solo</NuxtLink><button class="btn btn-outline-gkii btn-sm" @click="keluar">Keluar</button></header><div class="container py-5"><p class="label">PORTAL JEMAAT</p><h1>Halo, {{ data?.nama }}</h1><p class="text-secondary">Ajukan Surat Keterangan Jemaat dan pantau prosesnya di sini.</p>
    <section class="panel"><h2>Ajukan surat keterangan jemaat</h2><div v-if="pesan" class="alert alert-success">{{ pesan }}</div><div v-if="error" class="alert alert-danger">{{ error }}</div><form class="row g-3" @submit.prevent="kirim"><div class="col-12"><label class="form-label">Tujuan surat</label><input v-model="tujuan" class="form-control" placeholder="Contoh: Keperluan administrasi kampus" required></div><div class="col-md-6"><label class="form-label">Dibutuhkan tanggal</label><input v-model="tanggalDibutuhkan" type="date" class="form-control"></div><div class="col-12"><label class="form-label">Catatan tambahan</label><textarea v-model="catatanPemohon" class="form-control" rows="3"></textarea></div><div class="col-12"><button class="btn btn-gkii-primary" :disabled="mengirim">{{ mengirim ? 'Mengirim…' : 'Kirim permohonan' }}</button></div></form></section>
    <section class="panel"><h2>Permohonan saya</h2><div v-if="daftar?.length" class="table-responsive"><table class="table align-middle"><thead><tr><th>Tujuan</th><th>Status</th><th>Catatan admin</th><th></th></tr></thead><tbody><template v-for="item in daftar" :key="item.idPermohonan"><tr><td>{{ item.tujuan }}<small v-if="item.tanggalDibutuhkan" class="d-block text-secondary">Dibutuhkan: {{ item.tanggalDibutuhkan }}</small></td><td><span class="status-badge">{{ label(item.status) }}</span></td><td>{{ item.catatanAdmin || '—' }}</td><td class="text-end"><button v-if="item.status === 'PERLU_PERBAIKAN'" class="btn btn-sm btn-outline-gkii" @click="mulaiRevisi(item)">Perbaiki data</button><button v-if="item.status === 'SELESAI' && item.dokumenTersedia" class="btn btn-sm btn-gkii-primary" @click="unduhDokumen(item.idPermohonan)">Unduh PDF</button></td></tr><tr v-if="revisiId === item.idPermohonan" class="revisi-row"><td colspan="4"><p class="fw-semibold mb-3">Perbaiki data lalu kirim ulang</p><form class="row g-3" @submit.prevent="kirimUlang"><div class="col-12"><label class="form-label">Tujuan surat</label><input v-model="revisi.tujuan" class="form-control" required></div><div class="col-md-6"><label class="form-label">Dibutuhkan tanggal</label><input v-model="revisi.tanggalDibutuhkan" type="date" class="form-control"></div><div class="col-12"><label class="form-label">Catatan tambahan</label><textarea v-model="revisi.catatanPemohon" class="form-control" rows="3"></textarea></div><div class="col-12 d-flex gap-2"><button class="btn btn-gkii-primary" :disabled="mengirimRevisi">{{ mengirimRevisi ? 'Mengirim…' : 'Kirim ulang' }}</button><button type="button" class="btn btn-outline-secondary" @click="revisiId = null">Batal</button></div></form></td></tr></template></tbody></table></div><p v-else class="text-secondary mb-0">Belum ada permohonan.</p></section>
  </div></main>
</template>

<style scoped>
.portal{background:var(--gkii-cream);min-height:100vh}.portal header{align-items:center;background:var(--gkii-surface);display:flex;justify-content:space-between;padding:1rem max(1.5rem,calc((100% - 70rem)/2))}.portal header a{color:var(--gkii-green-900);font-weight:700;text-decoration:none}.label{color:var(--gkii-gold-500);font-size:.75rem;font-weight:700;letter-spacing:.12em}.panel{background:var(--gkii-surface);border:1px solid var(--gkii-border);margin-top:1.5rem;padding:1.5rem}.panel h2{font-size:1.25rem;margin-bottom:1rem}.form-control{min-height:44px}.status-badge{background:var(--gkii-green-100);border-radius:999px;color:var(--gkii-green-900);font-size:.75rem;font-weight:700;padding:.35rem .65rem}.revisi-row td{background:var(--gkii-cream)}
</style>
