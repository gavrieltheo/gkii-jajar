import { Router } from 'express';
import { requireAdmin, requireJemaat } from '../../middleware/auth.middleware.js';
import { createPermohonan, getPermohonanSaya, getSemuaPermohonan, type StatusPermohonan, updateStatusPermohonan } from './surat-permohonan.service.js';

export const suratPermohonanRouter = Router();
const statuses: StatusPermohonan[] = ['DIAJUKAN', 'PERLU_PERBAIKAN', 'DIPROSES', 'SELESAI', 'DITOLAK'];
const optionalText = (value: unknown): string | null => typeof value === 'string' ? value.trim() || null : null;
suratPermohonanRouter.get('/saya', requireJemaat, async (request, response) => response.json({ data: await getPermohonanSaya(request.user!.idJemaat!) }));
suratPermohonanRouter.post('/', requireJemaat, async (request, response) => { const tujuan = optionalText(request.body?.tujuan); const tanggalDibutuhkan = optionalText(request.body?.tanggalDibutuhkan); if (!tujuan) return response.status(400).json({ message: 'Tujuan surat wajib diisi.' }); const data = await createPermohonan(request.user!.idJemaat!, tujuan, tanggalDibutuhkan, optionalText(request.body?.catatanPemohon)); return response.status(201).json({ data }); });
export const suratPermohonanAdminRouter = Router();
suratPermohonanAdminRouter.get('/', requireAdmin, async (_request, response) => response.json({ data: await getSemuaPermohonan() }));
suratPermohonanAdminRouter.put('/:id/status', requireAdmin, async (request, response) => { const id = Number(request.params.id); const status = request.body?.status; if (!Number.isInteger(id) || !statuses.includes(status)) return response.status(400).json({ message: 'Status atau ID permohonan tidak valid.' }); const data = await updateStatusPermohonan(id, status, optionalText(request.body?.catatanAdmin), optionalText(request.body?.dokumenUrl), request.admin!.id); return data ? response.json({ data }) : response.status(404).json({ message: 'Permohonan tidak ditemukan.' }); });
