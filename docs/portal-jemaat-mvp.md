# Kontrak MVP Portal Jemaat

## Tujuan

Jemaat yang telah diaktifkan admin dapat mengajukan **Surat Keterangan Jemaat**
untuk keperluan yang dijelaskan saat mengajukan. Admin meninjau permohonan dan
menetapkan statusnya; penerbitan PDF dapat ditambahkan setelah format surat
gereja disetujui.

## Akses

- Akun `ADMIN` dapat melihat seluruh permohonan dan mengubah statusnya.
- Akun `JEMAAT` ditautkan ke tepat satu data `jemaat`; ia hanya dapat melihat,
  membuat, dan membatalkan permohonannya sendiri selama masih `DIAJUKAN`.
- Pendaftaran mandiri tidak tersedia. Admin mengaktifkan **email Google** pada
  data jemaat agar seseorang tidak dapat mengklaim data jemaat lain.
- Jemaat masuk dengan Google OpenID Connect. Server hanya menerbitkan sesi bila
  email Google sudah aktif, terverifikasi oleh Google, dan cocok dengan data
  jemaat yang diaktifkan admin. Password jemaat tidak dipakai.

## Resource dan status

`surat_permohonan` menyimpan `idJemaat`, `jenisSurat`, `tujuan`,
`tanggalDibutuhkan`, `catatanPemohon`, `status`, `catatanAdmin`, dan tautan
dokumen bila surat sudah selesai.

Status yang valid: `DIAJUKAN`, `PERLU_PERBAIKAN`, `DIPROSES`, `SELESAI`,
`DITOLAK`.

## Endpoint yang direncanakan

| Endpoint | Akses | Kegunaan |
| --- | --- | --- |
| `POST /api/auth/login` | Admin | Menghasilkan token admin berbasis email/password. |
| `GET /api/auth/google` | Publik | Memulai Google authorization-code flow untuk Portal Jemaat. |
| `GET /api/auth/google/callback` | Google | Memverifikasi `state`, menukar authorization code, lalu mengarahkan kembali ke Portal Jemaat. |
| `POST /api/jemaat/:id/akun` | Admin | Mengaktifkan email Google untuk satu data jemaat. |
| `GET /api/surat-permohonan/saya` | Jemaat | Daftar permohonan milik pemohon. |
| `POST /api/surat-permohonan` | Jemaat | Mengajukan surat keterangan jemaat. |
| `DELETE /api/surat-permohonan/:id` | Jemaat | Membatalkan permohonan yang masih diajukan. |
| `GET /api/admin/surat-permohonan` | Admin | Semua permohonan untuk ditindaklanjuti. |
| `GET /api/admin/surat-permohonan/:id/dokumen` | Admin | Membuat tautan unduh PDF surat final yang berlaku sementara. Hanya tersedia untuk surat selesai. |
| `PUT /api/admin/surat-permohonan/:id/status` | Admin | Ubah status dan catatan admin. |
| `POST /api/admin/surat-permohonan/:id/dokumen/upload-url` | Admin | Membuat URL unggah PDF sekali pakai yang berlaku sementara untuk path surat tersebut. |
| `PUT /api/admin/surat-permohonan/:id/dokumen` | Admin | Memverifikasi PDF yang sudah diunggah ke Storage, menyimpan nomor surat, lalu menyelesaikan permohonan. |

Kesalahan yang penting: `401` token hilang/tidak valid, `403` peran tidak
berhak atau mencoba membuka milik orang lain, `400` data/status tidak valid,
dan `404` permohonan tidak ditemukan.

## Konfigurasi Google OAuth

Backend memerlukan `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, dan
`GOOGLE_REDIRECT_URI`. Redirect URI harus persis sama dengan yang didaftarkan
di Google Cloud, misalnya
`https://gkii-jajar-sable.vercel.app/api/auth/google/callback`.
Untuk lokal gunakan callback lokal yang sesuai. Nilai rahasia tidak boleh
disimpan dalam Git atau disalin ke frontend.
