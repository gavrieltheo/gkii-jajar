# Audit Desain & Arsitektur Frontend — GKII Jajar Solo

> **Status audit:** Selesai (hanya analisis & dokumentasi; **tidak ada** file aplikasi di `frontend/` atau `backend/` yang diubah).
> **Tanggal audit:** 30 Desember 2026.
> **Urutan prioritas konflik:** (1) fitur & data existing → (2) route & API existing → (3) [`docs/design.md`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md) → (4) [`docs/design-system.json`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design-system.json) → (5) referensi visual Stitch (`stitch_gkii_jajar_visual_redesign.zip`).

---

## Dokumen Acuan yang Diperiksa

- Dokumen desain: [`docs/design.md`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md), [`docs/design-system.json`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design-system.json), [`docs/pages.json`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/pages.json), [`docs/audit-testing-2026-12-29.md`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/audit-testing-2026-12-29.md), [`docs/portal-jemaat-mvp.md`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/portal-jemaat-mvp.md).
- Referensi Stitch: `C:\Users\ASUS\Downloads\stitch_gkii_jajar_visual_redesign.zip` (6 screen diidentifikasi dari `screen.png` dan `code.html`):
  1. **Homepage publik**: `beranda_gkii_jajar_solo`
  2. **Login portal jemaat**: `login_portal_jemaat_gkii_jajar_solo`
  3. **Dashboard admin desktop expanded**: `dashboard_admin_gkii_jajar_solo`
  4. **Dashboard admin desktop collapsed**: `dashboard_admin_collapsed_sidebar_gkii_jajar_solo`
  5. **Dashboard admin mobile drawer**: `dashboard_admin_mobile_drawer_gkii_jajar_solo`
  6. **Halaman keuangan**: `keuangan_gkii_jajar_solo`
- Kode aplikasi: seluruh `frontend/app/`, `frontend/server/`, `frontend/nuxt.config.ts`, `frontend/package.json`, `frontend/tests/`, `backend/src/`, `backend/package.json`, dan migrasi database di `backend/src/database/migrations/`.

---

# 1. Ringkasan Arsitektur Existing

## 1.1 Framework & Struktur Folder

