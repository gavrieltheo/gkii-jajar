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

function signedUploadUrl(url: string, bucket: string, path: string): string {
  return `${url}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${path.split('/').map(encodeURIComponent).join('/')}`;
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

export async function createSignedPdfUpload(idPermohonan: number): Promise<{ path: string; uploadUrl: string }> {
  const { url, key, bucket } = storageConfig();
  const path = `permohonan/${idPermohonan}/surat-${Date.now()}.pdf`;
  const response = await fetch(signedUploadUrl(url, bucket, path), {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'x-upsert': 'false'
    },
    body: '{}'
  });
  const payload = await response.json() as { url?: string };

  if (!response.ok || !payload.url) {
    throw new Error('URL unggah PDF belum dapat dibuat.');
  }

  return {
    path,
    uploadUrl: payload.url.startsWith('http') ? payload.url : `${url}/storage/v1${payload.url}`
  };
}

export async function ensurePdfSuratUploaded(path: string): Promise<void> {
  const { url, key, bucket } = storageConfig();
  const response = await fetch(objectUrl(url, bucket, path), {
    method: 'HEAD',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`
    }
  });

  const size = Number(response.headers.get('content-length') ?? 0);
  const contentType = response.headers.get('content-type') ?? '';
  if (!response.ok || !contentType.includes('application/pdf') || !size || size > 10 * 1024 * 1024) {
    throw new Error('PDF yang diunggah tidak ditemukan atau tidak memenuhi ketentuan.');
  }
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
