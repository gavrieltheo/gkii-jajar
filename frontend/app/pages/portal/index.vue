<script setup lang="ts">
type Status =
  | "DIAJUKAN"
  | "PERLU_PERBAIKAN"
  | "DIPROSES"
  | "SELESAI"
  | "DITOLAK"
  | "DIBATALKAN";
type Riwayat = {
  idRiwayat: number;
  aksi: string;
  status: Status;
  catatan: string | null;
  pelaku: string | null;
  createdAt: string;
};
type Permohonan = {
  idPermohonan: number;
  tujuan: string;
  tanggalDibutuhkan: string | null;
  catatanPemohon: string | null;
  status: Status;
  catatanAdmin: string | null;
  nomorSurat: string | null;
  dokumenTersedia: boolean;
  createdAt: string;
  riwayat: Riwayat[];
};
const { apiFetch } = useApi();
const token = useCookie<string | null>("gkii_jemaat_token");
const data = useCookie<{ nama: string } | null>("gkii_jemaat_data");
if (!token.value) await navigateTo("/portal/login");
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }));
const tujuan = ref("");
const tanggalDibutuhkan = ref("");
const catatanPemohon = ref("");
const pesan = ref("");
const error = ref("");
const mengirim = ref(false);
const revisiId = ref<number | null>(null);
const revisi = reactive({
  tujuan: "",
  tanggalDibutuhkan: "",
  catatanPemohon: "",
});
const mengirimRevisi = ref(false);
const riwayatTerbuka = ref<number | null>(null);
const {
  data: daftar,
  pending: sedangMemuat,
  error: gagalMemuat,
  refresh,
} = await useAsyncData(
  "permohonan-saya",
  async () =>
    (
      await apiFetch<Permohonan[]>("/surat-permohonan/saya", {
        headers: headers.value,
      })
    ).data,
  {
    // Token disimpan di cookie browser setelah login Google. Jangan memuat
    // data saat SSR karena request server tidak membawa token browser itu.
    server: false,
    default: () => [],
  },
);
function label(status: Status) {
  return {
    DIAJUKAN: "Diajukan",
    PERLU_PERBAIKAN: "Perlu perbaikan",
    DIPROSES: "Diproses",
    SELESAI: "Selesai",
    DITOLAK: "Ditolak",
    DIBATALKAN: "Dibatalkan",
  }[status];
}
function labelAksi(aksi: string) {
  return (
    {
      DIAJUKAN: "Permohonan diajukan",
      DIPERBAIKI: "Perbaikan dikirim ulang",
      PERLU_PERBAIKAN: "Admin meminta perbaikan",
      DIPROSES: "Permohonan diproses",
      DITOLAK: "Permohonan ditolak",
      SELESAI: "Surat selesai",
      DIBATALKAN: "Permohonan dibatalkan",
      NOMOR_SURAT_DIUBAH: "Nomor surat diperbarui",
      MIGRASI: "Riwayat mulai dicatat",
    }[aksi] ?? aksi
  );
}
function formatWaktu(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
async function kirim() {
  pesan.value = "";
  error.value = "";
  if (!tujuan.value.trim()) {
    error.value = "Tujuan surat wajib diisi.";
    return;
  }
  mengirim.value = true;
  try {
    await apiFetch("/surat-permohonan", {
      method: "POST",
      headers: headers.value,
      body: {
        tujuan: tujuan.value,
        tanggalDibutuhkan: tanggalDibutuhkan.value || null,
        catatanPemohon: catatanPemohon.value || null,
      },
    });
    tujuan.value = "";
    tanggalDibutuhkan.value = "";
    catatanPemohon.value = "";
    pesan.value = "Permohonan berhasil dikirim.";
    await refresh();
  } catch (caught: unknown) {
    error.value =
      (caught as { data?: { message?: string } }).data?.message ??
      "Permohonan belum dapat dikirim.";
  } finally {
    mengirim.value = false;
  }
}
function mulaiRevisi(item: Permohonan) {
  revisiId.value = item.idPermohonan;
  revisi.tujuan = item.tujuan;
  revisi.tanggalDibutuhkan = item.tanggalDibutuhkan ?? "";
  revisi.catatanPemohon = item.catatanPemohon ?? "";
  pesan.value = "";
  error.value = "";
}
async function kirimUlang() {
  pesan.value = "";
  error.value = "";
  if (!revisiId.value) return;
  if (!revisi.tujuan.trim()) {
    error.value = "Tujuan surat wajib diisi sebelum perbaikan dikirim ulang.";
    return;
  }
  mengirimRevisi.value = true;
  try {
    await apiFetch(`/surat-permohonan/${revisiId.value}`, {
      method: "PUT",
      headers: headers.value,
      body: {
        tujuan: revisi.tujuan,
        tanggalDibutuhkan: revisi.tanggalDibutuhkan || null,
        catatanPemohon: revisi.catatanPemohon || null,
      },
    });
    revisiId.value = null;
    pesan.value = "Perbaikan berhasil dikirim ulang untuk ditinjau admin.";
    await refresh();
  } catch (caught: unknown) {
    error.value =
      (caught as { data?: { message?: string } }).data?.message ??
      "Perbaikan belum dapat dikirim ulang.";
  } finally {
    mengirimRevisi.value = false;
  }
}
async function unduhDokumen(idPermohonan: number) {
  error.value = "";
  try {
    const result = await apiFetch<{ url: string }>(
      `/surat-permohonan/${idPermohonan}/dokumen`,
      { headers: headers.value },
    );
    window.open(result.data.url, "_blank", "noopener");
  } catch (caught: unknown) {
    error.value =
      (caught as { data?: { message?: string } }).data?.message ??
      "Dokumen belum dapat diunduh.";
  }
}
async function keluar() {
  token.value = null;
  data.value = null;
  await navigateTo("/portal/login");
}
useHead({ title: "Portal Jemaat | GKII Jajar Solo" });
</script>

<template>
  <main class="portal">
    <header>
      <NuxtLink to="/">GKII Jajar Solo</NuxtLink
      ><button class="btn btn-outline-gkii btn-sm" @click="keluar">
        Keluar
      </button>
    </header>
    <div class="container py-5">
      <p class="label">PORTAL JEMAAT</p>
      <h1>Halo, {{ data?.nama }}</h1>
      <p class="text-secondary">
        Ajukan Surat Keterangan Jemaat dan pantau prosesnya di sini.
      </p>
      <section class="panel">
        <h2>Ajukan surat keterangan jemaat</h2>
        <div v-if="pesan" class="alert alert-success">{{ pesan }}</div>
        <div v-if="error && !revisiId" class="alert alert-danger" role="alert">{{ error }}</div>
        <form class="row g-3" novalidate @submit.prevent="kirim">
          <div class="col-12">
            <label class="form-label">Tujuan surat <span class="text-danger">(wajib diisi)</span></label
            ><input
              v-model="tujuan"
              class="form-control"
              placeholder="Contoh: Keperluan administrasi kampus"
              required
            />
          </div>
          <div class="col-md-6">
            <label class="form-label">Dibutuhkan tanggal <span class="text-secondary">(opsional)</span></label
            ><input
              v-model="tanggalDibutuhkan"
              type="date"
              class="form-control"
            />
          </div>
          <div class="col-12">
            <label class="form-label">Catatan tambahan <span class="text-secondary">(opsional)</span></label
            ><textarea
              v-model="catatanPemohon"
              class="form-control"
              rows="3"
            ></textarea>
          </div>
          <div class="col-12">
            <button class="btn btn-gkii-primary" :disabled="mengirim">
              {{ mengirim ? "Mengirim…" : "Kirim permohonan" }}
            </button>
          </div>
        </form>
      </section>
      <section class="panel">
        <h2>Permohonan saya</h2>
        <p v-if="sedangMemuat" class="text-secondary mb-0" aria-live="polite">
          Memuat permohonan…
        </p>
        <div v-else-if="gagalMemuat" class="alert alert-danger mb-0" role="alert">
          Permohonan belum dapat dimuat. Periksa koneksi lalu coba lagi.
          <button class="btn btn-sm btn-outline-danger ms-2" type="button" @click="refresh()">
            Coba lagi
          </button>
        </div>
        <div v-else-if="daftar?.length" class="table-responsive">
          <table class="table align-middle">
            <thead>
              <tr>
                <th>Tujuan</th>
                <th>Status</th>
                <th>Catatan admin</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <template v-for="item in daftar" :key="item.idPermohonan"
                ><tr>
                  <td>
                    {{ item.tujuan
                    }}<small
                      v-if="item.tanggalDibutuhkan"
                      class="d-block text-secondary"
                      >Dibutuhkan: {{ item.tanggalDibutuhkan }}</small
                    >
                    <small v-if="item.nomorSurat" class="d-block text-secondary"
                      >Nomor surat: {{ item.nomorSurat }}</small
                    >
                  </td>
                  <td>
                    <span class="status-badge">{{ label(item.status) }}</span>
                    <button
                      v-if="item.riwayat.length"
                      class="btn-riwayat"
                      type="button"
                      @click="
                        riwayatTerbuka =
                          riwayatTerbuka === item.idPermohonan
                            ? null
                            : item.idPermohonan
                      "
                    >
                      {{
                        riwayatTerbuka === item.idPermohonan
                          ? "Tutup riwayat"
                          : `Lihat riwayat (${item.riwayat.length})`
                      }}
                    </button>
                  </td>
                  <td>
                    {{ item.catatanAdmin || "—" }}
                  </td>
                  <td class="text-end">
                    <button
                      v-if="item.status === 'PERLU_PERBAIKAN'"
                      class="btn btn-sm btn-outline-gkii"
                      @click="mulaiRevisi(item)"
                    >
                      Perbaiki data</button
                    ><button
                      v-if="item.status === 'SELESAI' && item.dokumenTersedia"
                      class="btn btn-sm btn-gkii-primary"
                      @click="unduhDokumen(item.idPermohonan)"
                    >
                      Unduh PDF
                    </button>
                  </td>
                </tr>
                <tr
                  v-if="riwayatTerbuka === item.idPermohonan"
                  class="riwayat-row"
                >
                  <td colspan="4">
                    <section
                      class="riwayat-panel"
                      aria-label="Riwayat pengajuan surat"
                    >
                      <div class="riwayat-heading">
                        <div>
                          <p class="riwayat-label">RIWAYAT PENGAJUAN</p>
                          <h2>Perjalanan permohonan</h2>
                        </div>
                        <button
                          class="btn btn-sm btn-outline-secondary"
                          type="button"
                          @click="riwayatTerbuka = null"
                        >
                          Tutup
                        </button>
                      </div>
                      <ol class="timeline">
                        <li
                          v-for="entry in item.riwayat"
                          :key="entry.idRiwayat"
                          class="timeline-item"
                        >
                          <span class="timeline-dot"></span>
                          <div>
                            <p class="timeline-title">
                              {{ labelAksi(entry.aksi) }}
                            </p>
                            <p v-if="entry.catatan" class="timeline-note">
                              {{ entry.catatan }}
                            </p>
                            <p class="timeline-meta">
                              {{ formatWaktu(entry.createdAt)
                              }}<template v-if="entry.pelaku">
                                · oleh {{ entry.pelaku }}</template
                              >
                            </p>
                          </div>
                        </li>
                      </ol>
                    </section>
                  </td>
                </tr>
                <tr v-if="revisiId === item.idPermohonan" class="revisi-row">
                  <td colspan="4">
                    <p class="fw-semibold mb-3">
                      Perbaiki data lalu kirim ulang
                    </p>
                    <form class="row g-3" novalidate @submit.prevent="kirimUlang">
                      <div v-if="error" class="col-12">
                        <div class="alert alert-danger mb-0" role="alert">{{ error }}</div>
                      </div>
                      <div class="col-12">
                        <label class="form-label">Tujuan surat <span class="text-danger">(wajib diisi)</span></label
                        ><input
                          v-model="revisi.tujuan"
                          class="form-control"
                          required
                        />
                      </div>
                      <div class="col-md-6">
                        <label class="form-label">Dibutuhkan tanggal <span class="text-secondary">(opsional)</span></label
                        ><input
                          v-model="revisi.tanggalDibutuhkan"
                          type="date"
                          class="form-control"
                        />
                      </div>
                      <div class="col-12">
                        <label class="form-label">Catatan tambahan <span class="text-secondary">(opsional)</span></label
                        ><textarea
                          v-model="revisi.catatanPemohon"
                          class="form-control"
                          rows="3"
                        ></textarea>
                      </div>
                      <div class="col-12 d-flex gap-2">
                        <button
                          class="btn btn-gkii-primary"
                          :disabled="mengirimRevisi"
                        >
                          {{
                            mengirimRevisi ? "Mengirim…" : "Kirim ulang"
                          }}</button><button
                          type="button"
                          class="btn btn-outline-secondary"
                          @click="revisiId = null"
                        >
                          Batal
                        </button>
                      </div>
                    </form>
                  </td>
                </tr></template
              >
            </tbody>
          </table>
        </div>
        <p v-else class="text-secondary mb-0">Belum ada permohonan.</p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.portal {
  background: var(--gkii-cream);
  min-height: 100vh;
}
.portal header {
  align-items: center;
  background: var(--gkii-surface);
  display: flex;
  justify-content: space-between;
  padding: 1rem max(1.5rem, calc((100% - 70rem) / 2));
}
.portal header a {
  color: var(--gkii-green-900);
  font-weight: 700;
  text-decoration: none;
}
.label {
  color: var(--gkii-gold-500);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}
.panel {
  background: var(--gkii-surface);
  border: 1px solid var(--gkii-border);
  margin-top: 1.5rem;
  padding: 1.5rem;
}
.panel h2 {
  font-size: 1.25rem;
  margin-bottom: 1rem;
}
.form-control {
  min-height: 44px;
}
.status-badge {
  background: var(--gkii-green-100);
  border-radius: 999px;
  color: var(--gkii-green-900);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.35rem 0.65rem;
}
.revisi-row td {
  background: var(--gkii-cream);
}
.btn-riwayat {
  background: transparent;
  border: 0;
  color: var(--gkii-green-900);
  display: block;
  font-size: 0.8rem;
  margin-top: 0.6rem;
  padding: 0;
  text-decoration: underline;
  text-underline-offset: 0.2rem;
}
.riwayat-row td {
  background: var(--gkii-cream);
  border-top: 0;
  padding: 0 1rem 1rem;
}
.riwayat-panel {
  background: var(--gkii-surface);
  border: 1px solid var(--gkii-border);
  border-left: 4px solid var(--gkii-gold-500);
  padding: 1.25rem;
}
.riwayat-heading {
  align-items: flex-start;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}
.riwayat-heading h2 {
  color: var(--gkii-green-900);
  font-size: 1rem;
  margin: 0;
}
.riwayat-label {
  color: var(--gkii-gold-500);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  margin: 0 0 0.3rem;
}
.timeline {
  list-style: none;
  margin: 0;
  padding: 0;
}
.timeline-item {
  display: grid;
  gap: 0.75rem;
  grid-template-columns: 0.8rem 1fr;
  padding-bottom: 1.1rem;
  position: relative;
}
.timeline-item:not(:last-child)::before {
  background: var(--gkii-border);
  content: "";
  height: calc(100% - 0.2rem);
  left: 0.34rem;
  position: absolute;
  top: 0.65rem;
  width: 1px;
}
.timeline-dot {
  background: var(--gkii-gold-500);
  border: 3px solid var(--gkii-surface);
  border-radius: 50%;
  box-shadow: 0 0 0 1px var(--gkii-gold-500);
  height: 0.72rem;
  margin-top: 0.2rem;
  width: 0.72rem;
}
.timeline-title,
.timeline-note,
.timeline-meta {
  margin: 0;
}
.timeline-title {
  color: var(--gkii-green-900);
  font-weight: 700;
}
.timeline-note {
  margin-top: 0.2rem;
}
.timeline-meta {
  color: var(--bs-secondary-color);
  font-size: 0.8rem;
  margin-top: 0.2rem;
}
</style>