| Layer | Teknologi | Versi Utama (`package.json`) | Struktur Inti |
| --- | --- | --- | --- |
| Frontend | Nuxt + Vue + Vue Router | `nuxt ^4.6.4`, `vue ^3.5.44`, `vue-router ^5.4.0` | `frontend/app/` (Nuxt 4 app dir), `frontend/server/api/[...path].ts`, `frontend/public/images/` |
| UI Library | Bootstrap + BootstrapVueNext | `bootstrap ^5.3.8`, `@bootstrap-vue-next/nuxt ^1.0.0`, `bootstrap-vue-next ^1.2.3` | Hanya `<BApp>` di [`app.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/app.vue#L1-L7) yang memakai komponen `bootstrap-vue-next`; selebihnya HTML + kelas Bootstrap + scoped CSS |
| Backend | Express + TypeScript (ESM `NodeNext`) | `express ^5.3.0`, `typescript ^7.0.2`, `pg ^8.23.1`, `jsonwebtoken ^9.0.3`, `bcryptjs ^3.0.3`, `cors ^2.8.6`, `dotenv ^18.0.9` | `backend/src/app.ts`, `backend/src/server.ts`, `backend/src/config/env.ts`, `backend/src/database/`, `backend/src/middleware/`, `backend/src/modules/*` |
| Database | PostgreSQL | Migrasi SQL `001` s.d. `010` (terdapat duplikasi prefix `006_`) | `backend/src/database/migrations/*.sql` |
| Pengujian | `node:test` | `npm test` di kedua folder | [`frontend/tests/financial-forms.test.mjs`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/tests/financial-forms.test.mjs), `backend/tests/persembahan-sync.test.mjs`, `backend/tests/surat-status.test.mjs` |

Catatan struktur folder `frontend/app/`:
- Direktori yang ada: `assets/`, `composables/`, `layouts/`, `middleware/`, `pages/`.
- **Belum ada** direktori `frontend/app/components/` untuk komponen visual reusable.
- Di `frontend/package.json` baris 15–23, dependensi backend (`bcryptjs`, `cors`, `dotenv`, `express`, `jsonwebtoken`, `pg`) diduplikasi karena Nuxt memuat API Express secara langsung.

## 1.2 Layout yang Digunakan

| Layout | File | Pemakaian Aktual |
| --- | --- | --- |
| `default` | [`frontend/app/layouts/default.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/default.vue) | Dipakai semua halaman publik (`/`, `/profil-gereja`, `/kegiatan`, `/jadwal-pelayanan`, `/informasi`), **tetapi juga tidak sengaja membungkus** `/portal/login`, `/portal`, dan `/admin/index` karena halaman tersebut tidak menetapkan `definePageMeta({ layout: ... })`. |
| `admin` | [`frontend/app/layouts/admin.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue) | Dipakai seluruh halaman modul admin (`/admin/dashboard`, `keluarga`, `jemaat`, `akun-jemaat`, `kegiatan`, `jadwal-pelayanan`, `riwayat-pelayanan`, `kategori-persembahan`, `persembahan`, `keuangan`, `laporan-keuangan`, `informasi-publik`, `pengajuan-surat`, `[modul]`). |
| `auth` | [`frontend/app/layouts/auth.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/auth.vue) | Hanya berisi `<main><slot /></main>` (6 baris). Hanya dipakai [`admin/login.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/login.vue#L63-L65). |

## 1.3 Routing

- Alias kompatibilitas pada [`nuxt.config.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/nuxt.config.ts#L8-L11):
  - `/dashboard` → redirect ke `/admin/dashboard`
  - `/login` → redirect ke `/portal/login`
- **Publik**: `/`, `/profil-gereja`, `/kegiatan`, `/jadwal-pelayanan`, `/informasi`. (Belum ada rute detail `/kegiatan/[id]` atau `/informasi/[id]`.)
- **Portal Jemaat**: `/portal/login`, `/portal`.
- **Admin**: `/admin` (redirect ke `/admin/dashboard`), `/admin/login`, `/admin/dashboard`, `/admin/keluarga`, `/admin/jemaat`, `/admin/akun-jemaat`, `/admin/kegiatan`, `/admin/jadwal-pelayanan`, `/admin/riwayat-pelayanan`, `/admin/kategori-persembahan`, `/admin/persembahan`, `/admin/keuangan`, `/admin/laporan-keuangan`, `/admin/informasi-publik`, `/admin/pengajuan-surat`, serta fallback dinamis [`admin/[modul].vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/%5Bmodul%5D.vue). (Di Nuxt, route statis mengalahkan `[modul]`, sehingga file fallback ini menjadi redundant/legacy untuk 9 slug yang sudah punya halaman khusus.)

## 1.4 Hubungan Frontend dengan Backend

- [`frontend/nuxt.config.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/nuxt.config.ts#L20-L26) menetapkan `runtimeConfig.public.apiBase` dari `NUXT_PUBLIC_API_BASE` dengan default `'/api'`.
- [`frontend/server/api/[...path].ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/server/api/%5B...path%5D.ts#L1-L7) menjalankan Express `app` langsung di dalam server Nitro Nuxt menggunakan `fromNodeMiddleware(app)` dengan import: `import { app } from '../../../backend/src/app.js'`. Ini menggantikan deploy terpisah (komentar baris 4–5 menyebut Vercel tanpa Railway).
- [`frontend/app/composables/useApi.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/composables/useApi.ts#L1-L32) menyediakan dua helper tipis di atas `$fetch`: `apiFetch<T>` (ber-envelope `{ data: T }`) dan `apiFetchRaw<T>` (dipakai untuk `POST /auth/login` yang mengembalikan `{ token, admin }` tanpa wrapper `data`).
- Daftar mount endpoint Express di [`backend/src/app.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/app.ts#L51-L99):
  - Publik: `/api/health`, `/api/public/informasi`, `/api/public/kegiatan`, `/api/public/jadwal-pelayanan`, `/api/auth/login`, `/api/auth/google`, `/api/auth/google/callback`.
  - Admin (`requireAdmin`): `/api/auth/me`, `/api/keluarga`, `/api/jemaat` (+ `POST /:id/akun`), `/api/kegiatan`, `/api/jadwal-pelayanan`, `/api/riwayat-pelayanan`, `/api/kategori-persembahan`, `/api/persembahan`, `/api/keuangan`, `/api/informasi-publik`, `/api/laporan/keuangan`, `/api/admin/surat-permohonan`.
  - Jemaat (`requireJemaat`): `/api/surat-permohonan/saya`, `POST /api/surat-permohonan`, `PUT /api/surat-permohonan/:id`, `GET /api/surat-permohonan/:id/dokumen`.

## 1.5 Cara Autentikasi Bekerja

- **Admin (`ADMIN`)**:
  - [`admin/login.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/login.vue#L27-L57) mengirim `POST /api/auth/login` (email + password) melalui `apiFetchRaw`.
  - Backend [`auth.service.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/auth/auth.service.ts#L26-L77) memverifikasi bcrypt, memastikan `role = 'ADMIN'` dan `status = 'ACTIVE'`, lalu menerbitkan JWT HS256 berdurasi `8h`.
  - Token & objek `admin` disimpan di cookie JS biasa (`sameSite: 'lax'`, **tanpa** `httpOnly` / `secure` eksplisit): `gkii_admin_token` dan `gkii_admin_data`.
  - Guard route [`middleware/admin.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/middleware/admin.ts#L1-L12) hanya memeriksa apakah cookie `gkii_admin_token` truthy; **tidak** memvalidasi token ke `/api/auth/me`. Validasi JWT penuh terjadi di middleware backend [`requireAdmin`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/middleware/auth.middleware.ts#L33-L44).
  - Logout di [`layouts/admin.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue#L85-L90) hanya mengosongkan dua cookie di sisi klien lalu `navigateTo('/admin/login')`.
- **Jemaat (`JEMAAT`)**:
  - **Hanya memakai Google OpenID Connect (OAuth 2.0)** — tidak ada login password atau pendaftaran mandiri.
  - Admin mengaktifkan email Google terlebih dahulu melalui [`admin/akun-jemaat.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/akun-jemaat.vue) (`POST /api/jemaat/:id/akun`).
  - [`portal/login.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/portal/login.vue#L34) mengarahkan pengguna ke `${apiBase}/auth/google`.
  - [`auth.routes.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/auth/auth.routes.ts#L84-L180) mengelola cookie `state` bertanda tangan (`gkii_google_oauth_state`, `httpOnly`, `maxAge: 10m`), menukar `code`, memvalidasi `email_verified === true`, mengaitkan `google_sub` saat login pertama, lalu redirect balik ke `/portal/login#token=...&nama=...` (hash fragment).
  - `portal/login.vue` baris 14–32 membaca hash fragment, menyimpan ke cookie `gkii_jemaat_token` dan `gkii_jemaat_data`, membersihkan hash dengan `history.replaceState`, lalu redirect ke `/portal`.

## 1.6 Cara Data Dashboard Diambil

- [`admin/dashboard.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/dashboard.vue#L48-L88) menjalankan satu `useAsyncData('dashboard-admin', ..., { server: false })` yang memanggil **5 endpoint secara paralel** via `Promise.all`:
  1. `GET /keluarga` → diambil `.length`
  2. `GET /jemaat` → diambil `.length`
  3. `GET /kegiatan` → diambil `.length` dan `.slice(0, 5)` (backend `ORDER BY tanggal DESC, waktu DESC`)
  4. `GET /jadwal-pelayanan` → diambil `.length` dan `.slice(0, 5)` (backend `ORDER BY tanggal DESC, waktu DESC`)
  5. `GET /laporan/keuangan` → diambil `data.ringkasan` (`totalPemasukan`, `totalPengeluaran`, `saldo`)
- Tidak ada endpoint agregat khusus `/dashboard`. Seluruh array data mentah ditarik ke browser hanya untuk menghitung jumlah baris.

## 1.7 Cara Data Keuangan dan Persembahan Disinkronkan

- **Tulis (transaksional)**: di [`persembahan.service.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/persembahan/persembahan.service.ts#L36-L181), setiap `createPersembahan`, `updatePersembahan`, dan `deletePersembahan` dibungkus `dalamTransaksi` (`BEGIN`/`COMMIT`/`ROLLBACK`) untuk menyinkronkan tepat satu baris `PEMASUKAN` di tabel `keuangan` dengan `id_persembahan` unik (`ON CONFLICT (id_persembahan) DO UPDATE`, sumber = `'Persembahan - ' + nama_kategori`).
- **Backfill / migrasi**: [`010_sinkronkan_pemasukan_persembahan.sql`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/database/migrations/010_sinkronkan_pemasukan_persembahan.sql) menyisipkan baris `keuangan` yang belum ada untuk data persembahan lama.
- **Sinkronisasi saat baca**: `sinkronkanPemasukanPersembahan()` juga dipanggil di awal `getAllKeuangan()` ([`keuangan.service.ts:30`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/keuangan/keuangan.service.ts#L30)) dan `getLaporanKeuangan()` ([`laporan.service.ts:28`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/laporan/laporan.service.ts#L28)).
- **Proteksi transaksi otomatis**:
  - Database: `CHECK (id_persembahan IS NULL OR jenis = 'PEMASUKAN')`, `UNIQUE (id_persembahan)`, `ON DELETE RESTRICT`.
  - Backend: [`keuangan.routes.ts:92-94`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/keuangan/keuangan.routes.ts#L92-L94) menolak `idPersembahan !== null`, dan [`keuangan.service.ts:130,160`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/keuangan/keuangan.service.ts#L130) menambahkan `AND id_persembahan IS NULL` pada `UPDATE` dan `DELETE`.
  - Frontend: [`keuangan.vue:46,84`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/keuangan.vue#L46) menyembunyikan tombol Edit/Hapus jika `idPersembahan !== null` dan menampilkan label `Dikelola dari Persembahan`.

## 1.8 Komponen Visual yang Sudah Reusable

- **Belum ada komponen Vue reusable** (`frontend/app/components/` tidak ada).
- Yang dibagi lintas halaman hanyalah utility CSS global di [`main.css`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css): `.btn-gkii-primary`, `.text-gkii-green`, `.bg-gkii-green`, `.bg-gkii-cream`, `.public-eyebrow`, `.public-page-hero`.
- Pola yang sama (`.page-heading`, `.data-panel`, `.modal-backdrop`, `.form-modal`, `.close-button`, `.status-badge`, `.empty-state`) **disalin ulang** di `<style scoped>` pada hampir setiap halaman admin.
- **Temuan kritis:** `.btn-outline-gkii` dipakai di **12 halaman** (`informasi-publik`, `jadwal-pelayanan`, `jemaat`, `kategori-persembahan`, `kegiatan`, `keluarga`, `keuangan`, `pengajuan-surat`, `persembahan`, `riwayat-pelayanan`, `[modul]`, `portal/index`), namun **hanya didefinisikan** di `<style scoped>` [`admin/kegiatan.vue:697`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/kegiatan.vue#L697-L705) dan [`admin/[modul].vue:270`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/%5Bmodul%5D.vue#L270-L279). Di **10 halaman lainnya**, tombol `Muat Ulang`, `Edit`, `Batal`, `Detail`, `Keluar`, dan `Perbaiki data` tampil tanpa gaya tombol.

---

# 2. Pemetaan Referensi ke Repository

> Status hanya menggunakan: `Sesuai` · `Sebagian sesuai` · `Belum sesuai` · `Tidak ada` · `Berisiko`.

| Area | Referensi Stitch | File existing | Status | Catatan |
| --- | --- | --- | --- | --- |
| Public header | `beranda_gkii_jajar_solo` (light `#F4F4EE`, sticky, 5 link tengah, CTA pill kanan `Portal Jemaat`, mobile drawer kanan) | [`layouts/default.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/default.vue#L15-L166) | Sebagian sesuai | Struktur ringkas sudah ada, tetapi belum sticky, `Portal Jemaat` masih di daftar tengah sementara CTA kanan `Lokasi & Kontak`, dan mobile menu berupa dropdown vertikal (bukan drawer dengan backdrop & focus trap). Juga membungkus `/portal` & `/portal/login`. |
| Public footer | `beranda_gkii_jajar_solo` (3 kolom dark olive `#263A2B`: identitas+kontak, `JELAJAHI` 2 kolom, CTA `Portal Jemaat`, copyright bar) | [`layouts/default.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/default.vue#L172-L189) | Belum sesuai | Latar masih `--gkii-navy-900` (`#111111`), hanya 2 blok (tanpa alamat/telepon/email dan tanpa 6 link Jelajahi lengkap), dan `.footer-copy` masih hardcoded `#d9dfef`. Catatan: **jangan salin** alamat/telepon/email dummy Stitch maupun klaim fitur "informasi keluarga & riwayat pelayanan" di portal. |
| Public homepage | `beranda_gkii_jajar_solo` (full-bleed hero overlay ink, section bernomor `01–03`, collage 3 kegiatan, panel info & jadwal 2 kolom) | [`pages/index.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/index.vue) | Belum sesuai | Hero masih gradient hijau tua lama (`rgb(20 48 39)`), seluruh section jadwal mingguan berlatar lime penuh (`--site-paper-deep: #e7f8b8`), `.kicker`/`.update-meta` memakai lime `#b8e968` di latar terang (kontras 1.28–1.41:1). Namun **fitur existing lebih kaya** (carousel jadwal hero, sinode, panduan datang pertama kali, peta embed) dan harus dipertahankan; jangan salin copy/kategori/nama pendeta dummy Stitch. |
| Admin shell | `dashboard_admin_gkii_jajar_solo` (canvas `#F4F4EE`, header putih 88px, eyebrow muted, title sans-serif, avatar soft lime) | [`layouts/admin.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue#L94-L233) | Sebagian sesuai | Struktur 2-kolom dan header sudah ada, tetapi `.admin-shell` hardcoded `#f5f7f6` (bukan `#F4F4EE`), `.header-label` memakai lime `#b8e968` di atas putih (1.41:1), judul header masih mewarisi serif Lora dari `main.css`. |
| Sidebar expanded | `dashboard_admin_gkii_jajar_solo` (4 grup collapsible, ikon outline, chevron, garis indentasi kiri, active soft-lime pill, footer `Situs Publik` + `Keluar`) | [`layouts/admin.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue#L25-L182) | Belum sesuai | Grup selalu terbuka (belum collapsible/accordion), tidak ada chevron atau garis indentasi, ikon hanya 1 huruf (`P`, `K`, `J`), `Dashboard`/`Lihat Situs Publik`/`Logout` tanpa ikon, `min-height: 2.65rem` (~42.4px < 44px), active state belum ber-radius. |
| Sidebar collapsed | `dashboard_admin_collapsed_sidebar_gkii_jajar_solo` (rail `76px`, ikon terpusat, toggle di bawah logo, tooltip & flyout menu saat hover/fokus) | [`layouts/admin.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue#L102-L182) | Berisiko | Saat collapsed (`4.75rem`), teks `Dashboard`, `Lihat Situs Publik`, dan `Logout` **tidak disembunyikan** (tidak dibungkus `.sidebar-link-label`), tombol toggle berdesakan dengan logo di `.sidebar-brand`, dan tidak ada flyout submenu maupun tooltip fokus yang aksesibel. State `sidebarMenciut` juga tidak disimpan selama sesi. |
| Mobile drawer | `dashboard_admin_mobile_drawer_gkii_jajar_solo` (drawer fixed kiri `280px`, tombol tutup `×`, backdrop gelap) | [`layouts/admin.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue#L95-L106) | Berisiko | Tidak ada tombol tutup `×` di dalam drawer, tidak ada handler `Escape`, tidak ada **focus trap**, tidak mengunci scroll `body`, dan `role="dialog" aria-modal="true"` belum diset. (Catatan bug visual pada screenshot Stitch: drawer terpotong di tengah layar — implementasi nyata wajib `height: 100dvh; overflow-y: auto`.) |
| Dashboard | `dashboard_admin_gkii_jajar_solo` (9 kelompok data, 4 kartu gereja + 3 kartu keuangan + 2 panel daftar) | [`pages/admin/dashboard.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/dashboard.vue) | Sebagian sesuai | Sudah memuat tepat 9 kelompok data asli tanpa chart/fitur SaaS, namun `formatRupiah` membulatkan desimal (`maximumFractionDigits: 0`), tidak ada tombol `Muat Ulang`, loading skeleton hanya 4 kartu (tanpa 3 kartu kas & 2 panel), label `jadwalTerdekat` tidak cocok dengan sort backend (`DESC`), dan tidak ada pengelompokan heading section + link ke modul Keuangan. (Jangan salin badge status fiktif pada `Kegiatan Terbaru` atau nama pendeta fiktif di Stitch.) |
| Keuangan | `keuangan_gkii_jajar_solo` (3 kartu ringkasan, tabel transaksi unified, badge sumber otomatis vs manual, toolbar filter, modal tambah pengeluaran) | [`pages/admin/keuangan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/keuangan.vue) | Sebagian sesuai | Aturan bisnis inti (otomatis vs manual, desimal, saldo) sudah tepat, tetapi `.btn-outline-gkii` **unstyled**, tidak ada toolbar pencarian/filter, nominal belum rata kanan dengan `tabular-nums`, radius panel/kartu campur, dan saldo dihitung dengan floating-point `Number()`. (Jangan ubah API `/keuangan` yang hanya mendukung `?search=`.) |
| Login portal | `login_portal_jemaat_gkii_jajar_solo` (split-screen visual gereja + form fokus kanan, top utility link, footer tipis) | [`pages/portal/login.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/portal/login.vue) | Berisiko | **Konflik arsitektur besar:** Stitch & `design.md` menampilkan form **email/username + kata sandi**, sedangkan aplikasi existing **hanya memakai Google OAuth** (`/api/auth/google`). Secara visual, `portal/login.vue` masih kartu tunggal lama di dalam `default.vue` (memicu nested `<main>`). Wajib adaptasi split-screen dengan tetap mempertahankan tombol Google OAuth. |
| Typography | `Crimson Pro` (display/headline) + `Lato` (title/body/label) + `Material Symbols Outlined` | [`assets/css/main.css`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css#L1-L52) | Belum sesuai | Kode memuat `Lora` + `DM Sans` (bukan `Crimson Pro` + `Lato`), dan aturan global `h1..h6` menerapkan serif **ke seluruh admin**, bertentangan dengan `design-system.json` ("Do not use the display font for tables, forms, or dense admin controls"). Skala tipografi `design-system.json` belum dijadikan token CSS. |
| Color tokens | Ink `#111111`, dark olive `#263A2B`, soft lime `#E7F8B8`, accent `#B8E968`, paper `#F4F4EE`, border `#D9DED3`, muted `#68705F`, danger `#B94A48`, dangerSoft `#FBE9E8`, plus `on-danger-soft #7F2322`, `info #4E633C`, `warm-gold #9E7816` | [`assets/css/main.css`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css#L3-L30) | Belum sesuai | Nilai hex sebagian besar sudah berubah ke palette baru, tetapi **penamaan token lama masih menyesatkan** (`--gkii-gold-500: #b8e968`, `--site-rust: #b8e968`, `--gkii-navy-900: #111111`, `--site-paper-deep: #e7f8b8`) sehingga lime dipakai sebagai **warna teks** (kontras 1.28–1.41:1). Token `--gkii-danger-soft`, `--gkii-on-danger-soft`, `--gkii-info`, `--gkii-warm-gold` belum ada. Banyak hex lama tertinggal di scoped CSS. |
| Spacing | Skala `xs: 4px`, `sm: 8px`, `md: 12px`, `lg: 16px`, `xl: 24px`, `2xl: 32px`, `3xl: 48px`, `4xl: 80px` | Scoped CSS & utility Bootstrap | Belum sesuai | Tidak ada CSS custom properties untuk skala spacing GKII; halaman memakai campuran padding Bootstrap (`p-4`, `p-5`, `py-5`) dan nilai acak (`1.15rem`, `1.35rem`, `2.65rem`). |
| Cards | `border-radius: 12px` (`md`), `1px solid border`, flat/subtle shadow, variant saldo `#263A2B` | `dashboard.vue`, `keuangan.vue`, `persembahan.vue`, `laporan-keuangan.vue`, halaman publik | Sebagian sesuai | `dashboard.vue` & `keuangan.vue` sudah memakai `border-radius: 0.75rem` dan kartu saldo `#263a2b`, tetapi `persembahan.vue`, `laporan-keuangan.vue`, dan halaman publik masih sudut tajam `0px` dengan `border-top/left` aksen dan shadow lama `rgb(18 63 50 / 6%)`. |
| Tables | Header `canvas`, scroll horizontal, aksi di kanan, badge status teks+warna, `tabular-nums`, tanpa wrap nominal | Semua halaman tabel admin + `portal/index.vue` | Sebagian sesuai | `.table-responsive`, `th` berlatar `--gkii-cream`, dan aksi di ujung kanan sudah konsisten di mayoritas modul; namun belum ada `tabular-nums`, teks `th` di beberapa halaman memakai lime/hijau lama, dan `.btn-outline-gkii` tidak ter-style di 10 halaman. |
| Forms | Label selalu terlihat, hint, invalid state dekat field, tinggi kontrol ≥44px, focus ring `3px solid accent` | Semua modal CRUD admin, `akun-jemaat.vue`, `laporan-keuangan.vue`, `admin/login.vue`, `portal/index.vue` | Sebagian sesuai | Label nyata dan `min-height: 44px` sudah baik. Namun `pengajuan-surat.vue:362,371,441` menyembunyikan label pakai `visually-hidden`, `pengajuan-surat.vue:387` tidak punya label terlihat untuk arsip, `admin/login.vue:215` masih memakai focus shadow hijau lama, dan focus ring memakai `--gkii-gold-500` yang kini lime (kontras rendah terhadap putih untuk indikator fokus!). |
| Modal | `role="dialog"`, `aria-modal="true"`, Escape, backdrop click, scroll dalam viewport, focus trap | 8 modul CRUD admin + `pengajuan-surat.vue` (2 modal aktif) | Berisiko | **Tidak ada focus trap** dan pengembalian fokus pada satu pun modal. `kegiatan.vue:457` tidak punya `@click.self="tutupForm"`. `pengajuan-surat.vue:541,582` tidak punya handler `Escape`, dan `.kelola-dialog` (`:738-744`) tidak punya `max-height`/`overflow-y: auto`. `window.confirm()` masih dipakai di 11 lokasi. |
| Loading state | Skeleton menyerupai bentuk konten + `aria-busy`/`aria-live` | `dashboard.vue`, `keuangan.vue`, `persembahan.vue`, `jadwal-pelayanan.vue`, `informasi.vue`, `pengajuan-surat.vue`, `portal/index.vue`, `kegiatan.vue` | Sebagian sesuai | Skeleton sudah ada di banyak halaman, tetapi `dashboard.vue:139` hanya menampilkan 4 kartu (tidak menyerupai 3 kartu kas & 2 panel), sedangkan `kegiatan.vue:60`, `pengajuan-surat.vue:356`, `portal/index.vue:243`, dan `index.vue:176` hanya menampilkan teks polos tanpa skeleton. |
| Empty state | Judul + penjelasan + aksi berikutnya | Semua halaman data | Sebagian sesuai | Mayoritas CRUD admin sudah lengkap. Namun `dashboard.vue:258,300` (list kosong) hanya `<p>`, `portal/index.vue:418` hanya teks "Belum ada permohonan.", `akun-jemaat.vue` tidak punya empty state, dan `pengajuan-surat.vue:537` tanpa CTA/bantuan. |
| Error state | Pesan kesalahan + tindakan pemulihan (tombol Muat Ulang) | Semua halaman data | Sebagian sesuai | `index.vue` **mengabaikan error** di ketiga `useAsyncData` (menampilkan empty state palsu). `akun-jemaat.vue:6` mengabaikan error `/jemaat`. `dashboard.vue:308`, `laporan-keuangan.vue:176`, `kegiatan.vue:115`, `jadwal-pelayanan.vue:131`, `informasi.vue:123` menampilkan pesan error tanpa tombol `Muat Ulang`/`Coba lagi`. |
| Responsive behavior | Desktop `>=992px`, tablet `576–991px`, mobile `<576px`, kontrol ≥44px, tabel scroll, kartu stack | Seluruh layout & halaman | Sebagian sesuai | Breakpoint utama sudah selaras (`991.98px`, `767.98px`, `575.98px`), kartu stack & tabel `.table-responsive`. Namun kontrol `.btn-sm`, `.sidebar-collapse-toggle` (`36px`), `.sidebar-link` (`42.4px`), `.btn-riwayat` (`padding: 0`) di bawah 44px; dan collapsed sidebar & mobile drawer masih bermasalah. |
| Komponen reusable | Paket komponen konsisten (`PageHeader`, `SummaryCard`, `DataPanel`, `StatusBadge`, `Modal`, dll.) | Tidak ada `frontend/app/components/` | Tidak ada | Seluruh pola UI diduplikasi di tiap halaman sebagai `<style scoped>` inline, memicu drift visual (seperti hilangnya `.btn-outline-gkii` di 10 halaman). |

---

# 3. Audit Kepatuhan `docs/design.md`

## 3.1 Aturan yang Sudah Diterapkan

- **Batasan produk & arsitektur rute** ([`design.md:44-105`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L44-L105)): seluruh rute publik, portal, dan 13 rute admin tetap utuh dengan prefix `/admin/` dan middleware `admin`. Tidak ada modul baru yang ditambahkan.
- **Dashboard 9 kelompok data** ([`design.md:207-226`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L207-L226)): [`admin/dashboard.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/dashboard.vue#L154-L305) sudah menghapus elemen terlarang (Aktivitas Terbaru, Akses Cepat, Ringkasan Modul, grafik, pengajuan surat, dummy).
- **Sinkronisasi Persembahan → Keuangan** ([`design.md:324-340`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L324-L340)): `persembahan.vue` menampilkan total & ringkasan per kategori serta catatan "Otomatis masuk ke Keuangan"; `keuangan.vue` memisahkan pemasukan otomatis (read-only) dari pengeluaran manual.
- **Laporan Keuangan** ([`design.md:342-349`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L342-L349)): filter tanggal, ringkasan pemasukan/pengeluaran/saldo, tabel persembahan per kategori, dan format desimal 2 digit sudah ada ([`laporan-keuangan.vue:45-51`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/laporan-keuangan.vue#L45-L51)).
- **Status arsip pengajuan surat** ([`design.md:366-371`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L366-L371)): dibedakan melalui filter `AKTIF` / `ARSIP` dan badge teks ([`pengajuan-surat.vue:387-394,430-432,478`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/pengajuan-surat.vue#L387-L394)).
- **Validasi, feedback sukses/error, `prefers-reduced-motion` dasar** ([`design.md:375-406`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L375-L406)): ada di `main.css:111`, `layouts/default.vue:341`, `layouts/admin.vue:525`, `index.vue:120,423`, `informasi.vue:208`, `jadwal-pelayanan.vue:208`.

## 3.2 Aturan yang Belum Diterapkan

- **Header publik bergaya Cellora** ([`design.md:168-170`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L168-L170)): `layouts/default.vue` belum menggunakan mobile drawer (hanya collapse vertikal tanpa backdrop).
- **Hero full-bleed editorial** ([`design.md:171-174`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L171-L174)): `index.vue:392` masih memakai overlay hijau lama (`rgb(20 48 39)`), bukan komposisi editorial ink/dark-olive dari referensi.
- **Footer struktur GKII 3-kolom** ([`design.md:178-181`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L178-L181)): `layouts/default.vue:172-189` belum memuat kontak gereja, daftar `Jelajahi`, dan blok aplikasi/portal.
- **Section bernomor & collage dokumentasi** ([`design.md:175-177`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L175-L177)): `index.vue` hanya memberi nomor pada `quick-links` (`01–03`), belum pada blok pengenalan/pelayanan/dokumentasi.
- **Sidebar Plain (collapsible parent-child, ikon outline, rail tooltip/flyout, simpan state sesi)** ([`design.md:258-273`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L258-L273)): belum ada ikon outline SVG (masih 1 huruf di `layouts/admin.vue:147,159`), belum ada accordion/chevron/indentasi, belum ada flyout/tooltip di mode collapsed, belum ada persistensi state.
- **Minimum touch target 44px** ([`design.md:160`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L160)): `sidebar-collapse-toggle` (`36px` di `admin.vue:367,370`), `sidebar-link` (`42.4px` di `admin.vue:310`), `.btn-sm` Bootstrap (`~31px`) di seluruh tabel admin & portal, `.btn-riwayat` (`portal/index.vue:471-481`), `.nomor-surat-trigger` (`pengajuan-surat.vue:698-704`).
- **Komponen bersama** ([`design.md:300-320`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L300-L320)): belum satu pun dari 13 pola komponen (`BrandHeader`, `AdminHeader`, `Sidebar`, `PageHeader`, `SummaryCard`, `DataPanel`, `FilterPanel`, `Button`, `FormControl`, `Modal`, `StatusBadge`, `EmptyState/LoadingState/ErrorState`, `Footer`) yang diekstrak menjadi komponen Vue.
- **Focus trap & keyboard lengkap pada drawer/modal** ([`design.md:270,384`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L270)): belum diterapkan di `layouts/admin.vue` maupun seluruh modal CRUD.
- **`prefers-reduced-motion` pada `kegiatan.vue`** ([`design.md:405-406`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L405-L406)): `kegiatan.vue:140` memiliki `transition: transform 180ms ease` tanpa media query `prefers-reduced-motion`.
- **Detail kegiatan editorial** ([`design.md:228-242`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L228-L242)): belum ada halaman atau panel detail kegiatan publik (API `GET /api/public/kegiatan` tersedia, namun endpoint detail publik `GET /api/public/kegiatan/:id` belum ada).
- **Optimasi teks panjang / pencarian jemaat & keluarga** ([`design.md:351-357`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L351-L357)): `keluarga.vue` dan `jemaat.vue` belum menampilkan input pencarian meski backend `GET /keluarga?search=` dan `GET /jemaat?search=` sudah mendukungnya.
- **Aset gambar berlisensi & ukuran wajar** ([`design.md:417-418`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L417-L418)): `frontend/public/images/church-hero-placeholder.png` (`2,59 MB`) dan `gkii-logo.png` (`1,61 MB`) terlalu besar; gambar hasil generate Stitch tidak boleh disalin tanpa verifikasi lisensi & kesesuaian foto gereja nyata.

## 3.3 Aturan yang Bertentangan dengan Kode Existing

| No | Aturan di `docs/design.md` | Fakta Kode Existing | Dampak & Resolusi |
| --- | --- | --- | --- |
| 1 | **Login Portal Jemaat** (`design.md:275-286`): menyebut "email/username, password" dan melarang "Google login bila belum tersedia". | [`portal/login.vue:34,46-49`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/portal/login.vue#L34) dan [`auth.routes.ts:84-180`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/auth/auth.routes.ts#L84-L180) **hanya mendukung Google OAuth**. Tidak ada password untuk jemaat. | **Prioritaskan kode existing.** Terapkan layout split-screen Thrum, tetapi **pertahankan tombol Google OAuth**, pesan error callback Google, dan copy aktivasi email Google oleh admin. Perbarui `design.md` di dokumen terpisah nanti bila tim menyetujui. |
| 2 | **Larangan lime memenuhi latar** (`design.md:138`): "Lime tidak boleh memenuhi seluruh latar." | [`pages/index.vue:416`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/index.vue#L416) memberi `background: var(--site-paper-deep)` pada seluruh section `.weekly-schedule`, sementara [`main.css:9`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css#L9) memetakan `--site-paper-deep: #e7f8b8` (soft lime). | Ganti latar section menjadi `#FFFFFF` atau `#F4F4EE` (warm paper), batasi `#E7F8B8` hanya untuk badge/highlight kecil. |
| 3 | **Kontras warna & teks** (`design.md:19-20,383`): "kontras tinggi... aksen yang terukur". | [`main.css:10,19,92`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css#L10), [`admin.vue:442`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue#L442), `pages/*.vue`, `pages/admin/*.vue` memakai `--gkii-gold-500` / `--site-rust` (`#b8e968`) sebagai warna teks di atas putih/kertas (**1.41:1** / **1.28:1**). | Pisahkan token teks eyebrow/label (`--gkii-muted: #68705f`, **5.16:1**) dari token aksen (`--gkii-accent: #b8e968`). |
| 4 | **Tipografi admin vs publik** (`design-system.json:155` vs `design.md:255`). | `main.css:43-52` menerapkan `Lora` (serif) ke **semua** `h1..h6`, termasuk admin (`Dashboard Admin`, judul modal, header panel), sedangkan `design-system.json:155` melarang display font di kontrol admin padat. Stitch `keuangan` malah memakai serif `Crimson Pro` untuk `h2` halaman `Pemasukan & Pengeluaran`. | Standarisasi: display serif **hanya** untuk hero/editorial publik & judul visual login; seluruh UI admin (`header`, `h1–h6`, tabel, modal, angka) memakai **sans-serif**. |
| 5 | **Konsistensi data kontak publik** (`design.md:178-181`). | [`pages/index.vue:31-43`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/index.vue#L31-L43) memuat kontak sementara (`Jl. Fajar Indah I No. 35`, `0812-3456-7890`, `info@gkiijajarsolo.org`), [`profil-gereja.vue:41-43,118-119`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/profil-gereja.vue#L41-L43) mengatakan data kontak belum dikonfirmasi, sementara Stitch menulis data berbeda lagi (`Jl. Prof. Dr. Suharso`, `(0271) 712-345`, `sekretariat@gkiijajar.or.id`). | Konfirmasi satu sumber kontak resmi GKII Jajar Solo; jangan menyalin kontak dummy Stitch. |

## 3.4 Aturan yang Berisiko Mengubah Fitur Existing

1. **Mengadopsi form login Stitch/design.md secara harfiah** akan merusak autentikasi Portal Jemaat Google OAuth.
2. **Menyalin filter `Jenis Transaksi` + `Dari/Sampai Tanggal` di Stitch Keuangan** dapat mendorong perubahan kontrak backend `GET /api/keuangan` (saat ini hanya mendukung `?search=`). Jika hanya visual, filter lokal harus dipastikan tidak mengubah perhitungan saldo buku kas utama maupun kontrak API.
3. **Menambahkan halaman `/kegiatan/[id]` atau `/informasi/[id]`** (`design.md:228-242`, `pages.json:95,136`) berisiko menambah rute dan endpoint publik baru (`GET /api/public/kegiatan/:id`, `/api/public/informasi/:id` belum ada di `backend/src/app.ts`).
4. **Menambahkan `account_table` di `/admin/akun-jemaat`** (`pages.json:265`) tidak mungkin tanpa endpoint baru `GET /api/jemaat/akun` (saat ini hanya ada `POST /api/jemaat/:id/akun`).
5. **Mengganti `window.confirm()` ke modal kustom** aman secara UX, tetapi harus diuji agar tidak memutus alur `DELETE` / pembatalan / pengarsipan dan pesan error-nya.

---

# 4. Audit Design System (`docs/design-system.json`)

## 4.1 Evaluasi Cakupan Token & Komponen

| Aspek `design-system.json` | Nilai Acuan (`v1.1.0`) | Kondisi di Kode | Penilaian |
| --- | --- | --- | --- |
| Warna inti | `primary #111111`, `primaryDark #263A2B`, `primarySoft #E7F8B8`, `accent #B8E968`, `surface #FFFFFF`, `canvas/cream #F4F4EE`, `text #111111`, `muted #68705F`, `border #D9DED3`, `danger #B94A48`, `dangerSoft #FBE9E8`, `info #688052` | [`main.css:5-26`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css#L5-L26) memuat hex inti dalam nama legacy (`--gkii-navy-900`, `--gkii-green-100`, `--gkii-gold-500`, `--site-rust`). Token `dangerSoft`, `info`, dan `warmGold` **belum ada**. | Belum sesuai |
| Kontras WCAG | Cukup (AA ≥ 4.5:1 untuk teks normal) | Lihat tabel kontras di §4.2 di bawah — `#B8E968` di atas putih (`1.41:1`) & kertas (`1.28:1`) gagal total; `#B94A48` di atas `#FBE9E8` (`4.33:1`) gagal tipis untuk teks kecil. | Berisiko |
| Typography | Display serif (Stitch memakai `Crimson Pro`) + body sans (`Lato`); fallback `Georgia, serif` / `system-ui, sans-serif`; skala `display` s.d. `label`; larangan serif di kontrol admin padat | [`main.css:1,27-29,43-52`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css#L1) memuat `Lora` + `DM Sans` dan mengaplikasikan serif pada semua `h1..h6` global. Tidak ada token skala tipografi (`--gkii-text-*`). | Belum sesuai |
| Radius | `sm: 0.25rem`, `md: 0.5rem`, `lg: 0.75rem`, `pill: 999px` (Stitch: card `12px`, button/input `8px`, modal `16px`) | Campur aduk: `.btn-gkii-primary` `0.25rem`, `.btn-site` `0.2rem`, card `dashboard`/`keuangan` `0.75rem`, card `persembahan`/`laporan-keuangan`/publik `0px`, modal `0px`, badge `999px`. | Belum sesuai |
| Border | `1px solid var(--gkii-border)` | Mayoritas panel/kartu sudah memakai `1px solid var(--gkii-border)`, tetapi masih ada `border-top: 3px/4px` warna keras di `profil-gereja`, `jadwal-pelayanan`, `informasi`, `laporan-keuangan`, `admin/login`, `portal/index`. | Sebagian sesuai |
| Shadow | `soft: 0 0.5rem 1.5rem rgb(18 63 50 / 6%)`, `modal: 0 1.5rem 4rem rgb(0 0 0 / 28%)` | Nilainya dipakai secara hardcoded (bukan token CSS), masih bernuansa hijau lama `18 63 50` (dari palette sebelumnya). `admin/login.vue:172` & `portal/login.vue:56` pakai `rgb(24 33 38 / 10%)`; `pengajuan-surat.vue:740,757,835` pakai `rgb(0 0 0 / 22%)`. | Sebagian sesuai |
| Spacing | Unit `0.25rem`, skala `xs..4xl` (`0.25rem` s.d. `5rem`) | Tidak ada token spacing; semua halaman menggunakan angka langsung + utility Bootstrap. | Belum sesuai |
| Breakpoint | Mobile `<576px`, Tablet `576–991px`, Desktop `>=992px` | Cocok dengan media query Bootstrap (`575.98px`, `767.98px`, `991.98px`) di mayoritas file. | Sesuai |
| Button | 4 varian (`primary`, `outline`, `danger`, `ghost`), `minHeight: 44px`, `focusRing: 3px solid accent` | Hanya `.btn-gkii-primary` global (tanpa `min-height: 44px` eksplisit!). `.btn-outline-gkii` **hilang di 10 halaman**. Tidak ada token `ghost` atau `danger` seragam (`.btn-batalkan` khusus di `pengajuan-surat.vue`). | Belum sesuai |
| Input (`FormControl`) | Label visible, hint, invalid dekat field, `minHeight: 44px` | Umumnya sesuai di CRUD admin, kecuali beberapa `visually-hidden` / tanpa label di `pengajuan-surat.vue:362,371,387,441` dan inkonsistensi focus style (`admin/login.vue:215`). | Sebagian sesuai |
| SummaryCard | `label`, `value`, `supportingText`; varian `income`, `expense`, `balance`, `neutral` | Ada secara lokal di `dashboard.vue`, `keuangan.vue`, `persembahan.vue`, `laporan-keuangan.vue` dengan **4 implementasi CSS berbeda**. `dashboard.vue` tanpa `supportingText`. | Belum sesuai |
| DataPanel | `header`, `toolbar`, `content`; 4 state (`loading`, `empty`, `error`, `ready`) | Diulang manual di 12+ file; toolbar filter hanya ada di `pengajuan-surat.vue` & `laporan-keuangan.vue`. | Sebagian sesuai |
| Sidebar | `17rem` expanded, rail ikon + tooltip/flyout collapsed, drawer + backdrop + focus trap mobile | `admin.vue` sudah `17rem`, tetapi ikon masih huruf, mode collapsed bocor teks, belum ada accordion/tooltip/flyout/focus trap. | Belum sesuai |
| Header | Publik ringan; Admin `minHeight: 5.5rem` | `admin.vue:437` sudah `5.5rem`, tetapi eyebrow kontras rendah. Header publik `default.vue` cukup ringan tapi belum sticky/drawer. | Sebagian sesuai |
| Footer | Dark olive/ink, identitas, kontak, `Jelajahi`, aplikasi | `default.vue:172-189` belum memenuhi struktur 3-kolom dan memakai `#111111` alih-alih `#263A2B`. | Belum sesuai |
| StatusBadge | 5 varian (`success`, `warning`, `info`, `danger`, `neutral`), teks + warna | Warna teks sudah disertakan (bagus!), tetapi semua badge status di `portal/index.vue:460`, `jemaat.vue:65`, `pengajuan-surat.vue:677` selalu memakai hijau `var(--gkii-green-100)` meskipun statusnya `DITOLAK`, `DIBATALKAN`, `TIDAK_AKTIF`, atau `PERLU_PERBAIKAN`! | Belum sesuai |
| Empty/Loading/Error | Struktur jelas + aksi pemulihan | Tidak seragam (campuran skeleton & teks polos; error tanpa tombol retry di beberapa halaman). | Sebagian sesuai |

## 4.2 Perhitungan Kontras Warna Aktual (WCAG 2.1)

| Pasangan Warna | Lokasi Penggunaan Utama | Rasio | Status AA (4.5:1 teks normal) |
| --- | --- | --- | --- |
| `#B8E968` di `#FFFFFF` | `.header-label` (`admin.vue`), `.page-label` (8 halaman admin), `.summary-label` (`persembahan`, `laporan-keuangan`), `.label` (`portal/login`, `portal/index`), `.section-label` (`profil-gereja`) | **1.41:1** | GAGAL KRITIS |
| `#B8E968` di `#F4F4EE` | `.kicker` (`index.vue`), `.page-label` (`admin/login.vue`) | **1.28:1** | GAGAL KRITIS |
| `#B8E968` di `#111111` | Eyebrow/tombol CTA di hero gelap | **13.39:1** | LULUS (AAA) |
| `#B8E968` di `#263A2B` | Ikon/eyebrow di kartu Saldo & footer dark olive | **8.65:1** | LULUS (AAA) |
| `#68705F` di `#FFFFFF` | Muted text pada kartu/panel putih | **5.16:1** | LULUS (AA) |
| `#68705F` di `#F4F4EE` | Muted text pada canvas warm paper | **4.67:1** | LULUS (AA) |
| `#111111` di `#E7F8B8` | Active sidebar item & badge pemasukan (rekomendasi) | **16.65:1** | LULUS (AAA) |
| `#526845` di `#E7F8B8` | Badge di `keuangan.vue` / `jemaat.vue` | **5.41:1** | LULUS (AA) |
| `#B94A48` di `#FFFFFF` | Tombol Logout & angka pengeluaran | **5.08:1** | LULUS (AA) |
| `#B94A48` di `#FBE9E8` | Jika `danger` langsung dipakai di atas `dangerSoft` | **4.33:1** | GAGAL TIPIS (<4.5:1) |
| `#9C302A` di `#FBE9E8` | Badge pengeluaran existing (`keuangan.vue`, `jadwal-pelayanan.vue`) | **6.25:1** | LULUS (AA) |
| `#7F2322` di `#FBE9E8` | Token `on-danger-soft` di Stitch | **8.27:1** | LULUS (AAA) |
| `#9E7816` di `#FFFFFF` | Token `warm-gold` di Stitch bila dipakai untuk teks kecil | **4.08:1** | GAGAL teks kecil |
| `#4E633C` di `#FFFFFF` | Token `info` di Stitch | **6.62:1** | LULUS (AA) |
| `#FFFFFF` di `#263A2B` | Kartu Saldo & footer dark olive | **12.19:1** | LULUS (AAA) |
| `#FFFFFF` di `#526845` | Tombol `.btn-site` / placeholder | **6.13:1** | LULUS (AA) |

## 4.3 Daftar Hardcoded Style yang Bertentangan dengan Design System

| File & Baris | Nilai Hardcoded | Masalah |
| --- | --- | --- |
| [`assets/css/main.css:72-73`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css#L72-L73) | `--bs-btn-active-bg/border-color: #0d1946` | Sisa warna **navy biru lama** pada state active tombol primer. |
| [`layouts/admin.vue:237`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue#L237) | `background: #f5f7f6` | Abu kehijauan dingin, bukan `--gkii-canvas` (`#F4F4EE`). |
| [`layouts/default.vue:315`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/default.vue#L315) | `color: #d9dfef` | Sisa warna teks biru keabuan dingin di footer. |
| [`pages/index.vue:392`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/index.vue#L392) | `rgb(20 48 39 / 97%)`, `rgb(28 67 54 / 88%)`, `rgb(28 67 54 / 58%)` | Overlay hero hijau hutan lama. |
| [`pages/index.vue:395,398,401,419`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/index.vue#L395) | `#d5e5d8`, `#e2eee4`, `#b9d4bf`, `#d8e1e4` | Warna teks light-mint & cool-slate hardcoded yang tidak ada di token. |
| [`pages/admin/login.vue:215`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/login.vue#L215) | `rgb(47 93 80 / 20%)` | Focus glow hijau lama (bukan `3px solid accent`). |
| [`pages/portal/login.vue:56`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/portal/login.vue#L56) | `rgb(24 33 38 / 10%)`, `#4285f4` | Shadow lama (note: `#4285f4` wajar khusus logo Google jika memakai mark Google resmi). |
| [`pages/admin/keuangan.vue:93`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/keuangan.vue#L93) | `background:#fbe9e8;color:#9c302a` | Harusnya token `--gkii-danger-soft` & `--gkii-on-danger-soft`. |
| [`pages/admin/laporan-keuangan.vue:223`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/laporan-keuangan.vue#L223) | `border-top: 4px solid #9a6044` | Warna cokelat-terakota lama (bukan `--gkii-danger` `#B94A48`). |
| [`pages/admin/jadwal-pelayanan.vue:493-494`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/jadwal-pelayanan.vue#L493-L494) | `#e9edf1`, `#354250`, `#fbe9e8`, `#9c302a` | Badge status hardcoded di luar token. |
| [`pages/admin/informasi-publik.vue:328`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/informasi-publik.vue#L328) | `color: #76510c` | Warna teks draf amber hardcoded di luar token. |
| [`pages/admin/pengajuan-surat.vue:720-726,730,747,823`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/pengajuan-surat.vue#L720-L726) | `#9a3440`, `#7e2933`, `#69212a`, `rgb(8 31 24 / 45%)` | Varian merah & overlay hijau gelap lama hardcoded. |
| Semua halaman CRUD + `[modul]` | `box-shadow: 0 0.5rem 1.5rem rgb(18 63 50 / 6%)`, `rgb(0 0 0 / 55%)`, `rgb(0 0 0 / 28%)` | Shadow & backdrop berulang di ~11 file tanpa token CSS. |

---

# 5. Audit Dashboard Admin

## 5.1 Verifikasi 9 Kelompok Data Wajib

File: [`frontend/app/pages/admin/dashboard.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/dashboard.vue)

| No | Kelompok Data Wajib | Ada di `dashboard.vue`? | Sumber API | Catatan Kesesuaian |
| --- | --- | --- | --- | --- |
| 1 | Total Keluarga | Ya (`:157-160`) | `GET /keluarga` (`.length`) | Sesuai. (Jangan salin sublabel Stitch `"Kepala keluarga terdaftar"` jika tidak terverifikasi — data DB adalah baris tabel `keluarga`.) |
| 2 | Total Jemaat | Ya (`:166-169`) | `GET /jemaat` (`.length`) | Sesuai. **Waspada:** API tidak memfilter `statusJemaat = 'AKTIF'`, sehingga sublabel Stitch `"Anggota jemaat aktif"` menyesatkan — gunakan `"Jemaat tercatat"`. |
| 3 | Jumlah Kegiatan | Ya (`:175-178`) | `GET /kegiatan` (`.length`) | Sesuai. |
| 4 | Jumlah Jadwal Pelayanan | Ya (`:184-187`) | `GET /jadwal-pelayanan` (`.length`) | Sesuai. **Waspada:** API mencakup `TERJADWAL`, `SELESAI`, `DIBATALKAN` — jangan tulis `"Jadwal pelayanan aktif"`. |
| 5 | Total Pemasukan | Ya (`:195-198`) | `GET /laporan/keuangan` (`ringkasan.totalPemasukan`) | **Bug kecil:** `formatRupiah` (`:94`) memakai `maximumFractionDigits: 0` sehingga nominal desimal terbulatkan secara visual. |
| 6 | Total Pengeluaran | Ya (`:204-207`) | `GET /laporan/keuangan` (`ringkasan.totalPengeluaran`) | Sama seperti #5 (`maximumFractionDigits: 0`). |
| 7 | Saldo Saat Ini | Ya (`:213-216`) | `GET /laporan/keuangan` (`ringkasan.saldo`) | Sama seperti #5 (`maximumFractionDigits: 0`). |
| 8 | Kegiatan Terbaru | Ya (`:226-260`) | `GET /kegiatan` (`.slice(0, 5)`) | Backend `ORDER BY tanggal DESC, waktu DESC`. Field yang tersedia: `judul`, `tanggal`, `waktu`, `tempat`, `deskripsi`. **Tidak ada `status`.** |
| 9 | Jadwal Pelayanan | Ya (`:268-302`) | `GET /jadwal-pelayanan` (`.slice(0, 5)`) | **Ketidaksesuaian semantik:** variabel bernama `jadwalTerdekat`, namun query `getAllJadwalPelayanan` mengurutkan `tanggal DESC, waktu DESC` (paling jauh/terbaru, bukan terdekat di masa depan, dan bisa menyertakan `SELESAI`/`DIBATALKAN`). |

## 5.2 Pemeriksaan Item Terlarang

| Item Terlarang | Di Kode Existing (`dashboard.vue`) | Di Referensi Stitch (`dashboard_admin_gkii_jajar_solo`) |
| --- | --- | --- |
| Aktivitas tambahan | Tidak ada (bersih) | Tidak ada (bersih) |
| Quick access / Akses cepat modul | Tidak ada (hanya link `Kelola` di 2 panel) | Ada 1 link teks `"Buka Modul Keuangan"` di heading keuangan (opsional/ringan, tetap aman atau hapus jika ingin ketat) |
| Module overview / Ringkasan modul aktif | Tidak ada (bersih) | Tidak ada (bersih) |
| Grafik buatan / chart | Tidak ada (bersih) | Tidak ada (bersih) |
| Angka dummy | Tidak ada (bersih) | **Ada**: `148`, `462`, `14`, `8`, `Rp 42.850.000`, `Rp 14.320.000`, `Rp 28.530.000` (jangan disalin!) |
| Nama dummy | Tidak ada (bersih) | **Ada**: `Pdt. Andreas Susanto`, `Pnt. Budi Hartono`, `Sekretariat GKII Jajar` (jangan disalin!) |
| Fitur SaaS (workspace, notifikasi, billing) | Tidak ada (bersih) | Tidak ada (bersih) |
| Status yang tidak berasal dari API | Tidak ada (bersih) | **Ada**: badge `Terjadwal` / `Selesai` pada **Kegiatan Terbaru** (API `kegiatan` **tidak punya kolom `status`**!) |
| Card tambahan | Tidak ada (bersih) | Tidak ada (tetap 7 summary cards + 2 panels) |

---

# 6. Audit Keuangan

File utama: [`frontend/app/pages/admin/keuangan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/keuangan.vue), [`backend/src/modules/keuangan/keuangan.routes.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/keuangan/keuangan.routes.ts), [`backend/src/modules/keuangan/keuangan.service.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/keuangan/keuangan.service.ts), [`backend/src/modules/persembahan/persembahan.service.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/persembahan/persembahan.service.ts), [`backend/src/modules/laporan/laporan.service.ts`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/laporan/laporan.service.ts).

| Persyaratan Audit | Status | Bukti Kode & Catatan |
| --- | --- | --- |
| Pemasukan dari Persembahan tetap otomatis | **Terpenuhi** | `dalamTransaksi` + `sinkronkanPemasukan()` pada create/update/delete Persembahan (`persembahan.service.ts:59-180`), migrasi `010`, dan `sinkronkanPemasukanPersembahan()` saat baca kas/laporan. |
| Pengeluaran tetap manual | **Terpenuhi** | `formAwal()` menyetel `jenis: 'PENGELUARAN'` (`keuangan.vue:10`); modal menampilkan `Jenis transaksi: Pengeluaran` read-only (`keuangan.vue:88`). |
| Transaksi otomatis tidak bisa diedit dari Keuangan | **Terpenuhi (FE + BE)** | FE: `transaksiOtomatis = (t) => t.idPersembahan !== null` menyembunyikan tombol Edit/Hapus dan menampilkan `"Dikelola dari Persembahan"` (`keuangan.vue:46,84`). BE: `readKeuanganInput` menolak `idPersembahan` non-null (`keuangan.routes.ts:92-94`); query `UPDATE`/`DELETE` mewajibkan `AND id_persembahan IS NULL` (`keuangan.service.ts:130,160`). |
| Nominal desimal tetap valid | **Terpenuhi dengan catatan kecil** | Input memakai `type="text" inputmode="decimal"` (`keuangan.vue:88`), `normalisasiNominal()` menerima `,` atau `.` sebagai pemisah desimal (`keuangan.vue:34`), validasi `/^\d+(\.\d{1,2})?$/` dan `> 0`, DB `NUMERIC(15, 2)`, `formatRupiah` memakai `maximumFractionDigits: 2`. **Catatan:** (a) [`frontend/tests/financial-forms.test.mjs`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/tests/financial-forms.test.mjs#L27-L37) masih mensimulasikan `type="number"` (tetap lolos karena `normalisasiNominal` menerima `string \| number`); (b) penjumlahan client-side `Number()` berisiko selisih floating-point pada banyak transaksi desimal (disarankan dihitung memakai integer sen di masa mendatang atau `ringkasan` API). |
| Saldo = pemasukan − pengeluaran | **Terpenuhi dengan catatan kecil** | FE: `totalPemasukan - totalPengeluaran` (`keuangan.vue:28-30`). BE laporan: `SUM(PEMASUKAN) - SUM(PENGELUARAN)` di PostgreSQL `NUMERIC` (`laporan.service.ts:40-44`). **Edge case:** jika ada baris legacy `PEMASUKAN` manual (`id_persembahan IS NULL`), `bukaFormEdit()` (`keuangan.vue:45`) tetap membawa `form.jenis = 'PEMASUKAN'`, sementara modal menampilkan teks hardcoded `"Pengeluaran"` (`keuangan.vue:88`) — tampilan label modal berpotensi menipu untuk baris legacy tersebut. |
| Data diambil dari API existing | **Terpenuhi (waspada filter Stitch)** | `keuangan.vue:22` memanggil `GET /api/keuangan`. **Peringatan Stitch:** toolbar di `keuangan_gkii_jajar_solo` menambahkan `Jenis Transaksi`, `Dari Tanggal`, dan `Sampai Tanggal`. Backend `GET /api/keuangan` saat ini **hanya** menerima query `?search=`. Jika ingin menambahkan filter pada tahap desain ulang nanti, filter **harus** di sisi klien (tanpa mengubah kontrak API & dengan tetap membedakan total keseluruhan vs hasil filter) atau ditunda agar scope tetap bersih. |
| Tidak ada chart, forecast, investment, atau modul baru | **Terpenuhi** | Baik `keuangan.vue` maupun referensi Stitch `keuangan_gkii_jajar_solo` bebas dari chart/forecast/investment/kategori baru. |
| Format Rupiah & tanggal sesuai locale Indonesia | **Terpenuhi di kode (waspada Stitch)** | Kode memakai `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 2 })` dan `Intl.DateTimeFormat('id-ID', ...)` (`keuangan.vue:32-33`). Pada screenshot Stitch, input tanggal tampil `12/01/2026` (format locale browser US `MM/DD/YYYY`) dan simbol `- Rp` terpotong pindah baris (`keuangan.vue` existing sudah memasang `white-space: nowrap` pada `.nominal`!). |

Catatan tambahan `keuangan.vue`:
- Pastikan `tabular-nums` dan `white-space: nowrap` tetap ada di kolom Nominal saat meredesain.
- Pertimbangkan merapikan teks `"Lihat di Persembahan"` (tautan ke `/admin/persembahan`) dari Stitch agar tetap jujur — boleh tetap `"Dikelola dari Persembahan"` atau tautan ke `/admin/persembahan` (rute sudah ada, tidak mengubah fitur).
- `.btn-outline-gkii` di tombol `Muat Ulang`, `Edit`, `Batal` saat ini **tidak ter-style** karena definisinya hilang dari global CSS.

---

# 7. Audit Responsive

Breakpoint acuan `design-system.json`: Mobile `<576px` · Tablet `576px–991px` · Desktop `>=992px`.

| Elemen | Desktop (`>=992px`) | Tablet (`576–991px`) | Mobile (`<576px`) | Temuan Utama |
| --- | --- | --- | --- | --- |
| Sidebar expanded | `17rem` tetap (`admin.vue:250`) | Berubah ke drawer (`<=991.98px`) | Drawer `17rem` | Jika drawer dibuka di layar sangat sempit (`320px`), `max-width: 85vw` belum ada (sebaiknya ditambahkan seperti referensi Stitch `max-w-[85vw]`). |
| Sidebar collapsed | `4.75rem` (`admin.vue:396`) | Otomatis reset ke `17rem` di drawer (`:501`) | Sama | **BUG:** teks `Dashboard`, `Lihat Situs Publik`, `Logout` tidak tersembunyi di mode collapsed; toggle collapse bertabrakan dengan logo di `.sidebar-brand`; tidak ada tooltip/flyout. |
| Mobile drawer | Tersembunyi (`d-lg-none` untuk toggle) | Slide-in `translateX` | Slide-in `translateX` | Belum ada tombol tutup `×` di dalam drawer, belum ada `height: 100dvh; overflow-y: auto` eksplisit, belum mengunci scroll background. (Screenshot Stitch sendiri juga memotong drawer di tengah layar.) |
| Backdrop | Tidak aktif | Aktif `rgb(0 0 0 / 45%)` (`admin.vue:510`) | Aktif | Belum ada `aria-hidden` masalah (sudah `aria-hidden="true"`), klik menutup drawer; tetapi **keyboard tidak bisa menutup via `Escape`**. |
| Focus trap | Tidak ada pada modal | Tidak ada pada drawer & modal | Tidak ada pada drawer & modal | **Gagal kepatuhan `design.md:270,384`** di `layouts/admin.vue` dan seluruh 10 modal CRUD/detail admin (`pengajuan-surat`, `kegiatan`, `jadwal-pelayanan`, `riwayat-pelayanan`, `keluarga`, `jemaat`, `kategori-persembahan`, `persembahan`, `keuangan`, `informasi-publik`). |
| Tabel horizontal scroll | Lebar penuh | `.table-responsive` aktif | `.table-responsive` aktif | Baik di semua modul; perhatikan `pengajuan-surat.vue:675` menetapkan `min-width: 74rem` (cukup berat di mobile — pertimbangkan indikator scroll horizontal). |
| Card stacking | 4 kolom / 3 kolom / 2 kolom (`col-xl-3`, `col-lg-4`, `col-lg-6`) | 2 kolom (`col-sm-6`) atau 1 kolom (`col-lg-*`) | 1 kolom stack | Sudah rapi di `dashboard.vue`, `keuangan.vue`, `persembahan.vue`, `laporan-keuangan.vue`, `index.vue`. |
| Form / modal tidak keluar viewport | `width: min(100%, 38–48rem)` | Sama | `padding: 1rem` luar, `max-height: calc(100vh - 2rem); overflow-y: auto` | Baik di mayoritas modal. **Pengecualian:** [`pengajuan-surat.vue:738-744`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/pengajuan-surat.vue#L738-L744) `.kelola-dialog` **tidak memiliki `max-height` maupun `overflow-y: auto`** — berisiko terpotong pada viewport pendek/mobile saat keyboard virtual terbuka. |
| Tombol minimal 44px | Gagal di beberapa kontrol | Gagal di beberapa kontrol | Gagal di beberapa kontrol | Yang **< 44px**: `.sidebar-collapse-toggle` (`36px`, `admin.vue:367,370`), `.sidebar-link` (`2.65rem = 42.4px`, `admin.vue:310`), seluruh `.btn-sm` di tabel admin & portal (`Edit`, `Hapus`, `Detail`, `Kelola`, `Arsipkan`, `Unduh PDF`, `Keluar`, `Perbaiki data`), `.btn-riwayat` (`portal/index.vue:471-481`), `.nomor-surat-trigger` (`pengajuan-surat.vue:698`). |
| Heading tidak overflow | `clamp()` digunakan | `clamp()` digunakan | `clamp()` digunakan | `public-page-hero h1` (`max-width: 15ch`), `arrival-hero h1` (`clamp(2.75rem, 6vw, 5.4rem); max-width: 12ch`) — aman, namun tetap cek kata panjang seperti `Persekutuan`/`Pelayanan` di layar `320px`. |
| Footer mobile | 2 blok sejajar | 2 blok | Stack vertikal (`default.vue:347-351`) | Margin link di mobile baik; saat diubah ke 3-kolom GKII footer, pastikan kolom stack rapi `gap-xl` dengan area sentuh tautan ≥44px. |
| Login mobile | Kartu tunggal di tengah | Kartu tunggal | Kartu tunggal | `admin/login.vue:166` memiliki sisa `min-height: calc(100vh - 154px)` padahal memakai `layout: 'auth'` (tanpa header/footer!). `portal/login.vue` masih terbungkus header/footer publik `default.vue` sehingga tinggi layar dan navigasi janggal di mobile. |

---

# 8. Audit Risiko

| Kategori Risiko | Tingkat | Temuan Konkret di Repository |
| --- | --- | --- |
| Route berubah | Rendah | Alias `/dashboard` dan `/login` ada di [`nuxt.config.ts:8-11`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/nuxt.config.ts#L8-L11); risiko timbul hanya jika href statis di Stitch mengganti rute atau menambah `/kegiatan/[id]` tanpa route Nuxt. |
| Endpoint berubah | Rendah–Sedang | Tidak boleh mengubah API saat redesain. Risiko terbesar: memaksakan toolbar filter Stitch (`jenis`, `tanggalMulai`, `tanggalSelesai`) menjadi parameter query `GET /api/keuangan` yang belum didukung backend. |
| API dipanggil dua kali / beban berlebih | Sedang | Semua `useAsyncData` admin pakai `{ server: false }`, jadi tidak double-call SSR+CSR. **Namun:** (a) `dashboard.vue` menarik 5 full-table endpoint hanya untuk `.length` + 5 item; (b) `sinkronkanPemasukanPersembahan()` menjalankan query `INSERT ... SELECT` ke tabel `keuangan` **setiap kali** `GET /keuangan` atau `GET /laporan/keuangan` dipanggil (write-on-read — berisiko lock/beban saat trafik paralel). |
| Data dummy tertinggal | Tinggi (saat implementasi) | [`pages/index.vue:31-43`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/index.vue#L31-L43) masih menyimpan data kontak sementara (`0812-3456-7890`, `info@gkiijajarsolo.org`), bertentangan dengan [`profil-gereja.vue:41-43,118-119`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/profil-gereja.vue#L41-L43). Referensi Stitch penuh angka, nama pendeta, alamat, dan foto buatan yang **tidak boleh** terbawa. |
| Mismatch nama field | Sedang | (a) `dashboard.vue` `jadwalTerdekat` sebenarnya berisi 5 baris `ORDER BY tanggal DESC` (termasuk `SELESAI`/`DIBATALKAN`); (b) [`auth.service.ts:69`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/modules/auth/auth.service.ts#L69) mengembalikan key `admin` bahkan untuk sesi `JEMAAT`; (c) Stitch menampilkan `Kegiatan.status`, `Kegiatan.kategori`, dan `Jadwal.pendeta` yang **tidak ada** pada tipe API; (d) `admin/dashboard.vue` `authorization` objek statis (tidak `computed`) sama dengan `kegiatan.vue`, `laporan-keuangan.vue`, `[modul].vue`. |
| Akses admin bocor | Sedang | [`middleware/admin.ts:6-10`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/middleware/admin.ts#L6-L10) hanya mengecek keberadaan cookie `gkii_admin_token`, **tidak** memverifikasi masa berlaku atau `role === 'ADMIN'` via `/api/auth/me`. Cookie JWT tidak `httpOnly`, sehingga rentan jika ada XSS. (Perlindungan data tetap aman di backend karena `requireAdmin` selalu memverifikasi JWT & role pada setiap endpoint.) |
| Logout tidak bekerja penuh | Sedang | `layouts/admin.vue:85-90` & `pages/portal/index.vue:182-186` hanya mengosongkan cookie klien: (a) **tidak** memanggil `clearNuxtData()` sehingga cache `useAsyncData` berpotensi tampil sekilas saat ganti akun di tab yang sama; (b) JWT stateless tetap valid selama `8h` di server sampai kedaluwarsa. |
| Env tidak terbaca | Sedang | [`backend/src/config/env.ts:41,43`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/src/config/env.ts#L41) melempar error **saat import modul** bila `DATABASE_URL` atau `JWT_SECRET` kosong. [`backend/.env.example`](file:///C:/Users/ASUS/Documents/GKII-Jajar/backend/.env.example) belum mencantumkan `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, dan `GOOGLE_REDIRECT_URI` (hanya tercantum di `frontend/.env.example`). |
| Import backend dari Nuxt bermasalah | Tinggi | [`frontend/server/api/[...path].ts:2`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/server/api/%5B...path%5D.ts#L2) mengimpor `../../../backend/src/app.js` lintas folder ke kode TypeScript di `backend/src/`. Ini mewajibkan duplikasi 6 dependensi backend di `frontend/package.json` dan membuat bundle Nitro sensitif terhadap perubahan bundler/ESM/Vercel serta env runtime saat build/prerender. |
| Error loading tidak ditangani | Tinggi | [`pages/index.vue:56-69`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/index.vue#L56-L69) tidak membaca `error` dari 3 panggilan API publik (kegagalan API disamarkan menjadi empty state palsu). [`pages/admin/akun-jemaat.vue:6`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/akun-jemaat.vue#L6) juga mengabaikan `error` `/jemaat`. Beberapa halaman menampilkan error tanpa tombol `Muat Ulang`. |
| Empty state tidak ada / lemah | Sedang | `akun-jemaat.vue` tanpa empty state jika belum ada jemaat; `dashboard.vue:258,300` dan `portal/index.vue:418` hanya teks polos tanpa konteks langkah berikutnya. |
| UI berbeda antara desktop & mobile / antarhalaman | Tinggi | **10 halaman** kehilangan style `.btn-outline-gkii`; `portal/login.vue` dan `portal/index.vue` terbungkus header/footer publik (nested `<main>`); collapsed sidebar membocorkan teks; `admin/login.vue` memakai offset `154px` bekas layout lama; `pengajuan-surat.vue:483-532` masih menyimpan markup mati `v-if="false"`. |
| Risiko migrasi & aset | Rendah–Sedang | (a) Duplikasi prefix migrasi `006_google_signin_jemaat.sql` dan `006_surat_permohonan_riwayat.sql` (aman saat diurutkan alfabetis karena saling independen, tetapi rawan membingungkan). (b) Aset gambar sangat besar: `church-hero-placeholder.png` (`2,59 MB`), `gkii-logo.png` (`1,61 MB`) memperlambat LCP mobile. (c) `window.confirm()` di 11 lokasi sulit dikustomisasi dan kurang konsisten untuk aksesibilitas. |

---

# 9. Ringkasan Rekomendasi Implementasi Bertahap

Rencana implementasi lengkap (12 tahap berurutan dari design tokens hingga audit aksesibilitas, lengkap dengan file target, perubahan visual, risiko, dampak logic, dan cara verifikasi) disusun di dokumen terpisah:

→ **[`docs/antigravity-implementation-plan.md`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/antigravity-implementation-plan.md)**

Urutan ringkas 12 tahap:
1. Design tokens & utility tombol/state global (`main.css`)
2. Admin shell & header (`layouts/admin.vue`)
3. Sidebar expanded/collapsed dengan ikon outline SVG, accordion, & rail flyout
4. Mobile drawer (full-height scroll, tombol tutup `×`, `Escape`, focus trap)
5. Dashboard Admin (9 kelompok data, presisi desimal, skeleton & retry)
6. Halaman Keuangan (polish tabel, `tabular-nums`, tombol global, filter klien aman opsional)
7. Public header & 3-kolom GKII footer (`layouts/default.vue`)
8. Homepage publik (`pages/index.vue`, tetap pertahankan carousel/sinode/peta + tangani error API)
9. Login portal (`pages/portal/login.vue`, split-screen Thrum dengan **Google OAuth existing**) + rapikan `admin/login.vue`
10. Halaman lainnya (`persembahan`, `laporan-keuangan`, CRUD admin, `pengajuan-surat`, `portal/index`, `profil-gereja`, `kegiatan`, `jadwal-pelayanan`, `informasi`)
11. Responsive audit (320px, 375px, 768px, 1024px, 1440px)
12. Accessibility audit (kontras WCAG AA, fokus, keyboard, `prefers-reduced-motion`, test regresi)

---

# 10. Keputusan Akhir

## 1. Apakah repository siap diimplementasikan?

**YA, siap dengan prasyarat disiplin ruang lingkup (visual-only).** Arsitektur Nuxt 4 + Express sudah rapi, test otomatis dasar (`npm test` frontend 10/10 dan backend 37/37 menurut catatan audit 29 Desember 2026) sudah tersedia, dan kontrak API serta sinkronisasi `Persembahan → Keuangan` sudah kuat. Sebelum mulai mengedit UI, tim wajib memastikan dua keputusan bisnis kecil:
1. **Satu sumber data kontak resmi** GKII Jajar Solo (menyelaraskan placeholder di `index.vue` vs pernyataan di `profil-gereja.vue`, tanpa menyalin kontak dummy Stitch).
2. **Keputusan font final** (mempertahankan `Lora + DM Sans` yang sudah ada, atau beralih ke `Crimson Pro + Lato` sesuai HTML Stitch).

## 2. Apa tiga masalah visual terbesar?

1. **Kegagalan kontras teks akibat salah pemetaan token lime (`#B8E968`)**: `--gkii-gold-500` dan `--site-rust` dipetakan ke lime terang tetapi masih dipakai sebagai warna teks di atas putih (`1.41:1`) dan kertas (`1.28:1`) di hampir semua halaman publik, portal, dan admin.
2. **Ketidakkonsistenan sistem komponen & bug `.btn-outline-gkii`**: tidak ada komponen reusable (`frontend/app/components/`), `.btn-outline-gkii` hanya didefinisikan di CSS scoped 2 halaman sehingga **10 halaman** memiliki tombol sekunder unstyled, plus campuran radius (`0px`/`0.25rem`/`0.75rem`), warna legacy (`#0d1946`, `#f5f7f6`, `#d9dfef`, `#9a6044`), dan serif yang bocor ke UI admin.
3. **Shell navigasi belum tuntas & kontradiksi layout**: sidebar admin masih memakai ikon 1 huruf, bocor teks saat collapsed, belum punya accordion/flyout/focus trap; header/footer publik belum sesuai struktur GKII; `portal/login.vue` dan `portal/index.vue` masih terbungkus header/footer publik (nested `<main>`); serta section jadwal mingguan di homepage memakai latar lime penuh.

## 3. Apa tiga risiko teknis terbesar?

1. **Konflik autentikasi Portal Jemaat (`Google OAuth` vs `Email/Password`)**: mengikuti `docs/design.md` dan screen `login_portal_jemaat_gkii_jajar_solo` Stitch secara mentah akan mematahkan login jemaat yang sebenarnya berjalan via Google OAuth (`/api/auth/google`).
2. **Coupling langsung Nuxt ke backend Express (`frontend/server/api/[...path].ts`) & env runtime**: import lintas folder `../../../backend/src/app.js` memicu duplikasi dependensi di `frontend/package.json` serta risiko crash saat import bila `DATABASE_URL`/`JWT_SECRET` belum diset; ditambah `middleware/admin.ts` yang hanya memeriksa keberadaan cookie (bukan validitas token) dan logout yang belum memanggil `clearNuxtData()`.
3. **Ketidaksesuaian data & kontrak saat menyalin referensi Stitch**: risiko menyisipkan badge `status` fiktif di `Kegiatan Terbaru`, nama pendeta fiktif di `Jadwal Pelayanan`, filter query yang belum didukung `GET /api/keuangan`, penghitungan saldo client-side dengan `Number()`, serta kegagalan API yang disamarkan menjadi empty state di `pages/index.vue` dan `akun-jemaat.vue`.

## 4. File mana yang harus diubah pertama?

**[`frontend/app/assets/css/main.css`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css)**

Alasannya: satu perubahan terpusat pada token warna (memisahkan aksen `#B8E968` dari teks muted `#68705F`, menambah `--gkii-danger-soft`, `--gkii-on-danger-soft`, `--gkii-info`), membetulkan `#0d1946`, membatasi font serif hanya untuk area publik/editorial, menetapkan `.btn-outline-gkii` / radius / shadow / focus ring / `min-height: 44px` secara global langsung memperbaiki masalah kontras & tombol unstyled di seluruh 12+ halaman tanpa menyentuh satu pun logic bisnis.

## 5. Apakah ada perubahan yang tidak boleh dilakukan?

**Ya — hal-hal berikut DILARANG dilakukan dalam redesain visual ini:**
- Mengganti Google OAuth Portal Jemaat (`/api/auth/google`) menjadi form email/password atau menambah Apple login, registrasi mandiri, atau reset password.
- Mengubah rute canonical (`/`, `/profil-gereja`, `/kegiatan`, `/jadwal-pelayanan`, `/informasi`, `/portal/login`, `/portal`, `/admin/*`), alias redirect (`/dashboard`, `/login`), atau kontrak endpoint API backend.
- Menambahkan grafik/chart, forecast, analytics, investment, kategori baru, aktivitas terbaru, quick access, atau ringkasan modul pada Dashboard Admin maupun Keuangan.
- Mengubah mekanisme sinkronisasi otomatis `Persembahan → Keuangan`, membuka edit/hapus transaksi otomatis dari halaman Keuangan, atau membulatkan nominal desimal di `Keuangan`, `Persembahan`, maupun `Laporan Keuangan`.
- Menyalin angka dummy, nama pendeta dummy, alamat/telepon/email fiktif, klaim fitur portal palsu, atau aset foto berlisensi/hasil generate Stitch ke kode produksi tanpa izin & data resmi GKII Jajar Solo.
- Mengubah skema database, migrasi, `requireAdmin`/`requireJemaat`, atau validasi nominal tanpa kebutuhan bugfix tersendiri di luar redesain visual.
