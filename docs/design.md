# Design Direction GKII Jajar Solo

## Status Dokumen

Dokumen ini menjadi acuan perubahan tampilan untuk website GKII Jajar Solo.
Status: **FINAL — siap dipakai sebagai sumber prompt Stitch dan implementasi**.
Perubahan yang mengikuti dokumen ini hanya menyentuh visual, tata letak, dan
pengalaman penggunaan. Fitur, aturan bisnis, rute, hak akses, dan kontrak API
yang sudah berjalan tetap dipertahankan.

## Tujuan

Website harus terasa seperti rumah gereja yang hangat, terpercaya, dan mudah
digunakan. Area publik berfungsi sebagai pintu masuk informasi gereja. Portal
jemaat dan admin berfungsi sebagai alat kerja yang jelas, cepat, dan rapi.

Desain mengambil keputusan dari referensi yang dipilih:

1. **Palette brand**: ink black, warm paper, lime, olive, dan warm gold dengan
   kontras tinggi serta aksen yang terukur.
2. **Hero editorial**: foto full-bleed, overlay gelap, heading besar, dan CTA
   singkat yang mengutamakan satu pesan utama.
3. **Layout dokumentasi dan pelayanan**: whitespace luas, section bernomor,
   garis tipis, daftar layanan, dan collage dokumentasi.
4. **Tipografi video**: display serif yang berkarakter dipasangkan dengan
   sans-serif bersih untuk data, navigasi, dan kontrol.
5. **Header Cellora**: navigasi publik yang ringan, ringkas, dan tidak
   mengambil alih hero.
6. **Footer GKII**: footer identitas gereja yang kuat dengan kontak, tautan
   jelajah, dan aplikasi; struktur dipertahankan dari referensi GKII.
7. **Detail kegiatan charity**: halaman detail yang dimulai dari konteks,
   manfaat, dokumentasi, CTA, dan FAQ tanpa mengubah data kegiatan.
8. **Dashboard dark overview dan Bankio finance**: kepadatan informasi,
   grouping, dan hierarki angka dipakai sebagai inspirasi; bukan untuk
   menambah metrik, grafik, atau fitur baru.
9. **Plain sidebar**: navigasi bertingkat dengan parent module yang bisa
   dibuka/tutup dan mode rail saat sidebar diciutkan.
10. **Thrum login**: login split-screen dengan ilustrasi/visual di satu sisi
    dan form yang fokus di sisi lain.

Referensi dipakai untuk mengambil prinsip visual, bukan untuk menyalin aset,
copy, layout, atau identitas merek sumber.

## Batasan Produk

Kontak resmi belum dikonfirmasi. Tampilkan `—` untuk alamat, WhatsApp,
email, dan Instagram yang belum tersedia. Jangan memakai kontak contoh dari
Stitch. Tautan kontak dan peta hanya aktif setelah data resmi diisi.

Desain ulang tidak menambahkan modul baru dan tidak mengubah fungsi yang sudah
tersedia. Hal-hal berikut harus tetap sama:

- pengguna tetap dapat membaca informasi publik, profil gereja, kegiatan,
  jadwal pelayanan, dan informasi;
- jemaat tetap dapat masuk ke portal sesuai alur yang sudah ada;
- admin tetap dapat mengelola keluarga, jemaat, akun jemaat, kegiatan, jadwal
  pelayanan, riwayat pelayanan, kategori persembahan, persembahan, keuangan,
  informasi publik, pengajuan surat, dan laporan keuangan;
- persembahan tetap menjadi pemasukan otomatis di keuangan;
- validasi, pesan sukses, pesan error, status kosong, dan status loading tetap
  tersedia;
- endpoint API, nama field, autentikasi, dan hak akses tidak berubah hanya
  karena perubahan tampilan.

## Arsitektur Informasi yang Dipertahankan

### Area publik

