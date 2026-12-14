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
- Pendaftaran mandiri tidak tersedia. Admin membuat atau mengaktifkan akun
  jemaat agar seseorang tidak dapat mengklaim data jemaat lain.

## Resource dan status

`surat_permohonan` menyimpan `idJemaat`, `jenisSurat`, `tujuan`,
`tanggalDibutuhkan`, `catatanPemohon`, `status`, `catatanAdmin`, dan tautan
dokumen bila surat sudah selesai.

Status yang valid: `DIAJUKAN`, `PERLU_PERBAIKAN`, `DIPROSES`, `SELESAI`,
`DITOLAK`.

## Endpoint yang direncanakan

| Endpoint | Akses | Kegunaan |
| --- | --- | --- |
| `POST /api/auth/login` | Admin/Jemaat | Menghasilkan token dengan peran pengguna. |
| `POST /api/jemaat/:id/akun` | Admin | Membuat akun jemaat dengan password sementara. |
| `PUT /api/jemaat/:id/akun/password` | Admin | Mereset password akun jemaat. |
| `GET /api/surat-permohonan/saya` | Jemaat | Daftar permohonan milik pemohon. |
| `POST /api/surat-permohonan` | Jemaat | Mengajukan surat keterangan jemaat. |
| `DELETE /api/surat-permohonan/:id` | Jemaat | Membatalkan permohonan yang masih diajukan. |
| `GET /api/admin/surat-permohonan` | Admin | Semua permohonan untuk ditindaklanjuti. |
| `PUT /api/admin/surat-permohonan/:id/status` | Admin | Ubah status, catatan admin, dan tautan dokumen. |

Kesalahan yang penting: `401` token hilang/tidak valid, `403` peran tidak
berhak atau mencoba membuka milik orang lain, `400` data/status tidak valid,
dan `404` permohonan tidak ditemukan.
