import { Router } from 'express';
import { requireAdmin, requireJemaat } from '../../middleware/auth.middleware.js';
import { createPdfDownloadUrl, createSignedPdfUpload, ensurePdfSuratUploaded } from './surat-storage.service.js';
import { arsipkanPermohonan, batalkanPermohonan, createPermohonan, getDokumenPathUntukAdmin, getDokumenPathUntukJemaat, getPermohonanSaya, getSemuaPermohonan, permohonanSiapDiunggah, revisiPermohonan, selesaikanPermohonanDenganDokumen, tindakLanjutiPermohonan, ubahNomorSurat, type StatusPermohonan } from './surat-permohonan.service.js';

export const suratPermohonanRouter = Router();
const statuses: StatusPermohonan[] = ['DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES', 'SELESAI', 'DITOLAK'];
const optionalText = (value: unknown): string | null => typeof value === 'string' ? value.trim() || null : null;
suratPermohonanRouter.get('/saya', requireJemaat, async (request, response) => response.json({ data: await getPermohonanSaya(request.user!.idJemaat!) }));
suratPermohonanRouter.post('/', requireJemaat, async (request, response) => { const tujuan = optionalText(request.body?.tujuan); const tanggalDibutuhkan = optionalText(request.body?.tanggalDibutuhkan); if (!tujuan) return response.status(400).json({ message: 'Tujuan surat wajib diisi.' }); const data = await createPermohonan(request.user!.idJemaat!, request.user!.id, tujuan, tanggalDibutuhkan, optionalText(request.body?.catatanPemohon)); return response.status(201).json({ data }); });
suratPermohonanRouter.put('/:id', requireJemaat, async (request, response) => { const id = Number(request.params.id); const tujuan = optionalText(request.body?.tujuan); if (!Number.isInteger(id) || !tujuan) return response.status(400).json({ message: 'ID dan tujuan surat wajib valid.' }); const data = await revisiPermohonan(id, request.user!.idJemaat!, request.user!.id, tujuan, optionalText(request.body?.tanggalDibutuhkan), optionalText(request.body?.catatanPemohon)); return data ? response.json({ data }) : response.status(409).json({ message: 'Hanya permohonan yang perlu perbaikan yang dapat dikirim ulang.' }); });
suratPermohonanRouter.get('/:id/dokumen', requireJemaat, async (request, response) => { const id = Number(request.params.id); if (!Number.isInteger(id)) return response.status(400).json({ message: 'ID permohonan tidak valid.' }); const path = await getDokumenPathUntukJemaat(id, request.user!.idJemaat!); if (!path) return response.status(404).json({ message: 'Dokumen belum tersedia.' }); return response.json({ data: { url: await createPdfDownloadUrl(path) } }); });
export const suratPermohonanAdminRouter = Router();
suratPermohonanAdminRouter.get('/', requireAdmin, async (_request, response) => response.json({ data: await getSemuaPermohonan() }));
suratPermohonanAdminRouter.get('/:id/dokumen', requireAdmin, async (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id)) return response.status(400).json({ message: 'ID permohonan tidak valid.' });
  const path = await getDokumenPathUntukAdmin(id);
  if (!path) return response.status(404).json({ message: 'Dokumen PDF belum tersedia untuk permohonan ini.' });
  return response.json({ data: { url: await createPdfDownloadUrl(path) } });
});
suratPermohonanAdminRouter.put('/:id/status', requireAdmin, async (request, response) => { const id = Number(request.params.id); const status = request.body?.status; const catatanAdmin = optionalText(request.body?.catatanAdmin); if (!Number.isInteger(id) || !['PERLU_PERBAIKAN', 'DIPROSES', 'DITOLAK'].includes(status)) return response.status(400).json({ message: 'Status tindakan tidak valid.' }); if ((status === 'PERLU_PERBAIKAN' || status === 'DITOLAK') && !catatanAdmin) return response.status(400).json({ message: 'Catatan admin wajib diisi untuk tindakan ini.' }); const data = await tindakLanjutiPermohonan(id, status, catatanAdmin, request.admin!.id); return data ? response.json({ data }) : response.status(404).json({ message: 'Permohonan tidak ditemukan atau sudah selesai.' }); });
suratPermohonanAdminRouter.post('/:id/dokumen/upload-url', requireAdmin, async (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id)) return response.status(400).json({ message: 'ID permohonan tidak valid.' });
  if (!await permohonanSiapDiunggah(id)) return response.status(409).json({ message: 'Dokumen hanya dapat diunggah saat permohonan sedang diproses.' });
  try {
    return response.json({ data: await createSignedPdfUpload(id) });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'URL unggah PDF belum dapat dibuat.';
    return response.status(400).json({ message });
  }
});
suratPermohonanAdminRouter.put('/:id/dokumen', requireAdmin, async (request, response) => {
  const id = Number(request.params.id);
  const nomorSurat = optionalText(request.body?.nomorSurat);
  const dokumenPath = optionalText(request.body?.dokumenPath);
  if (!Number.isInteger(id) || !dokumenPath || !dokumenPath.startsWith(`permohonan/${id}/surat-`) || !dokumenPath.endsWith('.pdf')) return response.status(400).json({ message: 'Data dokumen PDF tidak valid.' });
  if (!nomorSurat || nomorSurat.length > 100) return response.status(400).json({ message: 'Nomor surat wajib diisi dan maksimal 100 karakter.' });
  try {
    await ensurePdfSuratUploaded(dokumenPath);
    const data = await selesaikanPermohonanDenganDokumen(id, dokumenPath, nomorSurat, request.admin!.id);
    return data ? response.json({ data }) : response.status(409).json({ message: 'Dokumen hanya dapat diselesaikan saat permohonan sedang diproses.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Dokumen belum dapat diselesaikan.';
    return response.status(/duplicate key/i.test(message) ? 409 : 400).json({ message: /duplicate key/i.test(message) ? 'Nomor surat sudah digunakan.' : message });
  }
});
suratPermohonanAdminRouter.put('/:id/nomor-surat', requireAdmin, async (request, response) => { const id = Number(request.params.id); const nomorSurat = optionalText(request.body?.nomorSurat); if (!Number.isInteger(id) || !nomorSurat || nomorSurat.length > 100) return response.status(400).json({ message: 'Nomor surat wajib diisi dan maksimal 100 karakter.' }); try { const data = await ubahNomorSurat(id, nomorSurat, request.admin!.id); return data ? response.json({ data }) : response.status(409).json({ message: 'Nomor surat hanya dapat diubah pada surat yang sudah selesai.' }); } catch (error) { const message = error instanceof Error ? error.message : 'Nomor surat belum dapat disimpan.'; return response.status(/duplicate key/i.test(message) ? 409 : 400).json({ message: /duplicate key/i.test(message) ? 'Nomor surat sudah digunakan.' : message }); } });
suratPermohonanAdminRouter.put('/:id/batalkan', requireAdmin, async (request, response) => { const id = Number(request.params.id); const catatanAdmin = optionalText(request.body?.catatanAdmin); if (!Number.isInteger(id) || !catatanAdmin) return response.status(400).json({ message: 'Alasan pembatalan wajib diisi.' }); const data = await batalkanPermohonan(id, catatanAdmin, request.admin!.id); return data ? response.json({ data }) : response.status(409).json({ message: 'Permohonan tidak dapat dibatalkan.' }); });
suratPermohonanAdminRouter.put('/:id/arsipkan', requireAdmin, async (request, response) => { const id = Number(request.params.id); if (!Number.isInteger(id)) return response.status(400).json({ message: 'ID permohonan tidak valid.' }); const data = await arsipkanPermohonan(id, request.admin!.id); return data ? response.json({ data }) : response.status(409).json({ message: 'Hanya surat selesai, ditolak, atau dibatalkan yang dapat diarsipkan.' }); });
