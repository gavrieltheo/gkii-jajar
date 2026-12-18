import { env } from '../../config/env.js';

const PDF_SIGNATURE = Buffer.from('%PDF-');

function storageConfig(): { url: string; key: string; bucket: string } {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
    throw new Error('Penyimpanan surat belum dikonfigurasi.');
  }

  return {
    url: env.supabaseUrl.replace(/\/$/, ''),
    key: env.supabaseServiceRoleKey,
    bucket: env.supabaseStorageBucket
  };
}

function objectUrl(url: string, bucket: string, path: string): string {
  return `${url}/storage/v1/object/${encodeURIComponent(bucket)}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

function ensurePdf(file: Buffer): void {
  if (!file.length || !file.subarray(0, PDF_SIGNATURE.length).equals(PDF_SIGNATURE)) {
    throw new Error('Berkas harus berupa PDF yang valid.');
  }
}

export async function uploadPdfSurat(idPermohonan: number, file: Buffer): Promise<string> {
  ensurePdf(file);

  const { url, key, bucket } = storageConfig();
  const path = `permohonan/${idPermohonan}/surat-${Date.now()}.pdf`;
  const response = await fetch(objectUrl(url, bucket, path), {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/pdf',
      'x-upsert': 'false'
    },
    body: file
  });

  if (!response.ok) {
    throw new Error('PDF belum dapat disimpan ke penyimpanan surat.');
  }

  return path;
}

export async function createPdfDownloadUrl(path: string): Promise<string> {
  const { url, key, bucket } = storageConfig();
  const response = await fetch(`${url}/storage/v1/object/sign/${encodeURIComponent(bucket)}/${path.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ expiresIn: 300, download: true })
  });

  const payload = await response.json() as { signedURL?: string; error?: string };
  if (!response.ok || !payload.signedURL) {
    throw new Error('Tautan unduhan surat belum dapat dibuat.');
  }

  return payload.signedURL.startsWith('http') ? payload.signedURL : `${url}/storage/v1${payload.signedURL}`;
}