```text
Beranda
├── Profil Gereja
├── Kegiatan
├── Jadwal Pelayanan
├── Informasi
├── Lokasi & Kontak
└── Portal Jemaat
```

Rute publik yang dipertahankan:

- `/`
- `/profil-gereja`
- `/kegiatan`
- `/jadwal-pelayanan`
- `/informasi`
- `/portal/login`
- `/portal`

### Area admin

```text
Dashboard
├── Keluarga
├── Jemaat
├── Akun Jemaat
├── Kegiatan
├── Jadwal Pelayanan
├── Riwayat Pelayanan
├── Kategori Persembahan
├── Persembahan
├── Keuangan
├── Informasi Publik
├── Pengajuan Surat
└── Laporan Keuangan
```

Rute admin tetap menggunakan prefix `/admin/` dan middleware admin yang sudah
ada. Sidebar menjadi alat navigasi utama di desktop dan dibuka sebagai drawer
di layar kecil.

## Arah Visual

### Karakter

- hangat dan manusiawi, bukan korporat dingin;
- rapi dan tenang, bukan penuh dekorasi;
- editorial pada judul dan narasi publik;
- fungsional dan padat informasi pada area admin;
- memiliki aksen gerejawi melalui warna dan simbol, tanpa menjadikan setiap
  bagian sebagai ornamen.

### Warna

Palette baru dimulai dari karakter ink black dan warm paper. Lime menjadi aksen
energi, olive menjadi warna pendukung, dan warm gold dipakai sangat terbatas.
Gunakan token warna sebagai sumber utama dan jangan membuat warna baru di setiap
halaman.

| Peran | Arah warna |
| --- | --- |
| Primary | Ink black atau dark olive untuk navigasi dan teks berkontras tinggi |
| Primary soft | Soft lime untuk latar highlight yang lembut |
| Accent | Lime untuk CTA, active state, dan penanda interaktif |
| Accent secondary | Warm gold untuk penanda penting dalam jumlah kecil |
| Surface | Warm paper untuk canvas publik dan white surface untuk panel |
| Text | Ink black untuk teks utama dan olive gelap untuk teks sekunder |
| Muted | Abu kebiruan untuk teks sekunder dan metadata |
| Danger | Merah terukur untuk hapus, penolakan, dan pengeluaran |
| Border | Abu hangat yang tipis dan tidak dominan |

Komposisi awal palette: 60% paper, 20% ink atau dark olive, 10% olive, 7% lime,
dan 3% warm gold. Lime tidak boleh memenuhi seluruh latar. Aksen harus membantu
pengguna mengetahui aksi atau informasi yang penting.

### Tipografi

- gunakan display serif berkarakter untuk hero, judul publik, kutipan, dan
  heading editorial;
- gunakan sans-serif bersih untuk navigasi, tabel, formulir, angka, dan label;
- heading harus memiliki hierarki yang jelas dan tidak terlalu banyak ukuran;
- teks isi memakai panjang baris yang nyaman dibaca;
- angka keuangan harus menonjol, konsisten, dan memakai format Rupiah yang
  sudah digunakan aplikasi.
- nama font final mengikuti referensi video setelah frame font yang jelas
  dikonfirmasi; jangan mengganti font operasional tanpa alasan visual yang jelas.

### Bentuk dan ruang

- gunakan radius kecil sampai sedang secara konsisten;
- gunakan border tipis sebagai pembatas utama;
- gunakan shadow ringan hanya untuk card yang perlu memiliki kedalaman;
- utamakan whitespace dan alignment daripada garis dekoratif;
- gunakan grid yang sama di seluruh halaman;
- semua kontrol interaktif memiliki tinggi minimum 44px;
- jangan membuat setiap section menjadi card terpisah jika hubungan informasinya
  lebih jelas dalam satu bidang konten.

## Pola Layout

### Layout publik

- header publik mengambil prinsip Cellora: logo kiri, navigasi utama ringkas di
  tengah, aksi utama di kanan, serta menu mobile; header tidak boleh menjadi
  panel berat atau menutupi isi hero;
