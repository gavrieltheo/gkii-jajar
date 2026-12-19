<script setup lang="ts">
type Status =
  "DIAJUKAN" | "PERLU_PERBAIKAN" | "DIPROSES" | "SELESAI" | "DITOLAK";
type Tindakan = Extract<Status, "PERLU_PERBAIKAN" | "DIPROSES" | "DITOLAK">;
type Riwayat = { idRiwayat: number; aksi: string; catatan: string | null; pelaku: string | null; createdAt: string };
type Permohonan = {
  idPermohonan: number;
  namaLengkap: string;
  tujuan: string;
  tanggalDibutuhkan: string | null;
  catatanPemohon: string | null;
  status: Status;
  catatanAdmin: string | null;
  dokumenTersedia: boolean;
  createdAt: string;
  riwayat: Riwayat[];
};
const { apiFetch } = useApi();
const tokenAdmin = useCookie<string | null>("gkii_admin_token");
const authorization = computed(() => ({
  Authorization: `Bearer ${tokenAdmin.value}`,
}));
const {
  data: permohonan,
  pending,
  error,
  refresh,
} = await useAsyncData(
  "admin-surat-permohonan",
  async () =>
    (
      await apiFetch<Permohonan[]>("/admin/surat-permohonan", {
        headers: authorization.value,
      })
    ).data,
);
const diproses = ref<number | null>(null);
const pesan = ref("");
const gagal = ref("");
const filePdf = reactive<Record<number, File | null>>({});
function labelStatus(status: Status) {
  return {
    DIAJUKAN: "Diajukan",
    PERLU_PERBAIKAN: "Perlu perbaikan",
    DIPROSES: "Diproses",
    SELESAI: "Selesai",
    DITOLAK: "Ditolak",
  }[status];
}
function labelAksi(aksi: string) {
  return { DIAJUKAN: "Permohonan diajukan", DIPERBAIKI: "Perbaikan dikirim ulang", PERLU_PERBAIKAN: "Admin meminta perbaikan", DIPROSES: "Permohonan diproses", DITOLAK: "Permohonan ditolak", SELESAI: "Surat selesai", MIGRASI: "Riwayat mulai dicatat" }[aksi] ?? aksi;
}
function formatWaktu(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
async function tindakLanjuti(item: Permohonan, status: Tindakan) {
  diproses.value = item.idPermohonan;
  pesan.value = "";
  gagal.value = "";
  try {
    await apiFetch(`/admin/surat-permohonan/${item.idPermohonan}/status`, {
      method: "PUT",
      headers: authorization.value,
      body: { status, catatanAdmin: item.catatanAdmin },
    });
    pesan.value = "Tindakan admin berhasil disimpan.";
    await refresh();
  } catch (caught: unknown) {
    gagal.value =
      (caught as { data?: { message?: string } }).data?.message ??
      "Tindakan belum dapat disimpan.";
  } finally {
    diproses.value = null;
  }
}
function pilihPdf(idPermohonan: number, event: Event) {
  filePdf[idPermohonan] = (event.target as HTMLInputElement).files?.[0] ?? null;
}
async function unggahDanSelesaikan(item: Permohonan) {
  const file = filePdf[item.idPermohonan];
  if (!file) {
    gagal.value = "Pilih berkas PDF terlebih dahulu.";
    return;
  }
  if (file.type !== "application/pdf" || file.size > 10 * 1024 * 1024) {
    gagal.value = "Berkas harus PDF dengan ukuran maksimal 10 MB.";
    return;
  }
  diproses.value = item.idPermohonan;
  pesan.value = "";
  gagal.value = "";
  try {
    await apiFetch(`/admin/surat-permohonan/${item.idPermohonan}/dokumen`, {
      method: "PUT",
      headers: { ...authorization.value, "Content-Type": "application/pdf" },
      body: file,
    });
    pesan.value = "PDF berhasil diunggah dan permohonan dinyatakan selesai.";
    filePdf[item.idPermohonan] = null;
    await refresh();
  } catch (caught: unknown) {
    gagal.value =
      (caught as { data?: { message?: string } }).data?.message ??
      "PDF belum dapat diunggah.";
  } finally {
    diproses.value = null;
  }
}
useHead({ title: "Pengajuan Surat | Admin GKII Jajar Solo" });
definePageMeta({ layout: "admin", middleware: ["admin"] });
</script>

<template>
  <div>
    <div class="page-heading">
      <div>
        <p class="page-label mb-2">LAYANAN JEMAAT</p>
        <h1 class="h2 mb-2">Pengajuan surat</h1>
        <p class="text-secondary mb-0">
          Tinjau, beri catatan perbaikan, dan unggah surat PDF yang selesai.
        </p>
      </div>
      <button
        class="btn btn-outline-gkii"
        :disabled="pending"
        @click="refresh()"
      >
        Muat ulang
      </button>
    </div>
    <div v-if="pesan" class="alert alert-success" role="status">
      {{ pesan }}
    </div>
    <div v-if="gagal" class="alert alert-danger" role="alert">{{ gagal }}</div>
    <section class="data-panel">
      <div v-if="pending" class="p-4">Memuat pengajuan…</div>
      <div v-else-if="error" class="p-4 text-danger">
        Data pengajuan belum dapat dimuat.
      </div>
      <div v-else-if="permohonan?.length" class="table-responsive">
        <table class="table align-middle mb-0">
          <thead>
            <tr>
              <th>Jemaat</th>
              <th>Tujuan</th>
              <th>Status</th>
              <th>Catatan pemohon</th>
              <th>Tindak lanjut</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in permohonan" :key="item.idPermohonan">
              <td class="fw-semibold">{{ item.namaLengkap }}</td>
              <td>
                {{ item.tujuan
                }}<small
                  v-if="item.tanggalDibutuhkan"
                  class="d-block text-secondary"
                  >Dibutuhkan: {{ item.tanggalDibutuhkan }}</small
                >
              </td>
              <td>
                <span class="status-badge">{{ labelStatus(item.status) }}</span>
                <details v-if="item.riwayat.length" class="mt-2">
                  <summary>Riwayat</summary>
                  <ol class="riwayat-list">
                    <li v-for="entry in item.riwayat" :key="entry.idRiwayat">
                      <strong>{{ labelAksi(entry.aksi) }}</strong><span v-if="entry.catatan"> — {{ entry.catatan }}</span>
                      <small>{{ formatWaktu(entry.createdAt) }}<template v-if="entry.pelaku"> · {{ entry.pelaku }}</template></small>
                    </li>
                  </ol>
                </details>
              </td>
              <td>{{ item.catatanPemohon || "—" }}</td>
              <td class="action-cell">
                <template v-if="item.status !== 'SELESAI'"
                  ><label
                    class="visually-hidden"
                    :for="`catatan-${item.idPermohonan}`"
                    >Catatan admin</label
                  ><textarea
                    :id="`catatan-${item.idPermohonan}`"
                    v-model="item.catatanAdmin"
                    class="form-control form-control-sm mb-2"
                    rows="2"
                    placeholder="Catatan untuk jemaat (wajib bila perlu perbaikan/ditolak)"
                  ></textarea>
                  <div class="d-flex flex-wrap gap-1">
                    <button
                      class="btn btn-sm btn-outline-warning"
                      :disabled="diproses === item.idPermohonan"
                      @click="tindakLanjuti(item, 'PERLU_PERBAIKAN')"
                    >
                      Minta perbaikan</button
                    ><button
                      class="btn btn-sm btn-outline-gkii"
                      :disabled="diproses === item.idPermohonan"
                      @click="tindakLanjuti(item, 'DIPROSES')"
                    >
                      Proses</button
                    ><button
                      class="btn btn-sm btn-outline-danger"
                      :disabled="diproses === item.idPermohonan"
                      @click="tindakLanjuti(item, 'DITOLAK')"
                    >
                      Tolak
                    </button>
                  </div>
                  <div v-if="item.status === 'DIPROSES'" class="mt-3">
                    <label class="form-label small"
                      >PDF surat final (maks. 10 MB)</label
                    ><input
                      class="form-control form-control-sm mb-2"
                      type="file"
                      accept="application/pdf"
                      @change="pilihPdf(item.idPermohonan, $event)"
                    /><button
                      class="btn btn-sm btn-gkii-primary"
                      :disabled="diproses === item.idPermohonan"
                      @click="unggahDanSelesaikan(item)"
                    >
                      Unggah PDF &amp; selesaikan
                    </button>
                  </div></template
                ><span v-else class="text-success fw-semibold"
                  >PDF siap diunduh jemaat</span
                >
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="p-5 text-center text-secondary">
        Belum ada permohonan surat.
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-heading {
  align-items: flex-start;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}
.page-label {
  color: var(--gkii-gold-500);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.data-panel {
  background: var(--gkii-surface);
  border: 1px solid var(--gkii-border);
  box-shadow: 0 0.5rem 1.5rem rgb(18 63 50 / 6%);
}
th {
  background: var(--gkii-cream);
  color: var(--gkii-green-900);
  font-size: 0.75rem;
  text-transform: uppercase;
}
.status-badge {
  background: var(--gkii-green-100);
  border-radius: 999px;
  color: var(--gkii-green-900);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.35rem 0.65rem;
}
.action-cell {
  min-width: 19rem;
}
.riwayat-list {
  font-size: 0.8rem;
  margin: 0.5rem 0 0;
  padding-left: 1rem;
}
.riwayat-list small {
  color: var(--bs-secondary-color);
  display: block;
}
@media (max-width: 575.98px) {
  .page-heading {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
