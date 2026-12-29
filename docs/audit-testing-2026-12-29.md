# Audit repo — 29 Desember 2026

## Ruang lingkup

Pemeriksaan kode frontend Nuxt/Vue dan backend Express/PostgreSQL, build kedua aplikasi, serta pengujian terisolasi formulir keuangan. Tidak menjalankan migrasi, mengubah data database, atau menguji login Google dan penyimpanan PDF secara langsung. Kedua temuan di bawah telah diperbaiki; uraian temuan mencatat kondisi sebelum perbaikan.

## Perbaikan

- Form nominal menerima tipe `string | number`, menormalisasi nilai untuk validasi, dan mengirim nominal sebagai string ke API. Nilai kosong, nol, negatif, dan lebih dari dua desimal tetap ditolak. Test mencakup tambah dan edit.
- Query perubahan status kini mensyaratkan status asal `DIAJUKAN`, `PERLU_PERBAIKAN`, atau `DIPROSES` dan `diarsipkan_at IS NULL` dalam satu UPDATE. Penolakan tidak mengubah data ataupun menambahkan riwayat.
- Kontrak `PUT /api/admin/surat-permohonan/:id/status`: status tujuan dan payload tetap sama. Surat terminal/arsip tidak lagi memenuhi syarat; handler tetap memakai respons 404 yang sudah ada saat service mengembalikan null. Tidak ada perubahan autentikasi maupun bentuk respons sukses.
- `npm test` kini tersedia di kedua direktori aplikasi.

## Temuan

### P1 — Nominal yang diketik ditolak pada Persembahan dan Keuangan

Lokasi: `frontend/app/pages/admin/persembahan.vue:106` dan `frontend/app/pages/admin/keuangan.vue:47`.

Input menggunakan `v-model` pada `type="number"`. Directive Vue mengubah nilai menjadi number, sedangkan `validasiField` mengubah setiap nilai non-string menjadi string kosong. Akibatnya angka valid seperti `10000.50` ditolak. Penambahan transaksi dan pengeditan nominal terhambat. Nilai string yang berasal dari data tersimpan masih lolos sebelum pengguna mengetik ulang.

Reproduksi: buka Tambah Persembahan atau Tambah Transaksi, isi seluruh field wajib, ketik nominal positif, lalu simpan. Validasi nominal gagal meskipun input valid.

Bukti: test menjalankan setup asli kedua halaman dengan IO Nuxt diganti stub dan menggunakan directive `vModelText` asli Vue. Enam skenario menghasilkan empat lulus dan dua gagal, masing-masing pada nominal positif yang diketik. Ini pengujian terisolasi, bukan E2E browser.

Saran: samakan representasi nominal antara input, tipe form, validasi, dan serialisasi request. Perbarui juga pemanggilan `.trim()` pada `form.nominal`/`form.jumlah`, bukan hanya validasinya.

### P2 — Status terminal surat dapat dibuka kembali dan arsip dapat menjadi aktif

Lokasi: `backend/src/modules/surat-permohonan/surat-permohonan.service.ts:102`.

`tindakLanjutiPermohonan` hanya membatasi `status <> 'SELESAI'`. Maka `DITOLAK` dan `DIBATALKAN` tetap memenuhi syarat untuk diubah ke `DIPROSES` atau `PERLU_PERBAIKAN`. Tidak ada pengecekan `diarsipkan_at`, sehingga surat arsip juga dapat berubah ke status aktif tanpa keluar dari arsip. UI hanya menampilkan tombol Kelola pada tiga status aktif; backend tidak menegakkan batas yang sama. Request admin yang tertunda dari tab lama dapat memicu inkonsistensi ini.

Bukti: pemeriksaan query service, handler perubahan status, migrasi status/arsip, dan kondisi tombol Kelola frontend. Belum direproduksi terhadap database atau HTTP API.

Saran: batasi perubahan ke status asal yang masih aktif dan belum diarsipkan secara atomik di query UPDATE; tangani konflik status secara eksplisit.

## Pengujian yang dapat diulang

Hasil build: `npm run build` backend lulus; `npm run build` frontend lulus setelah dijalankan di luar sandbox. Percobaan frontend dalam sandbox gagal dengan `spawn EPERM` saat esbuild membuat proses; itu hambatan lingkungan pengujian, bukan kegagalan kompilasi kode. Build Nuxt ini tidak membuktikan seluruh tipe frontend atau seluruh alur runtime benar.

Jalankan dari masing-masing direktori `frontend` dan `backend` menggunakan Node.js v22.23.4 atau versi yang kompatibel dengan `stripTypeScriptTypes` dan `node:sqlite`:

```sh
npm test
```

Hasil setelah perbaikan: **10/10 test frontend lulus**, termasuk dua reproduksi yang sebelumnya gagal; **37/37 test backend lulus**.

Test frontend memakai Vue asli dan stub IO Nuxt/API. Test backend menjalankan SQL UPDATE/INSERT dan transaksi dari service pada SQLite in-memory, dengan query baca khusus PostgreSQL diganti stub. Matriks menguji enam status asal, dua kondisi arsip, dan tiga tindakan, ditambah tindakan tertunda setelah penolakan. Ini membuktikan batas perubahan status dan pencatatan riwayat dalam harness lokal, bukan integrasi PostgreSQL, konkurensi database produksi, atau HTTP/E2E.

Dokumen `backend/docs/black-box-testing.md` tetap merupakan catatan pengujian terdahulu, bukan hasil pengujian live pada sesi ini.

## Sinkronisasi persembahan dan kas

Setiap `POST /api/persembahan` sekarang membuat satu transaksi `PEMASUKAN` terkait dalam transaksi database yang sama. `PUT` memperbarui transaksi tersebut, dan `DELETE` menghapus transaksi otomatis sebelum menghapus persembahan. Migrasi `010_sinkronkan_pemasukan_persembahan.sql` mengisi transaksi pemasukan yang belum ada untuk data lama.

Halaman Persembahan menampilkan total pemasukan dan total per kategori. Halaman Keuangan menampilkan pemasukan otomatis sebagai baca-saja dan menyediakan form pengeluaran. Laporan tetap menggunakan tabel `keuangan` sebagai buku kas utama, sehingga saldo dihitung dari pemasukan otomatis dikurangi pengeluaran.

Test tambahan `backend/tests/persembahan-sync.test.mjs` mencakup create, update kategori/nominal, dan delete beserta transaksi kas terkait.