- hero menggunakan foto full-bleed yang relevan dengan kehidupan gereja,
  overlay gelap untuk keterbacaan, satu pesan utama, dan maksimal dua CTA;
- gunakan ritme editorial: label kecil, heading serif, isi singkat, lalu aksi
  atau tautan lanjutan;
- gunakan section bernomor dan garis tipis pada blok narasi yang panjang;
- bagian Pelayanan memakai daftar bernomor yang ringkas dan mudah dipindai;
- bagian Dokumentasi memakai collage dari data Kegiatan yang sudah ada;
- footer mengambil struktur referensi GKII: blok identitas gereja dan kontak di
  kiri, tautan Jelajahi dalam kolom teratur, serta area aplikasi di kanan.
  Gunakan latar gelap yang tenang, garis pemisah tipis, dan tautan yang mudah
  dipindai. Jangan menambah tautan yang tidak ada di aplikasi.
- pada mobile, navigasi berubah menjadi menu drawer tanpa menghilangkan rute;
- gambar harus mendukung isi, bukan menjadi latar dekoratif yang mengganggu
  keterbacaan.

Hero tidak boleh memakai badge sponsor, statistik buatan, atau copy dari
referensi. Dokumentasi tidak boleh menjadi modul portofolio baru; gunakan data
Kegiatan existing.

### Layout portal jemaat

- prioritaskan tugas yang paling sering dilakukan jemaat;
- gunakan header sederhana dan area konten yang lapang;
- status, riwayat, dan informasi personal harus mudah dipindai;
- tampilkan empty state yang membantu pengguna memahami langkah berikutnya.

### Layout admin

- desktop menggunakan sidebar tetap dan header konteks;
- header menampilkan nama area, identitas admin, dan konteks halaman;
- konten memakai page header, aksi utama, ringkasan, lalu data utama;
- tabel dapat digeser horizontal di mobile;
- form tambah/edit menggunakan modal atau panel yang sudah menjadi pola aplikasi;
- sidebar desktop berubah menjadi drawer pada layar kecil;
- halaman tidak boleh kehilangan fungsi ketika sidebar ditutup.

#### Dashboard Admin

Dashboard hanya menampilkan data yang memang sudah tersedia dari aplikasi:

1. Total Keluarga
2. Total Jemaat
3. Jumlah Kegiatan
4. Jumlah Jadwal Pelayanan
5. Total Pemasukan
6. Total Pengeluaran
7. Saldo Saat Ini
8. Kegiatan Terbaru
9. Jadwal Pelayanan

Inspirasi dari dashboard dark overview hanya dipakai untuk grouping, kontras,
dan penempatan angka. Terapkan bahasa tipografi GKII dan permukaan warm paper;
jangan menyalin terminal-style, neon chart, atau panel dekoratif. Hapus dari
dashboard: Aktivitas Terbaru, Akses Cepat Modul, Ringkasan Modul Aktif, grafik
arus kas, daftar pengajuan surat, metrik buatan, nama orang buatan, angka
contoh, dan kartu tambahan.

#### Detail Kegiatan Publik

Halaman detail kegiatan memakai ritme referensi charity event:

- konteks kecil/label dan judul kegiatan yang kuat;
- metadata tanggal, waktu, lokasi, dan field existing lain dalam baris yang
  mudah dipindai;
- narasi atau deskripsi existing sebagai isi utama;
- dokumentasi memakai gambar existing bila tersedia, tanpa membuat galeri
  baru atau data foto fiktif;
- CTA kembali ke daftar atau aksi existing;
- FAQ hanya ditampilkan bila memang berasal dari data/fitur existing, bukan
  dibuat oleh desain.

Gunakan grid asimetris yang tenang, bukan template kartu charity generik.

#### Keuangan

