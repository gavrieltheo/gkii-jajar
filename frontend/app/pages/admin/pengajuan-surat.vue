<script setup lang="ts">
type Status = 'DIAJUKAN' | 'PERLU_PERBAIKAN' | 'DIPROSES' | 'SELESAI' | 'DITOLAK'
type Permohonan = { idPermohonan: number; namaLengkap: string; tujuan: string; tanggalDibutuhkan: string | null; catatanPemohon: string | null; status: Status; catatanAdmin: string | null; dokumenUrl: string | null; createdAt: string }
const { apiFetch } = useApi()
const tokenAdmin = useCookie<string | null>('gkii_admin_token')
const authorization = computed(() => ({ Authorization: `Bearer ${tokenAdmin.value}` }))
const { data: permohonan, pending, error, refresh } = await useAsyncData('admin-surat-permohonan', async () => (await apiFetch<Permohonan[]>('/admin/surat-permohonan', { headers: authorization.value })).data)
const diproses = ref<number | null>(null)
const pesan = ref('')
function labelStatus(status: Status) { return ({ DIAJUKAN: 'Diajukan', PERLU_PERBAIKAN: 'Perlu perbaikan', DIPROSES: 'Diproses', SELESAI: 'Selesai', DITOLAK: 'Ditolak' })[status] }
async function ubahStatus(item: Permohonan, status: Status) { diproses.value = item.idPermohonan; pesan.value = ''; try { await apiFetch(`/admin/surat-permohonan/${item.idPermohonan}/status`, { method: 'PUT', headers: authorization.value, body: { status, catatanAdmin: item.catatanAdmin, dokumenUrl: item.dokumenUrl } }); pesan.value = 'Status permohonan diperbarui.'; await refresh() } catch { pesan.value = 'Status belum dapat diperbarui.' } finally { diproses.value = null } }
useHead({ title: 'Pengajuan Surat | Admin GKII Jajar Solo' })
definePageMeta({ layout: 'admin', middleware: ['admin'] })
</script>

<template><div>
  <div class="page-heading"><div><p class="page-label mb-2">LAYANAN JEMAAT</p><h1 class="h2 mb-2">Pengajuan surat</h1><p class="text-secondary mb-0">Tinjau dan tindak lanjuti permohonan surat dari jemaat.</p></div><button class="btn btn-outline-gkii" :disabled="pending" @click="refresh()">Muat ulang</button></div>
  <div v-if="pesan" class="alert alert-info" role="status">{{ pesan }}</div>
  <section class="data-panel"><div v-if="pending" class="p-4">Memuat pengajuan…</div><div v-else-if="error" class="p-4 text-danger">Data pengajuan belum dapat dimuat.</div><div v-else-if="permohonan?.length" class="table-responsive"><table class="table align-middle mb-0"><thead><tr><th>Jemaat</th><th>Tujuan</th><th>Status</th><th>Catatan pemohon</th><th>Aksi</th></tr></thead><tbody><tr v-for="item in permohonan" :key="item.idPermohonan"><td class="fw-semibold">{{ item.namaLengkap }}</td><td>{{ item.tujuan }}<small v-if="item.tanggalDibutuhkan" class="d-block text-secondary">Dibutuhkan: {{ item.tanggalDibutuhkan }}</small></td><td><span class="status-badge">{{ labelStatus(item.status) }}</span></td><td>{{ item.catatanPemohon || '—' }}</td><td><select class="form-select form-select-sm" :value="item.status" :disabled="diproses === item.idPermohonan" @change="ubahStatus(item, ($event.target as HTMLSelectElement).value as Status)"><option value="DIAJUKAN">Diajukan</option><option value="PERLU_PERBAIKAN">Perlu perbaikan</option><option value="DIPROSES">Diproses</option><option value="SELESAI">Selesai</option><option value="DITOLAK">Ditolak</option></select></td></tr></tbody></table></div><div v-else class="p-5 text-center text-secondary">Belum ada permohonan surat.</div></section>
</div></template>

<style scoped>
.page-heading{align-items:flex-start;display:flex;gap:1rem;justify-content:space-between;margin-bottom:1.5rem}.page-label{color:var(--gkii-gold-500);font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase}.data-panel{background:var(--gkii-surface);border:1px solid var(--gkii-border);box-shadow:0 .5rem 1.5rem rgb(18 63 50 / 6%)}th{background:var(--gkii-cream);color:var(--gkii-green-900);font-size:.75rem;text-transform:uppercase}.status-badge{background:var(--gkii-green-100);border-radius:999px;color:var(--gkii-green-900);font-size:.75rem;font-weight:700;padding:.35rem .65rem}@media(max-width:575.98px){.page-heading{align-items:stretch;flex-direction:column}}
</style>
