# Rencana Implementasi Bertahap — Redesign Visual GKII Jajar Solo

> **Acuan utama:** [`docs/antigravity-design-audit.md`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/antigravity-design-audit.md), [`docs/design.md`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md), [`docs/design-system.json`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design-system.json), dan [`docs/pages.json`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/pages.json).
> **Prinsip eksekusi:** Visual-only redesign, bertahap dari fondasi token → shell → 3 halaman uji (`Dashboard`, `Keuangan`, `Persembahan`/`Laporan`) → area publik & portal → modul lain → audit responsif & aksesibilitas. **Tidak mengubah** route, endpoint API, database, permission, validasi, atau aturan bisnis.

---

## Prasyarat Sebelum Memulai Tahap 1

1. Pastikan branch kerja bersih dan jalankan baseline verifikasi existing:
   - `npm test` di `frontend/` dan `backend/` (pastikan seluruh test lulus).
   - Catat keputusan font final (`Lora + DM Sans` tetap dipakai **atau** beralih ke `Crimson Pro + Lato` seperti HTML Stitch).
   - Konfirmasi satu sumber kontak resmi GKII Jajar Solo (alamat, telepon/WhatsApp, email, Instagram, Google Maps) sebelum Tahap 7–8.
2. Siapkan cabang/PR kecil per kelompok tahap (Tahap 1, Tahap 2–4, Tahap 5–6, Tahap 7–9, Tahap 10, Tahap 11–12) agar rollback mudah.
3. **Tetapkan daftar larangan keras:** tidak mengganti Google OAuth di Portal Jemaat, tidak menambah chart/forecast/analytics, tidak menyalin dummy Stitch, tidak mengubah query `GET /api/keuangan` atau logika sinkronisasi `Persembahan → Keuangan`, dan tidak memodifikasi `backend/`.

---

## Tahap 1 — Design Tokens & Komponen CSS Dasar

- **File yang perlu diubah:**
  - [`frontend/app/assets/css/main.css`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/assets/css/main.css)
  - (Opsional baru) `frontend/app/components/` tidak wajib pada tahap 1, tetapi mulai boleh disiapkan pada Tahap 2/5 untuk `PageHeader`, `SummaryCard`, `DataPanel`, `StatusBadge`, `EmptyState`, `BaseModal`.
- **Perubahan visual:**
  - Tambahkan token kanonis dari `design-system.json` (+ turunan kontras tinggi dari Stitch): `--gkii-primary: #111111`, `--gkii-primary-dark: #263a2b`, `--gkii-primary-soft: #e7f8b8`, `--gkii-accent: #b8e968`, `--gkii-warm-gold: #9e7816`, `--gkii-surface: #ffffff`, `--gkii-canvas: #f4f4ee`, `--gkii-text: #111111`, `--gkii-muted: #68705f`, `--gkii-border: #d9ded3`, `--gkii-danger: #b94a48`, `--gkii-danger-soft: #fbe9e8`, `--gkii-on-danger-soft: #7f2322`, `--gkii-info: #4e633c`.
  - Pertahankan alias legacy (`--gkii-navy-900`, `--gkii-green-900`, `--site-ink`, dll.) sementara agar halaman yang belum disentuh tidak pecah, **tetapi** perbaiki alias yang merusak kontras:
    - Hapus warna `#0d1946` pada `.btn-gkii-primary` active state (ganti ke `var(--gkii-primary-dark)`).
    - Arahkan `.public-eyebrow` ke warna berkontras tinggi (`var(--gkii-muted)` di latar terang, `var(--gkii-accent)` khusus di dalam `.public-page-hero` / latar gelap).
    - Ubah `--site-paper-deep` agar tidak lagi memaksa lime `#e7f8b8` menutupi seluruh section lebar.
  - Tambahkan token `--gkii-radius-sm/md/lg/pill`, `--gkii-space-xs..4xl`, `--gkii-shadow-soft/modal`, dan `--gkii-duration-fast/normal/slow`.
  - Terapkan font display serif (`--gkii-font-display`) **hanya** pada area publik/editorial (class opt-in atau scope `.public-layout` / `.editorial-heading`), sedangkan `h1..h6` di area admin memakai `--gkii-font-body` (sans-serif).
  - Definisikan **secara global** `.btn-gkii-primary`, `.btn-outline-gkii` (memperbaiki 10 halaman yang saat ini unstyled!), `.btn-danger-gkii`, `.btn-ghost-gkii` dengan `min-height: 44px`, `border-radius: var(--gkii-radius-md)`, dan focus ring jelas (`outline: 3px solid var(--gkii-accent)` di latar gelap / kombinasi kontras tinggi `var(--gkii-primary)` atau double-ring di latar terang).
  - Tambahkan utility `.tabular-nums` dan aturan global `@media (prefers-reduced-motion: reduce)` ringan.
