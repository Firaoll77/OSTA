const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = (process.env.SUPABASE_BUCKET || 'osta-documents').trim();
  return { url, key, bucket, configured: Boolean(url && key && bucket) };
}

function sanitizeFilename(name) {
  const base = path.basename(String(name || 'file'));
  return base.replace(/[^a-zA-Z0-9._\-]/g, '_').slice(0, 120) || 'file';
}

function getFetch() {
  return global.fetch || require('node-fetch');
}

/**
 * Uploads a file buffer to Supabase Storage when configured,
 * otherwise writes it to the local uploads directory as a fallback.
 */
async function uploadFile({ buffer, originalname, mimeType, folder = 'documents' }) {
  const safeName = sanitizeFilename(originalname);
  const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}`;
  const config = getSupabaseConfig();

  if (config.configured) {
    const objectKey = `${folder}/${uniqueName}`;
    const endpoint = `${config.url}/storage/v1/object/${encodeURIComponent(config.bucket)}/${objectKey}`;
    const fetchFn = getFetch();

    const res = await fetchFn(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.key}`,
        apikey: config.key,
        'Content-Type': mimeType || 'application/octet-stream',
        'x-upsert': 'false',
      },
      body: buffer,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Supabase upload failed (${res.status}): ${errText}`);
    }

    return {
      storagePath: objectKey,
      storageProvider: 'supabase',
    };
  }

  // Fallback: local disk storage
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const localPath = path.join(UPLOAD_DIR, uniqueName);
  await fs.promises.writeFile(localPath, buffer);
  return {
    storagePath: path.relative(process.cwd(), localPath),
    storageProvider: 'local',
  };
}

/**
 * Downloads a stored file buffer from Supabase Storage or local disk.
 */
async function downloadFile({ storagePath, storageProvider }) {
  const provider = storageProvider || 'local';

  if (provider === 'supabase') {
    const config = getSupabaseConfig();
    if (!config.configured) {
      throw new Error('Supabase storage is not configured on the server.');
    }

    const endpoint = `${config.url}/storage/v1/object/${encodeURIComponent(config.bucket)}/${storagePath}`;
    const fetchFn = getFetch();
    const res = await fetchFn(endpoint, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${config.key}`,
        apikey: config.key,
      },
    });

    if (!res.ok) {
      if (res.status === 404) return null;
      const errText = await res.text().catch(() => '');
      throw new Error(`Supabase download failed (${res.status}): ${errText}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  // Local disk fallback
  const filePath = path.join(process.cwd(), storagePath);
  if (!fs.existsSync(filePath)) return null;
  return await fs.promises.readFile(filePath);
}

module.exports = {
  getSupabaseConfig,
  sanitizeFilename,
  uploadFile,
  downloadFile,
};