Halaman Keuangan mengambil struktur overview Bankio: ringkasan pemasukan,
pengeluaran, dan saldo diletakkan paling awal; daftar transaksi menjadi fokus
utama berikutnya. Inspirasi kartu dan tabel hanya mengatur hierarki visual.

- jangan menambah analytics, investment, forecast, chart, atau kategori baru;
- pemasukan otomatis dari persembahan diberi marker sumber yang jelas;
- pengeluaran manual tetap punya aksi sesuai alur existing;
- nominal, tanggal, jenis, sumber, keterangan, filter, dan status yang sudah
  tersedia tetap dipertahankan;
- gunakan sans-serif untuk angka/tabel, serif hanya untuk judul section jika
  membantu hierarki.

#### Sidebar Admin

Sidebar desktop memiliki dua mode yang sama-sama fungsional:

- **expanded**: lebar penuh, logo/nama GKII, label menu, group heading, dan
  submenu yang dapat dibuka/tutup;
- **collapsed**: rail ikon yang lebih sempit, dengan tooltip atau label saat
  fokus/hover; submenu tidak boleh hilang secara diam-diam;
- menu aktif memakai aksen lime atau olive lembut dan indikator yang jelas;
- gunakan ikon outline yang konsisten, bukan emoji;
- state expanded/collapsed disimpan selama sesi bila pola aplikasi existing
  mendukungnya;
- mobile tetap memakai drawer dengan backdrop dan focus trap.

Referensi Plain hanya diambil untuk struktur parent-child, garis indentasi,
dan affordance chevron. Nama menu dan rute tetap milik aplikasi GKII.

#### Login Portal Jemaat

Gunakan prinsip split-screen dari referensi Thrum:

- sisi visual memakai aset gereja yang tersedia atau bidang warna editorial;
- sisi akses memiliki logo/konteks GKII, judul singkat, tombol Google OAuth
  existing, dan feedback existing;
- pertahankan alur Google OAuth, callback token, aktivasi email jemaat, dan
  pesan error yang sudah tersedia;
- jangan mengganti OAuth dengan email/password, atau menambah Apple login,
  pendaftaran, dan pemulihan akun;
- pada mobile, visual turun menjadi panel pendek atau disembunyikan secara
  aman sehingga form tetap menjadi fokus;
- error dan loading berada dekat form, bukan sebagai modal yang mengganggu.

### Pemetaan referensi ke halaman

| Referensi | Yang diambil | Yang tidak diambil | Target |
| --- | --- | --- | --- |
| Cellora | header tipis, nav ringkas, CTA kanan, hero tidak tertutup | logo, copy, statistik, aset moss | semua halaman publik |
| GKII footer | identitas, kontak, Jelajahi, aplikasi, latar gelap | tautan atau konten yang tidak ada di aplikasi | footer publik |
| Charity event | detail berurutan, metadata, manfaat, CTA, FAQ terukur | event baru, sponsor, statistik, RSVP baru | `/kegiatan` dan detailnya |
| Dark overview | grouping angka, kontras, toolbar ringkas | neon, chart, metrik SaaS, terminal look | dashboard admin |
| Bankio finance | ringkasan finansial dan tabel transaksi | investasi, forecast, chart baru, data contoh | keuangan dan laporan |
| Plain sidebar | parent-child menu, collapse rail, chevron, indentasi | nama menu, emoji, rute baru | admin shell |
| Thrum login | split visual/form, whitespace, fokus pada satu aksi | email/password baru, social login tambahan, copy, ilustrasi berlisensi | `/portal/login` |

## Pola Komponen

Komponen berikut harus memiliki tampilan dan perilaku yang konsisten di semua
modul:

