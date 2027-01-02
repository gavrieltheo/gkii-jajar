<script setup lang="ts">
type Status =
  | "DIAJUKAN"
  | "PERLU_PERBAIKAN"
  | "DIPROSES"
  | "SELESAI"
  | "DITOLAK"
  | "DIBATALKAN";
type Tindakan = Extract<Status, "PERLU_PERBAIKAN" | "DIPROSES" | "DITOLAK">;
type TindakanModal = Tindakan | "DIBATALKAN" | "SELESAI";
type Riwayat = {
  idRiwayat: number;
  aksi: string;
  catatan: string | null;
  pelaku: string | null;
  createdAt: string;
};
type Permohonan = {
  idPermohonan: number;
  namaLengkap: string;
  tujuan: string;
  tanggalDibutuhkan: string | null;
  catatanPemohon: string | null;
  status: Status;
  catatanAdmin: string | null;
  nomorSurat: string | null;
  diarsipkan: boolean;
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
  {
    // Token admin dibaca dari cookie browser. Memuat di browser memastikan
    // Authorization selalu tersedia sesudah halaman di-refresh.
    server: false,
    default: () => [],
  },
);
const diproses = ref<number | null>(null);
const pesan = ref("");
const gagal = ref("");
const filePdf = reactive<Record<number, File | null>>({});
const nomorSurat = reactive<Record<number, string>>({});
const nomorSuratSedangDiubah = ref<number | null>(null);
const riwayatTerbuka = ref<number | null>(null);
const permohonanDikelola = ref<Permohonan | null>(null);
const permohonanDetail = ref<Permohonan | null>(null);
const tindakanModal = ref<TindakanModal>("DIPROSES");
const ringkasanErrorModal = ref<HTMLElement | null>(null);
const kataKunci = ref("");
const statusDipilih = ref<Status | "">("");
const tampilanArsip = ref<"AKTIF" | "ARSIP">("AKTIF");
watch(gagal, async (pesanError) => {
  if (!pesanError || !permohonanDikelola.value) return;
  await nextTick();
  ringkasanErrorModal.value?.focus();
});
const daftarTersaring = computed(() => {
  const pencarian = kataKunci.value.trim().toLocaleLowerCase("id-ID");
  return (permohonan.value ?? []).filter((item) => {
    const cocokArsip =
      tampilanArsip.value === "ARSIP" ? item.diarsipkan : !item.diarsipkan;
    const cocokStatus =
      !statusDipilih.value || item.status === statusDipilih.value;
    const teks = `${item.namaLengkap} ${item.tujuan}`.toLocaleLowerCase(
      "id-ID",
    );
    return (
      cocokArsip && cocokStatus && (!pencarian || teks.includes(pencarian))
    );
  });
});
function labelStatus(status: Status) {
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
      DIARSIPKAN: "Permohonan diarsipkan",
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
function tanggalSelesai(item: Permohonan) {
  return item.riwayat.find((entry) => entry.aksi === "SELESAI")?.createdAt ?? null;
}
function bukaDetail(item: Permohonan) {
  permohonanDetail.value = item;
}
function tutupDetail() {
  permohonanDetail.value = null;
}
async function unduhDokumenAdmin(item: Permohonan) {
  gagal.value = "";
  try {
    const result = await apiFetch<{ url: string }>(
      `/admin/surat-permohonan/${item.idPermohonan}/dokumen`,
      { headers: authorization.value },
    );
    window.open(result.data.url, "_blank", "noopener");
  } catch (caught: unknown) {
    gagal.value =
      (caught as { data?: { message?: string } }).data?.message ??
      "PDF surat belum dapat diunduh.";
  }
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
async function batalkan(item: Permohonan) {
  if (!item.catatanAdmin?.trim()) {
    gagal.value = "Alasan pembatalan wajib diisi.";
    return;
  }
  if (!window.confirm("Batalkan permohonan ini? Riwayatnya tetap tersimpan."))
    return;
  diproses.value = item.idPermohonan;
  pesan.value = "";
  gagal.value = "";
  try {
    await apiFetch(`/admin/surat-permohonan/${item.idPermohonan}/batalkan`, {
      method: "PUT",
      headers: authorization.value,
      body: { catatanAdmin: item.catatanAdmin },
    });
    pesan.value = "Permohonan dibatalkan dan tetap tersimpan di riwayat.";
    await refresh();
  } catch (caught: unknown) {
    gagal.value =
      (caught as { data?: { message?: string } }).data?.message ??
      "Permohonan belum dapat dibatalkan.";
  } finally {
    diproses.value = null;
  }
}
async function simpanNomorSurat(item: Permohonan) {
  const nomor = nomorSurat[item.idPermohonan]?.trim();
  if (!nomor) {
    gagal.value = "Nomor surat wajib diisi.";
    return;
  }
  diproses.value = item.idPermohonan;
  pesan.value = "";
  gagal.value = "";
  try {
    await apiFetch(`/admin/surat-permohonan/${item.idPermohonan}/nomor-surat`, {
      method: "PUT",
      headers: authorization.value,
      body: { nomorSurat: nomor },
    });
    pesan.value = "Nomor surat berhasil disimpan.";
    nomorSuratSedangDiubah.value = null;
    await refresh();
  } catch (caught: unknown) {
    gagal.value =
      (caught as { data?: { message?: string } }).data?.message ??
      "Nomor surat belum dapat disimpan.";
  } finally {
    diproses.value = null;
  }
}
function mulaiUbahNomorSurat(item: Permohonan) {
  nomorSurat[item.idPermohonan] = item.nomorSurat ?? "";
  nomorSuratSedangDiubah.value = item.idPermohonan;
}
function batalUbahNomorSurat(idPermohonan: number) {
  nomorSurat[idPermohonan] = "";
  nomorSuratSedangDiubah.value = null;
}
function bukaKelola(item: Permohonan) {
  permohonanDikelola.value = item;
  tindakanModal.value = item.status === "DIPROSES" ? "SELESAI" : "DIPROSES";
  nomorSurat[item.idPermohonan] = item.nomorSurat ?? "";
  gagal.value = "";
}
function tutupKelola() {
  if (diproses.value) return;
  permohonanDikelola.value = null;
}
async function simpanTindakanModal() {
  const item = permohonanDikelola.value;
  if (!item) return;
  gagal.value = "";
  if (tindakanModal.value === "SELESAI") {
    await unggahDanSelesaikan(item);
  } else if (tindakanModal.value === "DIBATALKAN") {
    await batalkan(item);
  } else {
    await tindakLanjuti(item, tindakanModal.value);
  }
  if (!gagal.value) permohonanDikelola.value = null;
}
async function arsipkan(item: Permohonan) {
  if (
    !window.confirm(
      "Arsipkan permohonan ini? Data tetap dapat dilihat melalui filter Arsip.",
    )
  )
    return;
  diproses.value = item.idPermohonan;
  pesan.value = "";
  gagal.value = "";
  try {
    await apiFetch(`/admin/surat-permohonan/${item.idPermohonan}/arsipkan`, {
      method: "PUT",
      headers: authorization.value,
    });
    pesan.value = "Permohonan berhasil diarsipkan.";
    await refresh();
  } catch (caught: unknown) {
    gagal.value =
      (caught as { data?: { message?: string } }).data?.message ??
      "Permohonan belum dapat diarsipkan.";
  } finally {
    diproses.value = null;
  }
}
function pilihPdf(idPermohonan: number, event: Event) {
  filePdf[idPermohonan] = (event.target as HTMLInputElement).files?.[0] ?? null;
}
async function unggahDanSelesaikan(item: Permohonan) {
  const file = filePdf[item.idPermohonan];
  const nomor = nomorSurat[item.idPermohonan]?.trim();
  if (!nomor) {
    gagal.value = "Nomor surat wajib diisi sebelum mengunggah PDF final.";
    return;
  }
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
    const upload = await apiFetch<{ path: string; uploadUrl: string }>(
      `/admin/surat-permohonan/${item.idPermohonan}/dokumen/upload-url`,
      {
        method: "POST",
        headers: authorization.value,
      },
    );
    const responseUnggah = await fetch(upload.data.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/pdf" },
      body: file,
    });
    if (!responseUnggah.ok) {
      throw new Error("PDF belum dapat diunggah langsung ke penyimpanan surat.");
    }
    await apiFetch(`/admin/surat-permohonan/${item.idPermohonan}/dokumen`, {
      method: "PUT",
      headers: authorization.value,
      body: { nomorSurat: nomor, dokumenPath: upload.data.path },
    });
    pesan.value = "PDF berhasil diunggah dan permohonan dinyatakan selesai.";
    filePdf[item.idPermohonan] = null;
    nomorSurat[item.idPermohonan] = "";
    await refresh();
  } catch (caught: unknown) {
    gagal.value =
      (caught as { data?: { message?: string } }).data?.message ??
      (caught instanceof Error ? caught.message : undefined) ??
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
    <div v-if="gagal && !permohonanDikelola" class="alert alert-danger" role="alert">{{ gagal }}</div>
    <section class="data-panel">
      <div v-if="pending" class="p-4">Memuat pengajuan…</div>
      <div v-else-if="error" class="p-4 text-danger">
        Data pengajuan belum dapat dimuat.
      </div>
      <div v-else-if="permohonan?.length" class="table-responsive">
        <div class="filter-bar">
          <label class="visually-hidden" for="cari-permohonan"
            >Cari pengajuan</label
          >
          <input
            id="cari-permohonan"
            v-model="kataKunci"
            class="form-control"
            placeholder="Cari nama jemaat atau tujuan surat"
          />
          <label class="visually-hidden" for="filter-status"
            >Filter status</label
          >
          <select
            id="filter-status"
            v-model="statusDipilih"
            class="form-select"
          >
            <option value="">Semua status</option>
            <option value="DIAJUKAN">Diajukan</option>
            <option value="PERLU_PERBAIKAN">Perlu perbaikan</option>
            <option value="DIPROSES">Diproses</option>
            <option value="SELESAI">Selesai</option>
            <option value="DITOLAK">Ditolak</option>
            <option value="DIBATALKAN">Dibatalkan</option>
          </select>
          <select
            v-model="tampilanArsip"
            class="form-select"
            aria-label="Tampilan arsip"
          >
            <option value="AKTIF">Aktif</option>
            <option value="ARSIP">Arsip</option>
          </select>
          <span class="filter-count"
            >{{ daftarTersaring.length }} dari
            {{ permohonan.length }} pengajuan</span
          >
        </div>
        <table class="table align-middle mb-0">
          <thead>
            <tr>
              <th>Jemaat</th>
              <th>Tujuan</th>
              <th>Status</th>
              <th>Catatan pemohon</th>
              <th>Nomor surat</th>
              <th>Tindak lanjut</th>
              <th>Arsip</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!daftarTersaring.length">
              <td colspan="7" class="empty-filter">
                Tidak ada pengajuan yang sesuai filter.
              </td>
            </tr>
            <template v-for="item in daftarTersaring" :key="item.idPermohonan">
              <tr>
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
                  <span class="status-badge">{{
                    labelStatus(item.status)
                  }}</span>
                </td>
                <td>{{ item.catatanPemohon || "—" }}</td>
                <td class="nomor-surat-cell">
                  <template v-if="item.status === 'DIPROSES'">
                    <span class="text-secondary">Diisi saat menyelesaikan</span>
                  </template>
                  <template v-else-if="item.status === 'SELESAI'">
                    <div v-if="nomorSuratSedangDiubah === item.idPermohonan" class="nomor-surat-editor">
                      <label class="visually-hidden" :for="`ubah-nomor-surat-${item.idPermohonan}`">Nomor surat</label>
                      <input :id="`ubah-nomor-surat-${item.idPermohonan}`" v-model="nomorSurat[item.idPermohonan]" class="form-control form-control-sm" maxlength="100" placeholder="Contoh: 012/GKII-JJR/XII/2026" />
                      <div class="d-flex gap-1 mt-1">
                        <button class="btn btn-sm btn-gkii-primary" :disabled="diproses === item.idPermohonan" @click="simpanNomorSurat(item)">Simpan</button>
                        <button class="btn btn-sm btn-secondary" type="button" @click="batalUbahNomorSurat(item.idPermohonan)">Batal</button>
                      </div>
                    </div>
                    <div v-else class="nomor-surat-value">
                      <span>{{ item.nomorSurat || 'Belum diisi' }}</span>
                      <button class="btn btn-sm btn-link nomor-surat-trigger" type="button" @click="mulaiUbahNomorSurat(item)">{{ item.nomorSurat ? 'Ubah' : '+ Tambah nomor' }}</button>
                    </div>
                  </template>
                  <span v-else class="text-secondary">—</span>
                </td>
                <td class="action-cell">
                  <template v-if="['DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES'].includes(item.status)">
                    <button class="btn btn-sm btn-gkii-primary kelola-button" :disabled="diproses === item.idPermohonan" @click="bukaKelola(item)">Kelola <span aria-hidden="true">▾</span></button>
                  </template>
                  <template v-else-if="item.status === 'SELESAI'">
                    <div class="document-action">
                      <span class="text-success fw-semibold">PDF siap diunduh jemaat</span>
                      <button class="btn btn-sm btn-success" type="button" @click="unduhDokumenAdmin(item)">Unduh PDF</button>
                      <button class="btn btn-sm btn-outline-gkii" type="button" @click="bukaDetail(item)">Detail</button>
                    </div>
                  </template><template v-else>
                    <button class="btn btn-sm btn-outline-gkii" type="button" @click="bukaDetail(item)">Detail</button>
                  </template>
                  <button
                    v-if="['DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES'].includes(item.status)"
                    class="btn btn-sm btn-outline-gkii ms-1"
                    type="button"
                    @click="bukaDetail(item)"
                  >
                    Detail
                  </button>
                </td>
                <td class="archive-cell">
                  <span v-if="item.diarsipkan" class="text-secondary">Diarsipkan</span>
                  <button v-else-if="['SELESAI', 'DITOLAK', 'DIBATALKAN'].includes(item.status)" class="btn btn-sm btn-secondary" :disabled="diproses === item.idPermohonan" @click="arsipkan(item)">Arsipkan</button>
                  <span v-else class="text-secondary">—</span>
                </td>
              </tr>
              <tr
                v-if="false"
              >
                <td colspan="7" class="p-0 border-0">
                  <section
                    class="riwayat-overlay"
                    aria-label="Riwayat pengajuan surat"
                    @click.self="riwayatTerbuka = null"
                  >
                    <div class="riwayat-dialog" aria-modal="true" role="dialog">
                    <div class="riwayat-heading">
                      <div>
                        <p class="riwayat-label">RIWAYAT PENGAJUAN</p>
                        <h2>Perjalanan permohonan</h2>
                      </div>
                      <button
                        class="btn btn-sm btn-secondary"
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
                    </div>
                  </section>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
      <div v-else class="p-5 text-center text-secondary">
        Belum ada permohonan surat.
      </div>
    </section>
    <div v-if="permohonanDikelola" class="kelola-overlay" @click.self="tutupKelola">
      <section class="kelola-dialog" aria-modal="true" role="dialog" aria-labelledby="judul-kelola-surat">
        <div class="kelola-heading">
          <div>
            <p class="riwayat-label">TINDAK LANJUT ADMIN</p>
            <h2 id="judul-kelola-surat">Kelola permohonan surat</h2>
            <p class="text-secondary mb-0">{{ permohonanDikelola.namaLengkap }} · {{ permohonanDikelola.tujuan }}</p>
          </div>
          <button class="btn btn-sm btn-secondary" type="button" :disabled="Boolean(diproses)" @click="tutupKelola">Tutup</button>
        </div>
        <form novalidate @submit.prevent="simpanTindakanModal">
          <div v-if="gagal" ref="ringkasanErrorModal" class="alert alert-danger" role="alert" tabindex="-1">
            {{ gagal }}
          </div>
          <label class="form-label" for="tindakan-surat">Tindakan</label>
          <select id="tindakan-surat" v-model="tindakanModal" class="form-select mb-3" :disabled="Boolean(diproses)">
            <option v-if="permohonanDikelola.status !== 'DIPROSES'" value="DIPROSES">Proses permohonan</option>
            <option v-if="permohonanDikelola.status === 'DIPROSES'" value="SELESAI">Unggah PDF dan selesaikan</option>
            <option value="PERLU_PERBAIKAN">Minta perbaikan</option>
            <option value="DITOLAK">Tolak permohonan</option>
            <option value="DIBATALKAN">Batalkan permohonan</option>
          </select>
          <template v-if="tindakanModal === 'SELESAI'">
            <label class="form-label" :for="`nomor-modal-${permohonanDikelola.idPermohonan}`">Nomor surat <span class="text-danger">(wajib diisi)</span></label>
            <input :id="`nomor-modal-${permohonanDikelola.idPermohonan}`" v-model="nomorSurat[permohonanDikelola.idPermohonan]" class="form-control mb-3" maxlength="100" placeholder="Contoh: 012/GKII-JJR/XII/2026" required :disabled="Boolean(diproses)" />
            <label class="form-label" :for="`pdf-modal-${permohonanDikelola.idPermohonan}`">PDF surat final <span class="text-danger">(wajib diisi)</span> <span class="text-secondary">(maks. 10 MB)</span></label>
            <input :id="`pdf-modal-${permohonanDikelola.idPermohonan}`" class="form-control" type="file" accept="application/pdf" required :disabled="Boolean(diproses)" @change="pilihPdf(permohonanDikelola.idPermohonan, $event)" />
          </template>
          <template v-else>
            <label class="form-label" :for="`catatan-modal-${permohonanDikelola.idPermohonan}`">Catatan untuk jemaat <span v-if="['PERLU_PERBAIKAN', 'DITOLAK', 'DIBATALKAN'].includes(tindakanModal)" class="text-danger">(wajib)</span></label>
            <textarea :id="`catatan-modal-${permohonanDikelola.idPermohonan}`" v-model="permohonanDikelola.catatanAdmin" class="form-control" rows="4" placeholder="Tulis catatan atau alasan untuk jemaat" :required="['PERLU_PERBAIKAN', 'DITOLAK', 'DIBATALKAN'].includes(tindakanModal)" :disabled="Boolean(diproses)"></textarea>
          </template>
          <div class="d-flex justify-content-end gap-2 mt-4">
            <button class="btn btn-secondary" type="button" :disabled="Boolean(diproses)" @click="tutupKelola">Batal</button>
            <button class="btn" :class="tindakanModal === 'PERLU_PERBAIKAN' ? 'btn-warning' : tindakanModal === 'DITOLAK' ? 'btn-danger' : tindakanModal === 'DIBATALKAN' ? 'btn-batalkan' : 'btn-gkii-primary'" type="submit" :disabled="Boolean(diproses)">
              {{ diproses ? 'Menyimpan…' : tindakanModal === 'SELESAI' ? 'Unggah PDF & selesaikan' : tindakanModal === 'PERLU_PERBAIKAN' ? 'Kirim permintaan perbaikan' : tindakanModal === 'DITOLAK' ? 'Tolak permohonan' : tindakanModal === 'DIBATALKAN' ? 'Batalkan permohonan' : 'Proses permohonan' }}
            </button>
          </div>
        </form>
      </section>
    </div>
    <div v-if="permohonanDetail" class="detail-overlay" @click.self="tutupDetail">
      <section class="detail-dialog" aria-modal="true" role="dialog" aria-labelledby="judul-detail-surat">
        <div class="detail-heading">
          <div>
            <p class="riwayat-label">RINGKASAN PERMOHONAN</p>
            <h2 id="judul-detail-surat">Detail surat</h2>
            <p class="text-secondary mb-0">{{ permohonanDetail.namaLengkap }}</p>
          </div>
          <button class="btn btn-sm btn-secondary" type="button" @click="tutupDetail">Tutup</button>
        </div>
        <div v-if="gagal" class="alert alert-danger" role="alert">{{ gagal }}</div>
        <dl class="detail-grid">
          <div><dt>Tujuan surat</dt><dd>{{ permohonanDetail.tujuan }}</dd></div>
          <div><dt>Status</dt><dd><span class="status-badge">{{ labelStatus(permohonanDetail.status) }}</span></dd></div>
          <div><dt>Diajukan</dt><dd>{{ formatWaktu(permohonanDetail.createdAt) }}</dd></div>
          <div><dt>Dibutuhkan</dt><dd>{{ permohonanDetail.tanggalDibutuhkan || 'Tidak ditentukan' }}</dd></div>
          <div><dt>Nomor surat</dt><dd>{{ permohonanDetail.nomorSurat || 'Belum diterbitkan' }}</dd></div>
          <div v-if="tanggalSelesai(permohonanDetail)"><dt>Diselesaikan</dt><dd>{{ formatWaktu(tanggalSelesai(permohonanDetail)!) }}</dd></div>
        </dl>
        <div class="detail-notes">
          <div><p class="detail-label">CATATAN PEMOHON</p><p>{{ permohonanDetail.catatanPemohon || 'Tidak ada catatan.' }}</p></div>
          <div><p class="detail-label">CATATAN ADMIN</p><p>{{ permohonanDetail.catatanAdmin || 'Belum ada catatan admin.' }}</p></div>
        </div>
        <button
          v-if="permohonanDetail.status === 'SELESAI' && permohonanDetail.dokumenTersedia"
          class="btn btn-success mb-4"
          type="button"
          @click="unduhDokumenAdmin(permohonanDetail)"
        >
          Unduh PDF surat
        </button>
        <section class="detail-riwayat" aria-label="Riwayat pengajuan surat">
          <p class="riwayat-label">RIWAYAT PENGAJUAN</p>
          <ol class="timeline">
            <li v-for="entry in permohonanDetail.riwayat" :key="entry.idRiwayat" class="timeline-item">
              <span class="timeline-dot"></span>
              <div>
                <p class="timeline-title">{{ labelAksi(entry.aksi) }}</p>
                <p v-if="entry.catatan" class="timeline-note">{{ entry.catatan }}</p>
                <p class="timeline-meta">{{ formatWaktu(entry.createdAt) }}<template v-if="entry.pelaku"> · oleh {{ entry.pelaku }}</template></p>
              </div>
            </li>
          </ol>
        </section>
      </section>
    </div>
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
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.filter-bar {
  align-items: center;
  display: grid;
  gap: 0.75rem;
  grid-template-columns: minmax(15rem, 1fr) minmax(11rem, 13rem) minmax(7rem, 9rem) auto;
  padding: 1rem;
}
.filter-count {
  color: var(--bs-secondary-color);
  font-size: 0.85rem;
  white-space: nowrap;
}
.empty-filter {
  color: var(--bs-secondary-color);
  padding: 2rem !important;
  text-align: center;
}
.table-responsive {
  overflow-x: auto;
}

th {
  background: var(--gkii-canvas);
  color: var(--gkii-green-900);
  font-size: 0.75rem;
  text-transform: uppercase;
}
.table {
  min-width: 74rem;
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
  min-width: 12rem;
}
.kelola-button {
  min-width: 6.8rem;
}
.nomor-surat-cell {
  min-width: 13rem;
}
.nomor-surat-value {
  display: grid;
  gap: 0.2rem;
}
.nomor-surat-trigger,
.detail-link {
  justify-self: start;
  padding: 0;
  text-decoration: underline;
  text-underline-offset: 0.2rem;
}
.document-action {
  align-items: center;
  display: flex;
  gap: 0.25rem;
}
.btn-detail {
  color: var(--gkii-green-900);
  font-size: 1rem;
  line-height: 1;
  padding: 0 0.15rem;
}
.archive-cell {
  min-width: 7rem;
}
.btn-batalkan {
  --bs-btn-bg: #9a3440;
  --bs-btn-border-color: #9a3440;
  --bs-btn-color: #ffffff;
  --bs-btn-hover-bg: #7e2933;
  --bs-btn-hover-border-color: #7e2933;
  --bs-btn-active-bg: #69212a;
  --bs-btn-active-border-color: #69212a;
}
.kelola-overlay {
  align-items: center;
  background: rgb(8 31 24 / 45%);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 1rem;
  position: fixed;
  z-index: 1110;
}
.kelola-dialog {
  background: var(--gkii-surface);
  box-shadow: 0 1rem 3rem rgb(0 0 0 / 22%);
  max-width: 38rem;
  padding: 1.5rem;
  width: 100%;
}
.detail-overlay {
  align-items: center;
  background: rgb(8 31 24 / 45%);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 1rem;
  position: fixed;
  z-index: 1120;
}
.detail-dialog {
  background: var(--gkii-surface);
  box-shadow: 0 1rem 3rem rgb(0 0 0 / 22%);
  max-height: min(44rem, calc(100vh - 2rem));
  max-width: 48rem;
  overflow: auto;
  padding: 1.5rem;
  width: 100%;
}
.detail-heading {
  align-items: flex-start;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}
.detail-heading h2 {
  color: var(--gkii-green-900);
  font-size: 1.3rem;
  margin: 0 0 0.25rem;
}
.detail-grid {
  display: grid;
  gap: 1rem 1.5rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0 0 1.25rem;
}
.detail-grid dt,
.detail-label {
  color: var(--bs-secondary-color);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  margin: 0 0 0.2rem;
  text-transform: uppercase;
}
.detail-grid dd {
  margin: 0;
}
.detail-notes {
  border-top: 1px solid var(--gkii-border);
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0 0 1.25rem;
  padding-top: 1rem;
}
.detail-notes p:last-child {
  margin: 0;
}
.detail-riwayat {
  border-top: 1px solid var(--gkii-border);
  padding-top: 1rem;
}
.kelola-heading {
  align-items: flex-start;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}
.kelola-heading h2 {
  color: var(--gkii-green-900);
  font-size: 1.2rem;
  margin: 0 0 0.35rem;
}
.riwayat-overlay {
  align-items: center;
  background: rgb(8 31 24 / 45%);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 1rem;
  position: fixed;
  z-index: 1100;
}
.riwayat-dialog {
  background: var(--gkii-surface);
  border: 1px solid var(--gkii-border);
  border-left: 4px solid var(--gkii-gold-500);
  box-shadow: 0 1rem 3rem rgb(0 0 0 / 22%);
  max-height: min(38rem, calc(100vh - 2rem));
  max-width: 42rem;
  overflow: auto;
  padding: 1.25rem;
  width: 100%;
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
@media (max-width: 575.98px) {
  .page-heading {
    align-items: stretch;
    flex-direction: column;
  }
  .filter-bar {
    grid-template-columns: 1fr;
  }
  .filter-count {
    white-space: normal;
  }
  .detail-grid,
  .detail-notes {
    grid-template-columns: 1fr;
  }
}
</style>
