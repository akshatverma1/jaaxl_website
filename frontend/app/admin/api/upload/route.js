import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { handler, json } from '@/lib/admin/http';

export const dynamic = 'force-dynamic';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif' };

/** Image upload for projects → Vercel Blob in production, public/uploads locally. */
export const POST = handler(async (request) => {
  const file = (await request.formData()).get('file');
  if (!file || typeof file !== 'object') return json({ error: 'No file' }, 400);
  const ext = TYPES[file.type];
  if (!ext) return json({ error: 'Use a JPG, PNG, WebP, AVIF or GIF image' }, 400);
  if (file.size > 4 * 1024 * 1024) return json({ error: 'Image must be 4 MB or smaller' }, 400);
  const name = `projects/${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob');
    const blob = await put(name, buf, { access: 'public', contentType: file.type });
    return json({ url: blob.url });
  }
  if (process.env.VERCEL) {
    return json({ error: 'Image upload needs Vercel Blob (BLOB_READ_WRITE_TOKEN). Paste an image URL instead.' }, 503);
  }
  const dest = path.join(process.cwd(), 'public', 'uploads', name);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, buf);
  return json({ url: `/uploads/${name}` });
});