- `BrandHeader` dan `AdminHeader`;
- `Sidebar` dan `MobileMenu`;
- `PageHeader` dengan label, judul, deskripsi, dan aksi;
- `SummaryCard` untuk angka ringkasan;
- `DataPanel` untuk tabel atau daftar;
- `FilterPanel` untuk rentang tanggal dan pencarian;
- `Button` dengan varian primary, outline, danger, dan ghost;
- `FormControl` dengan label, hint, invalid state, dan focus state;
- `Modal` untuk tambah/edit;
- `StatusBadge` untuk status pengajuan atau jenis transaksi;
- `EmptyState`, `LoadingState`, dan `ErrorState`;
- `Toast` atau alert untuk hasil aksi;
- `Footer` publik.

Komponen tersebut boleh dibuat bertahap, tetapi halaman baru harus memakai
pola yang sudah ada sebelum membuat variasi baru.

## Aturan Modul yang Harus Terlihat di UI

### Persembahan

- tampilkan total pemasukan dan ringkasan per kategori;
- tampilkan daftar tanggal, kategori, nominal, keterangan, dan aksi;
- form mendukung nominal Rupiah dengan desimal yang valid;
- pemasukan dari persembahan diberi penjelasan bahwa data masuk otomatis ke
  keuangan;
- edit dan hapus tetap berasal dari halaman Persembahan.

### Keuangan

- tampilkan transaksi pemasukan dan pengeluaran dalam satu daftar;
- pemasukan otomatis dari persembahan diberi penanda sumber;
- transaksi otomatis tidak boleh tampak seperti transaksi manual yang dapat
  diedit dari halaman Keuangan;
- form manual digunakan untuk pengeluaran sesuai alur yang sudah tersedia;
- jumlah, jenis, tanggal, sumber, dan keterangan tetap terlihat jelas.

### Laporan Keuangan

- tampilkan total pemasukan, total pengeluaran, dan saldo;
- sediakan filter tanggal yang sudah ada;
- tampilkan ringkasan persembahan per kategori;
- angka desimal tidak boleh dibulatkan secara visual jika datanya memiliki
  pecahan;
- hubungan antara ringkasan dan daftar transaksi harus mudah dipahami.

### Data jemaat dan keluarga

- gunakan tabel atau daftar yang mudah dicari dan dipindai;
- prioritaskan nama, identitas utama, status, dan aksi;
- detail panjang boleh dipindahkan ke halaman detail atau panel agar daftar
  tetap ringkas;
- aksi penting harus memiliki konfirmasi atau pesan hasil yang jelas.

### Kegiatan dan jadwal pelayanan

- tampilkan tanggal, judul/nama kegiatan, lokasi atau konteks, dan status
  secara konsisten;
- gunakan pola kartu pada tampilan publik dan pola tabel/form pada admin;
- jangan mengubah data atau alur pengelolaan yang sudah ada.

### Pengajuan surat dan riwayat pelayanan

- status harus terlihat tanpa membuka detail;
- gunakan warna status secukupnya dan selalu sertakan teks status;
- aksi perubahan status harus memiliki feedback berhasil atau gagal;
- data arsip tetap dapat dibedakan dari data aktif.

## State dan Aksesibilitas

Setiap halaman yang memuat data harus memiliki:

- loading state yang menyerupai bentuk konten;
- empty state dengan penjelasan dan aksi yang relevan;
- error state yang menjelaskan tindakan pemulihan;
- success feedback setelah create, update, atau delete;
- focus ring yang terlihat;
- label form yang nyata, bukan hanya placeholder;
- kontras warna yang cukup;
- dukungan keyboard untuk menu, modal, form, dan tabel;
- `prefers-reduced-motion` untuk pengguna yang meminta animasi dikurangi.

## Responsif

- desain dimulai dari struktur konten, bukan dari ukuran layar tertentu;
- desktop: sidebar dan grid multi-kolom;
- tablet: grid menyusut dan aksi tetap mudah dijangkau;
- mobile: sidebar menjadi drawer, card menumpuk, tabel dapat discroll, dan
  tombol aksi tidak boleh terlalu kecil;
- jangan menyembunyikan data penting hanya karena layar kecil;
- modal harus dapat discroll dan tidak keluar dari viewport.