- **Risiko:** Sedang — perubahan CSS global memengaruhi seluruh rute sekaligus. Waspadai perubahan kontras fokus di latar putih jika `accent` (`#B8E968`) dipakai tanpa outline gelap tipis pendamping.
- **Apakah menyentuh logic?** Tidak (CSS/token murni).
- **Cara verifikasi:**
  - Jalankan `npm run build` di `frontend/`.
  - Cek visual cepat: `/`, `/admin/dashboard`, `/admin/keuangan`, `/admin/persembahan`, `/portal/index`.
  - Pastikan semua tombol `.btn-outline-gkii` (`Muat Ulang`, `Edit`, `Batal`, `Detail`) tampil dengan border dan hover jelas.
  - Cek rasio kontras `.public-eyebrow`, `.header-label`, `.page-label` ≥ 4.5:1 dengan DevTools.

---

## Tahap 2 — Admin Shell & Header

- **File yang perlu diubah:**
  - [`frontend/app/layouts/admin.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue)
- **Perubahan visual:**
  - Ubah `.admin-shell` dari hardcoded `#f5f7f6` ke `var(--gkii-canvas)` (`#F4F4EE`).
  - Selaraskan `.admin-header` (`min-height: 5.5rem`, `bg: var(--gkii-surface)`, `border-bottom: 1px solid var(--gkii-border)`).
  - Ubah `.header-label` dari `var(--gkii-gold-500)` (lime 1.41:1) ke `var(--gkii-muted)` (`#68705F`, 5.16:1).
  - Pastikan judul header memakai sans-serif tegas (`font-family: var(--gkii-font-body)`), bukan serif Lora.
  - Ubah avatar `.profile-initial` menjadi lingkaran `40px–44px`, latar `var(--gkii-primary-soft)`, teks `var(--gkii-primary)`, border tipis `var(--gkii-border)`.
  - Bungkus konten `<main class="admin-main">` dengan `max-width: 1440px; width: 100%; margin-inline: auto;` agar tetap nyaman pada monitor lebar.
- **Risiko:** Rendah.
- **Apakah menyentuh logic?** Tidak — opsional kecil yang sangat disarankan di logout: tambahkan `clearNuxtData()` saat `logout()` agar cache halaman admin sebelumnya tidak tertinggal jika ganti akun (opsional dipisah atau dilakukan bersama Tahap 2).
- **Cara verifikasi:**
  - Login sebagai admin, buka `/admin/dashboard` dan `/admin/keuangan`, pastikan header seragam, kontras eyebrow terbaca jelas, tidak ada warna dingin `#f5f7f6`.
  - Cek di `1440px`, `1280px`, dan `768px`.

---

## Tahap 3 — Sidebar Desktop Expanded & Collapsed

- **File yang perlu diubah:**
  - [`frontend/app/layouts/admin.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue)
  - (Opsional baru) `frontend/app/components/AdminIcon.vue` (atau set SVG outline inline ringan — **tidak wajib** menambah dependensi CDN `Material Symbols` jika ingin tahan offline).
- **Perubahan visual & struktur:**
  - Pertahankan **seluruh 13 rute admin yang sama** (`navGroups` boleh dikelompokkan jadi 4 grup sesuai Stitch — `Data Jemaat`, `Pelayanan`, `Keuangan`, `Komunikasi` — atau 3 grup existing, selama tidak ada rute hilang/berubah).
  - Ganti ikon 1 huruf (`group.icon.slice(0,1)`) dengan **ikon SVG outline** konsisten (`20×20px`, `stroke-width: 1.75`).
  - Terapkan parent-child accordion ala Plain: button header grup dengan chevron rotasi, `aria-expanded`, `aria-controls`, dan garis vertikal indentasi kiri (`border-left: 1px solid var(--gkii-border)`). Grup yang memiliki route aktif otomatis terbuka.
  - Perbaiki bug mode **collapsed (`4.75rem` / `76px`)**:
    - Bungkus label `Dashboard`, `Lihat Situs Publik`, dan `Logout` dengan `<span class="sidebar-link-label">` + tambahkan ikon SVG outline sehingga **tidak ada teks bocor** saat collapsed!
    - Posisikan tombol collapse/expand bertumpuk rapi di bawah logo mark saat collapsed (tidak berdesakan).
    - Naikkan ukuran tombol toggle dan semua link ke minimum `44px × 44px`.
    - Tambahkan **tooltip** pada hover/focus untuk ikon rail dan **flyout submenu** (keyboard-accessible dengan `aria-haspopup="true"`, `aria-expanded`, Escape menutup flyout). Hati-hati terhadap `overflow-y: auto` pada `.admin-sidebar` yang dapat memotong flyout — letakkan flyout dengan `position: fixed` atau nonaktifkan overflow horizontal saat rail aktif.
  - Simpan preferensi `sidebarMenciut` di `sessionStorage` / cookie UI ringan (di dalam `onMounted` agar bebas mismatch SSR/CSR).
- **Risiko:** Sedang — overflow clipping pada flyout dan state SSR/CSR hydration bila membaca `sessionStorage` terlalu dini.
- **Apakah menyentuh logic?** Ringan (hanya state UI lokal: open/closed group, collapsed rail, tooltip/flyout). Tidak menyentuh API/auth/rute.
- **Cara verifikasi:**
  - Di desktop `>=992px`: uji toggle expanded ↔ collapsed, refresh halaman (pastikan state sesuai dan bebas hydration warning di console).
  - Uji navigasi keyboard (`Tab`, `Enter`/`Space`, `Escape`) pada accordion dan flyout mode collapsed.
  - Pastikan semua 13 rute admin tetap dapat diakses baik saat expanded maupun collapsed.

---

## Tahap 4 — Mobile Drawer Admin

- **File yang perlu diubah:**
  - [`frontend/app/layouts/admin.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/admin.vue)
  - (Opsional baru) composable kecil `frontend/app/composables/useFocusTrap.ts` (reusable untuk drawer **dan** seluruh modal CRUD pada Tahap 6 & 10!).
- **Perubahan visual & perilaku:**
  - Beri drawer mobile `height: 100dvh; overflow-y: auto; width: min(17.5rem, 85vw)` (menghindari pemotongan vertikal seperti bug di screenshot Stitch).
  - Tambahkan tombol tutup `×` eksplisit (`44×44px`, `aria-label="Tutup navigasi admin"`) di header drawer.
  - Pasang `role="dialog"`, `aria-modal="true"`, `aria-label="Navigasi admin"` hanya saat mode mobile drawer terbuka.
  - Tambahkan handler `Escape`, klik backdrop menutup drawer, kunci scroll `document.body` saat terbuka, **focus trap** di dalam drawer, dan **kembalikan fokus** ke tombol hamburger saat ditutup.
  - Tutup drawer otomatis saat `route.fullPath` berubah.
  - Hormati `prefers-reduced-motion` untuk transisi `transform`.
- **Risiko:** Sedang — focus trap yang salah bisa mengunci fokus di desktop bila tidak dinonaktifkan saat viewport `>=992px`.
- **Apakah menyentuh logic?** Ringan (hanya manajemen fokus/interaksi DOM drawer).
- **Cara verifikasi:**
  - Uji di viewport `320px`, `375px`, dan `768px`: buka drawer, scroll sampai link `Logout`, klik `Tab` berulang (fokus tidak bocor ke halaman belakang), tekan `Escape` (fokus kembali ke hamburger).
  - Resize dari mobile ke desktop saat drawer terbuka: pastikan scroll body kembali normal dan focus trap mati.

---

## Tahap 5 — Dashboard Admin (Halaman Uji #1)

- **File yang perlu diubah:**
  - [`frontend/app/pages/admin/dashboard.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/dashboard.vue)
  - (Opsional baru) komponen `frontend/app/components/SummaryCard.vue`, `DataPanel.vue`, `LoadingSkeleton.vue`.
- **Perubahan visual:**
  - Terapkan hanya **9 kelompok data wajib**:
    - Section 1 (`Ringkasan Data Gereja`, grid 4 kolom desktop / 2 tablet / 1 mobile): Total Keluarga, Total Jemaat, Jumlah Kegiatan, Jumlah Jadwal Pelayanan. Gunakan sublabel jujur sesuai API (`"Keluarga tercatat"`, `"Jemaat tercatat"`, `"Kegiatan tercatat"`, `"Jadwal tercatat"` — **bukan** `"aktif"`).
    - Section 2 (`Kondisi Keuangan`, grid 3 kolom desktop / 1 mobile): Total Pemasukan (badge `Pemasukan` soft lime), Total Pengeluaran (badge `Pengeluaran` danger soft + teks `#7F2322` / `#B94A48`), Saldo Saat Ini (kartu dark olive `#263A2B`, ikon lime `#B8E968`).
    - Section 3 (2 panel sejajar desktop / stack mobile): `Kegiatan Terbaru` & `Jadwal Pelayanan` dengan link `Kelola`. **Jangan** menambahkan badge `status` fiktif di `Kegiatan Terbaru` atau nama pendeta fiktif di `Jadwal Pelayanan`.
  - Terapkan `tabular-nums`, radius `12px`, `border: 1px solid var(--gkii-border)`, font sans-serif konsisten.
  - Perbaiki loading state agar menyerupai bentuk asli (4 kartu + 3 kartu kas + 2 panel).
  - Perbaiki empty state pada 2 panel daftar dengan pesan jelas & tautan tambah/kelola.
  - Tambahkan tombol `Muat Ulang` pada error state (hubungkan ke `refresh()` dari `useAsyncData`) dan ubah `authorization` menjadi `computed()`.
  - **Perbaikan presisi visual:** ubah `formatRupiah` di `dashboard.vue` dari `maximumFractionDigits: 0` ke `maximumFractionDigits: 2` (atau `minimumFractionDigits` konsisten dengan Keuangan & Laporan) agar desimal tidak dibulatkan diam-diam.
  - **Catatan semantik `jadwalTerdekat`:** biarkan kontrak API `GET /jadwal-pelayanan` tetap sama; tambahkan keterangan kecil jujur `"Menampilkan 5 jadwal terbaru"` agar selaras dengan `ORDER BY tanggal DESC` backend (tanpa mengubah query backend).
- **Risiko:** Rendah.
- **Apakah menyentuh logic?** Minimal — hanya `computed()` untuk header auth, pengambilan `refresh`, dan presisi `maximumFractionDigits: 2` pada formatter tampilan. **Tidak** mengubah endpoint atau perhitungan.
- **Cara verifikasi:**
  - Cek seluruh 9 blok data berasal dari API asli (tidak ada dummy/chart/aktivitas tambahan).
  - Uji kondisi loading (network throttling), empty, error (hentikan backend / invalid token → muncul error + tombol `Muat Ulang`), dan ready.
  - Bandingkan nominal `Total Pemasukan`, `Total Pengeluaran`, dan `Saldo Saat Ini` di Dashboard dengan `/admin/keuangan` dan `/admin/laporan-keuangan` — harus identik termasuk angka desimal.

---

## Tahap 6 — Halaman Keuangan (Halaman Uji #2)

- **File yang perlu diubah:**
  - [`frontend/app/pages/admin/keuangan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/keuangan.vue)
- **Perubahan visual:**
  - Gunakan `PageHeader` sans-serif (tidak perlu serif `Crimson Pro` di halaman operasional agar selaras dengan `design-system.json:155`), deskripsi singkat, 1 tombol primer `Tambah Pengeluaran` (`min-height: 44px`).
  - Rapikan 3 kartu ringkasan (`Total Pemasukan` badge `Otomatis`, `Total Pengeluaran` badge `Manual`, `Saldo Saat Ini` dark olive) dengan `tabular-nums`, radius `12px`, dan `whitespace-nowrap`.
  - Rapikan tabel transaksi unified:
    - Header `canvas`, teks `muted`, `tabular-nums` rata kanan pada kolom `Jumlah`, `whitespace-nowrap` agar `- Rp` tidak pernah patah baris!
    - Badge sumber otomatis (`bg: var(--gkii-primary-soft); color: var(--gkii-primary)`) vs pengeluaran manual (`bg: var(--gkii-danger-soft); color: var(--gkii-on-danger-soft)`).
    - Baris otomatis: **tanpa tombol Edit/Hapus**, tampilkan teks `"Dikelola dari Persembahan"` (atau link teks halus `<NuxtLink to="/admin/persembahan">Lihat di Persembahan</NuxtLink>`).
    - Tombol aksi manual (`Edit`, `Hapus`): naikkan area sentuh ke `44px` atau `min-height: 44px` dengan `btn-outline-gkii` global (sekarang kembali ter-style!).
  - **Toolbar filter opsional (hati-hati!):** Jika ingin menampilkan toolbar pencarian seperti Stitch, lakukan **client-side filter** saja (tanpa mengubah `GET /api/keuangan`) dan pastikan 3 kartu ringkasan tetap jelas merepresentasikan **total keseluruhan** (bukan total tersaring diam-diam). Jika belum diperlukan, cukup pertahankan tombol `Muat Ulang`.
  - Rapikan modal tambah/edit pengeluaran (radius `16px`, shadow token `--gkii-shadow-modal`, `useFocusTrap`, `Escape`, scroll aman di mobile). Perbaiki edge-case label modal: tampilkan `form.jenis === 'PEMASUKAN' ? 'Pemasukan (manual)' : 'Pengeluaran'` alih-alih string hardcoded `"Pengeluaran"` saat mengedit baris legacy manual.
  - Perbaiki empty/error state agar error state punya tombol `Muat Ulang`.
- **Risiko:** Sedang — karena halaman ini memiliki test terisolasi [`frontend/tests/financial-forms.test.mjs`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/tests/financial-forms.test.mjs) yang mengeksekusi `<script setup lang="ts">` langsung lewat regex + `vm`. **Jangan mengubah nama fungsi** `validasiField`, `bukaFormEdit`, `simpanKeuangan`, `form`, `kesalahanForm`, `sedangMenyimpan`, `pesanError`, atau menambah import baru yang belum di-stub di test tanpa memvalidasi ulang `npm test`!
- **Apakah menyentuh logic?** Sangat minimal (hanya fokus trap modal dan tampilan label jenis saat edit legacy). Logika nominal, normalisasi, payload API, dan perhitungan saldo **tidak berubah**.
- **Cara verifikasi:**
  - Jalankan `npm test` di `frontend/` (wajib tetap **10/10 lulus**).
  - Uji manual: tambah pengeluaran desimal (`1000,5` dan `1000.50`), edit pengeluaran, hapus pengeluaran, pastikan pemasukan otomatis dari Persembahan **tidak** memiliki tombol Edit/Hapus.
  - Verifikasi format Rupiah Indonesia & tanggal `id-ID` dan cek `- Rp` tidak pindah baris di mobile.

---

## Tahap 7 — Public Header & Footer

- **File yang perlu diubah:**
  - [`frontend/app/layouts/default.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/layouts/default.vue)
- **Perubahan visual:**
  - **Header (gaya Cellora):** sticky `top: 0`, latar `var(--gkii-canvas)` dengan garis tipis `border-bottom: 1px solid var(--gkii-border)`, logo GKII (`/images/gkii-logo.png` — tetap gunakan logo asli GKII, bukan huruf `G` generik!) di kiri, 5 tautan navigasi ringkas di tengah (`Beranda`, `Profil Gereja`, `Kegiatan`, `Jadwal Pelayanan`, `Informasi`), tombol pill CTA kanan (`Portal Jemaat` atau `Lokasi & Kontak` sesuai keputusan — jika `Portal Jemaat` jadi CTA kanan, pastikan `Lokasi & Kontak` tetap terjangkau di section hero/footer & tidak menghilangkan akses rute).
  - **Mobile menu drawer:** ubah dropdown vertikal menjadi drawer slide-in kanan/kiri dengan backdrop, tombol tutup `×`, `Escape`, dan `useFocusTrap`.
  - **Footer (gaya 3-kolom GKII):** latar `var(--gkii-primary-dark)` (`#263A2B`), hapus `#d9dfef`:
    - Kolom 1: logo + identitas GKII Jajar Solo + alamat/kontak **resmi yang sudah dikonfirmasi** (jangan salin kontak dummy Stitch!).
    - Kolom 2 (`JELAJAHI`): grid 2 kolom tautan existing saja (`Beranda`, `Profil Gereja`, `Kegiatan`, `Jadwal Pelayanan`, `Informasi`, `Portal Jemaat`).
    - Kolom 3 (`PORTAL JEMAAT`): deskripsi singkat **jujur** (pengajuan Surat Keterangan Jemaat — **jangan** klaim fitur "informasi keluarga / riwayat pelayanan" yang belum ada!) + tombol pill `Masuk Portal Jemaat` (`#B8E968` dengan teks `#111111`).
    - Copyright bar tipis di bawah dengan kontras tinggi.
- **Risiko:** Rendah–Sedang (waspada jika `/portal` dan `/portal/login` masih memakai `default.vue` — selesaikan pemisahan layout portal di Tahap 9 atau sekaligus di sini!).
- **Apakah menyentuh logic?** Minimal (hanya drawer focus trap + `Escape` + auto-close saat ganti rute).
- **Cara verifikasi:**
  - Uji seluruh rute publik di desktop dan mobile; pastikan header tidak menutupi konten hero, semua rute tersedia di mobile drawer, dan fokus kembali ke hamburger saat ditutup.

---

## Tahap 8 — Homepage Publik

- **File yang perlu diubah:**
  - [`frontend/app/pages/index.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/index.vue)
- **Perubahan visual:**
  - **Hero editorial full-bleed:** ganti overlay hijau hutan lama (`rgb(20 48 39)`) dengan gradient ink/dark-olive yang elegan (`var(--gkii-primary)`/`#111111` opacity bertingkat). Pertahankan foto existing `/images/church-hero-placeholder.png` (rekomendasi: kompres ke WebP/JPG teroptimasi karena saat ini `2,59 MB`!). Pertahankan **carousel jadwal ibadah terdekat** yang sudah terhubung ke API `/public/jadwal-pelayanan`.
  - **Hapus latar lime penuh:** ganti `.weekly-schedule { background: var(--site-paper-deep) }` menjadi `var(--gkii-surface)` atau `var(--gkii-canvas)` agar lime hanya muncul terukur (<7% komposisi).
  - **Perbaiki kontras `.kicker` & `.update-meta`:** ganti `var(--site-rust)` (lime 1.28–1.41:1) dengan `var(--gkii-muted)` di latar terang dan `var(--gkii-accent)` di latar gelap.
  - **Ritme section bernomor (`01`–`04`):** terapkan garis tipis `border-top/bottom` dan penomoran editorial pada pengenalan sinode, panduan datang pertama kali, jadwal mingguan, dan dokumentasi kegiatan (`kegiatanUnggulan` dari API — **tanpa** menambah field `kategori` fiktif atau foto generate Stitch!).
  - **Tangani error API:** destructure `error` dan `refresh` dari 3 `useAsyncData` (`/public/jadwal-pelayanan`, `/public/kegiatan`, `/public/informasi`) sehingga kegagalan backend tidak tersamar sebagai empty state palsu.
  - **Hapus warna hardcoded lama** (`#d5e5d8`, `#e2eee4`, `#b9d4bf`, `#d8e1e4`) dan ganti dengan token transparan berbasis putih/kertas/accent.
- **Risiko:** Sedang — jangan sampai menghapus fitur carousel jadwal hero, tombol kontrol prev/next, dukungan `prefers-reduced-motion` carousel, atau section peta embed `#lokasi`.
- **Apakah menyentuh logic?** Minimal (hanya menampilkan error state & tombol retry pada 3 `useAsyncData` existing).
- **Cara verifikasi:**
  - Cek desktop (`1440px`), tablet (`768px`), mobile (`375px`): tidak ada overflow horizontal, carousel berhenti otomatis saat hover/focus/reduced-motion, semua link menuju rute valid.
  - Simulasikan API `/public/*` gagal: pastikan muncul pesan error yang jelas (bukan "belum diisi admin").

---

## Tahap 9 — Login Portal Jemaat (& Rapikan Login Admin)

- **File yang perlu diubah:**
  - [`frontend/app/pages/portal/login.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/portal/login.vue)
  - [`frontend/app/pages/admin/login.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/login.vue)
- **Perubahan visual:**
  - **Tetapkan `definePageMeta({ layout: 'auth' })` di `portal/login.vue`** agar tidak lagi terbungkus header/footer publik `default.vue` (menghilangkan bug nested `<main>`!).
  - Terapkan komposisi **split-screen Thrum** pada `portal/login.vue`:
    - Panel kiri (desktop): visual gereja (`/images/church-hero-placeholder.png`) + overlay dark olive `#263A2B` + logo resmi GKII + pesan editorial singkat + lokasi Jajar, Laweyan, Surakarta. Pada mobile, mengecil menjadi header banner ringkas (`min-height: ~180px`) agar tombol login langsung terlihat di atas fold.
    - Panel kanan: top link `"Kembali ke Beranda"`, eyebrow `PORTAL JEMAAT` (muted, bukan lime!), heading serif, deskripsi akun Google yang telah disetujui admin, alert error callback Google (`role="alert"`), **tombol `"Masuk dengan Google"` yang sama** (`:href="googleLoginUrl"`, `min-height: 48px`, focus ring jelas), kotak bantuan `"Belum bisa masuk? Hubungi admin GKII Jajar Solo..."`, dan footer tipis.
    - **DILARANG** mengganti tombol Google OAuth dengan form email/password Stitch!
  - Di `admin/login.vue`: hapus sisa `min-height: calc(100vh - 154px)` (`:166`) menjadi `min-height: 100vh`, perbaiki `.page-label` dari `--site-rust` (lime) ke `--gkii-muted`, perbaiki focus ring lama `rgb(47 93 80 / 20%)` (`:215`), dan selaraskan dengan gaya split-screen atau kartu fokus yang sama menggunakan token baru.
- **Risiko:** Sedang — jangan mengubah alur pembacaan `window.location.hash` (`token`, `nama`, `error`), `history.replaceState`, nama cookie (`gkii_jemaat_token`, `gkii_jemaat_data`, `gkii_admin_token`, `gkii_admin_data`), atau URL `/auth/google` & `/auth/login`.
- **Apakah menyentuh logic?** Tidak (hanya penambahan `definePageMeta({ layout: 'auth' })` di `portal/login.vue`).
- **Cara verifikasi:**
  - Uji `/portal/login` dengan `?` / `#error=email_google_belum_diaktifkan` dan `#error=konfigurasi_google_belum_lengkap` — alert error harus muncul jelas dekat tombol dan hash dibersihkan.
  - Pastikan tidak ada nested `<main>` di DOM Inspector dan tidak ada header/footer publik bocor di `/portal/login`.
  - Uji `/admin/login` untuk login sukses & gagal.

---

## Tahap 10 — Halaman Lainnya (Admin CRUD, Persembahan, Laporan, Portal & Publik)

Urutan sub-batch yang paling aman:
1. **Batch 10A — Keuangan pendamping (Halaman Uji #3):**
   - [`frontend/app/pages/admin/persembahan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/persembahan.vue) (hati-hati: juga diuji `financial-forms.test.mjs` — jaga nama fungsi & state!). Perbaiki `.summary-label`/`.page-label` lime, `tabular-nums`, radius `12px`, `useFocusTrap`.
   - [`frontend/app/pages/admin/laporan-keuangan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/laporan-keuangan.vue) (ganti `#9a6044`, ganti `.summary-label` lime, ubah `authorization` ke `computed()`, tambah tombol `Muat Ulang` di error state).
   - [`frontend/app/pages/admin/kategori-persembahan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/kategori-persembahan.vue).
2. **Batch 10B — Jemaat, Keluarga, Akun, & Pelayanan:**
   - [`frontend/app/pages/admin/keluarga.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/keluarga.vue), [`jemaat.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/jemaat.vue) (bedakan warna badge `AKTIF` vs `TIDAK_AKTIF`!), [`riwayat-pelayanan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/riwayat-pelayanan.vue), [`jadwal-pelayanan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/jadwal-pelayanan.vue) (ganti warna badge hardcoded ke token).
   - [`frontend/app/pages/admin/akun-jemaat.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/akun-jemaat.vue) (tangani `error` + `refresh` `/jemaat` dan tambahkan empty state saat daftar jemaat kosong).
3. **Batch 10C — Publikasi, Surat, Fallback, & Portal Jemaat:**
   - [`frontend/app/pages/admin/kegiatan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/kegiatan.vue) (tambah `@click.self="tutupForm"`, ubah `authorization` ke `computed()`, hapus duplikasi lokal `.btn-outline-gkii` setelah global siap).
   - [`frontend/app/pages/admin/informasi-publik.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/informasi-publik.vue) (ganti `#76510c` ke token).
   - [`frontend/app/pages/admin/pengajuan-surat.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/pengajuan-surat.vue) (tambah handler `Escape` di 2 modal, tambah `max-height`/`overflow-y: auto` pada `.kelola-dialog`, hapus blok mati `v-if="false"` baris 483–532, perbaiki warna badge per 6 status, tambah label terlihat pada filter arsip, ganti `#9a3440` ke token).
   - [`frontend/app/pages/admin/[modul].vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/admin/%5Bmodul%5D.vue) (ubah `authorization` ke `computed()`, hapus duplikasi lokal `.btn-outline-gkii`).
   - [`frontend/app/pages/portal/index.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/portal/index.vue) (gunakan layout terpisah tanpa nested `<main>` — `layout: 'auth'` atau layout `portal.vue` baru tanpa header/footer publik, perbaiki warna badge per 6 status, tambah empty state informatif, naikkan tombol `.btn-riwayat` & `.btn-sm` ke `44px`, tambah `clearNuxtData()` saat `keluar()`).
4. **Batch 10D — Halaman Publik Sekunder:**
   - [`frontend/app/pages/profil-gereja.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/profil-gereja.vue) (selaraskan teks kontak yang sebelumnya bilang "akan ditampilkan setelah dikonfirmasi", perbaiki `.page-label`/`.section-label`/`.text-gold` lime di latar putih, gunakan section bernomor editorial & garis tipis).
   - [`frontend/app/pages/kegiatan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/kegiatan.vue) (tambah skeleton loading, error state dengan retry, `prefers-reduced-motion` untuk `.activity-card`, radius `12px`).
   - [`frontend/app/pages/jadwal-pelayanan.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/jadwal-pelayanan.vue) (perbaiki `.schedule-date` lime di latar putih, tambah tombol `Muat Ulang` pada error state).
   - [`frontend/app/pages/informasi.vue`](file:///C:/Users/ASUS/Documents/GKII-Jajar/frontend/app/pages/informasi.vue) (perbaiki `.page-label` lime di latar putih, tambah tombol `Muat Ulang` pada error state).

- **Risiko:** Sedang — banyaknya file yang tersentuh. Kerjakan per batch (10A → 10B → 10C → 10D) dengan ekstraksi bertahap komponen bersama hanya untuk pola yang sama persis.
- **Apakah menyentuh logic?** Sangat minimal (hanya error retry, `Escape`/focus trap modal, `computed()` header auth, dan hapus dead code `v-if="false"`).
- **Cara verifikasi:**
  - `npm test` di `frontend/` (10/10 lulus) dan `npm run build` di `frontend/`.
  - Smoke test CRUD pada tiap modul (create/edit/delete, validasi error, empty, loading, error API).

---

## Tahap 11 — Responsive Audit Menyeluruh

- **File yang perlu diubah:** Perbaikan CSS kecil hasil temuan pengujian di `layouts/*`, `pages/*`, atau `components/*`.
- **Cakupan uji matriks viewport:** `320px` · `375px` · `576px` · `768px` · `992px` · `1280px` · `1440px`.
- **Checklist pemeriksaan:**
  - [ ] Tidak ada horizontal overflow halaman (`document.documentElement.scrollWidth <= window.innerWidth`) di semua rute.
  - [ ] Sidebar expanded (`17rem`) dan collapsed (`4.75rem`) rapi di `>=992px`, tidak ada teks bocor atau flyout terpotong.
  - [ ] Mobile drawer full-height (`100dvh`), bisa di-scroll sampai `Logout`, backdrop penuh.
  - [ ] Semua tabel scroll horizontal mulus di `.table-responsive`; nominal `- Rp` dan tanggal tidak patah canggung.
  - [ ] Semua kartu stack rapi tanpa kepadatan sempit atau celah aneh.
  - [ ] Semua modal (termasuk `.kelola-dialog` di `pengajuan-surat.vue`) tidak keluar viewport & bisa discroll pada tinggi `600px` (simulasi keyboard virtual mobile).
  - [ ] Semua kontrol interaktif (termasuk `Muat Ulang`, `Edit`, `Hapus`, `Detail`, `Kelola`, toggle collapse, hamburger, `×`) memiliki tinggi/area sentuh **>= 44px**.
  - [ ] Footer 3-kolom dan kedua halaman login (`portal` & `admin`) proporsional di mobile.
  - [ ] Periksa ukuran gambar (`church-hero-placeholder.png`, `gkii-logo.png`) — pertimbangkan kompresi terpisah bila diizinkan pemilik aset.
- **Risiko:** Rendah.
- **Apakah menyentuh logic?** Tidak.
- **Cara verifikasi:** Uji DevTools Responsive Mode + perangkat nyata (atau emulator mobile) pada setiap rute kanonis di `docs/pages.json`.

---

## Tahap 12 — Accessibility Audit & Sign-off Final

- **File yang perlu diubah:** Perbaikan kecil ARIA/kontras/fokus hasil audit di file terkait.
- **Checklist pemeriksaan WCAG 2.1 AA:**
  - [ ] Semua pasangan teks/latar ≥ **4.5:1** (teks normal) dan ≥ **3:1** (teks besar & indikator UI/focus ring).
  - [ ] Semua halaman hanya memiliki **satu** `<main>` landmark (khususnya `/portal` dan `/portal/login`) dan hierarki heading logis (`h1` → `h2` → `h3`).
  - [ ] Semua input form memiliki `<label>` terlihat (`for`/`id` terhubung), bukan sekadar placeholder atau `visually-hidden` untuk kontrol penting.
  - [ ] Status selalu ditampilkan dengan **teks + warna** (bukan warna saja) dan varian warna berbeda untuk status sukses/warning/info/danger/neutral.
  - [ ] Semua menu, accordion, flyout rail, mobile drawer, dan modal 100% bisa dioperasikan keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) dengan **focus trap** + pengembalian fokus.
  - [ ] Pesan loading (`aria-busy`, `aria-live="polite"`), sukses (`role="status"`), dan error (`role="alert"`) diumumkan screen reader.
  - [ ] Seluruh animasi/transisi (termasuk `.activity-card` di `kegiatan.vue`, carousel `index.vue`, drawer, dan modal) berhenti/minim saat `prefers-reduced-motion: reduce`.
  - [ ] Checklist penerimaan di [`docs/design.md:438-455`](file:///C:/Users/ASUS/Documents/GKII-Jajar/docs/design.md#L438-L455) terpenuhi seluruhnya.
- **Risiko:** Rendah.
- **Apakah menyentuh logic?** Tidak.
- **Cara verifikasi:** Jalankan Lighthouse Accessibility & keyboard-only walkthrough pada `/`, `/profil-gereja`, `/kegiatan`, `/portal/login`, `/portal`, `/admin/dashboard`, `/admin/keuangan`, `/admin/persembahan`, `/admin/laporan-keuangan`, dan `/admin/pengajuan-surat`; jalankan ulang `npm test` & `npm run build` di `frontend/` dan `backend/`.

---

## Ringkasan Matriks Risiko & Dampak Logic

| Tahap | Fokus | Sentuh Logic? | Risiko | Syarat Lulus |
| --- | --- | --- | --- | --- |
| 1 | Design tokens & CSS global | Tidak | Sedang | `build` OK + `.btn-outline-gkii` & kontras OK |
| 2 | Admin shell & header | Tidak (opsional `clearNuxtData` logout) | Rendah | Canvas `#F4F4EE`, header sans-serif & kontras OK |
| 3 | Sidebar expanded & collapsed | Ringan (UI state) | Sedang | 13 rute utuh, ikon SVG, rail bebas bocor teks + flyout |
| 4 | Mobile drawer admin | Ringan (focus trap/DOM) | Sedang | Full-height scroll, `×`, `Escape`, focus trap |
| 5 | Dashboard admin | Minimal (`computed`, desimal, retry) | Rendah | Tepat 9 blok, tanpa dummy/status fiktif, desimal cocok |
| 6 | Halaman Keuangan | Minimal (focus trap, label edit) | Sedang | `npm test` 10/10, otomatis read-only, nowrap `- Rp` |
| 7 | Public header & footer | Minimal (drawer fokus) | Rendah–Sedang | Header ringan, footer 3 kolom GKII asli |
| 8 | Homepage publik | Minimal (tampil error API) | Sedang | Carousel/sinode/peta utuh, tanpa latar lime penuh |
| 9 | Login portal & admin | Tidak (`layout: 'auth'`) | Sedang | Split-screen + **Google OAuth utuh**, tanpa nested `<main>` |
| 10 | Halaman lainnya (10A–10D) | Minimal (retry, `Escape`, dead code) | Sedang | `npm test` 10/10 + `build` OK + CRUD smoke test |
| 11 | Responsive audit | Tidak | Rendah | 0 overflow di `320–1440px`, semua target ≥44px |
| 12 | Accessibility audit | Tidak | Rendah | AA kontras, keyboard/focus trap, reduced-motion |