## Motion

Motion digunakan untuk menjelaskan perubahan keadaan, bukan sebagai dekorasi.

- gunakan transisi singkat untuk drawer, modal, hover, dan feedback;
- hindari animasi berulang yang mengalihkan perhatian dari informasi;
- gunakan fade atau slide ringan pada section publik jika tidak mengganggu
  pembacaan;
- semua motion harus berhenti atau berkurang ketika `prefers-reduced-motion`
  aktif.

## Aturan Implementasi

1. Pertahankan rute, data, API, validasi, middleware, dan perilaku bisnis.
2. Ubah token dan komponen bersama sebelum mengubah banyak halaman satu per
   satu.
3. Prioritaskan konsistensi antarhalaman daripada menambahkan dekorasi baru.
4. Gunakan komponen yang sama untuk pola yang sama.
5. Setiap perubahan visual diperiksa pada desktop dan mobile.
6. Periksa loading, empty, error, success, focus, dan reduced-motion state.
7. Jangan memasukkan aset referensi berlisensi ke produk tanpa izin. Gunakan
   aset GKII atau aset dengan lisensi yang jelas.

## Urutan Penerapan

Perubahan tampilan dilakukan dalam urutan berikut:

1. token warna, tipografi, spacing, border, dan komponen dasar;
2. layout publik dan header/footer;
3. layout admin dan sidebar;
4. Dashboard Admin;
5. Persembahan dan Keuangan;
6. Laporan Keuangan;
7. data jemaat, keluarga, akun, dan pelayanan;
8. kegiatan, informasi publik, pengajuan surat, dan portal jemaat;
9. pemeriksaan responsif dan aksesibilitas seluruh rute.

Dashboard Admin, Persembahan, dan Laporan Keuangan menjadi tiga halaman uji
pertama. Ketiganya harus sudah menunjukkan bahasa visual yang sama sebelum pola
tersebut diterapkan ke halaman lainnya.

## Checklist Penerimaan Desain Final

Sebuah hasil desain dianggap sesuai hanya jika semua pernyataan ini benar:

- [ ] Rute, API, permission, validasi, dan perilaku bisnis tidak berubah.
- [ ] Tidak ada angka, nama, aktivitas, grafik, kartu, atau menu fiktif.
- [ ] Header publik memakai navigasi ringkas dan tidak menutupi hero.
- [ ] Footer memakai identitas, kontak, dan tautan GKII yang tersedia.
- [ ] Sidebar admin memiliki mode expanded, collapsed rail, dan mobile drawer.
- [ ] Dashboard hanya memuat sembilan kelompok data yang disepakati.
- [ ] Keuangan menampilkan ringkasan lalu transaksi existing tanpa analytics baru.
- [ ] Login portal tetap memakai autentikasi existing tanpa social login baru.
- [ ] Kegiatan memakai pola detail editorial dengan data existing saja.
- [ ] Loading, empty, error, success, focus, keyboard, dan reduced-motion state
      tetap tersedia.
- [ ] Layout diuji pada desktop, tablet, dan mobile.
- [ ] Aset referensi tidak disalin atau dimasukkan tanpa lisensi.

## Handoff ke Stitch dan Implementasi

Gunakan tiga berkas ini sebagai satu paket:

1. `design.md` untuk prinsip, batasan, dan keputusan visual;
2. `design-system.json` untuk token, komponen, dan aturan konsistensi;
3. `pages.json` untuk scope dan kebutuhan setiap halaman.

Di Stitch, generate atau redesign satu kelompok halaman pada satu waktu:

1. public header, hero, footer;
2. admin shell dan sidebar;
3. dashboard;
4. persembahan, keuangan, dan laporan keuangan;
5. kegiatan, informasi, portal login, dan halaman lain.

Setiap prompt Stitch harus menyebutkan: **visual-only redesign**, **preserve
existing data and features**, dan larangan membuat data atau modul baru.
