import readXlsxFile from 'read-excel-file/node';
import { handler, json } from '@/lib/admin/http';
import { parseLeadRows, importLeads } from '@/lib/admin/leads';

export const dynamic = 'force-dynamic';

/** Minimal CSV parser (quoted fields, commas, newlines). */
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

export const POST = handler(async (request) => {
  const form = await request.formData();
  const files = form.getAll('files').filter((f) => typeof f === 'object' && f.size);
  const alreadyContacted = form.get('alreadyContacted') === 'true';
  if (!files.length) return json({ error: 'No files uploaded' }, 400);

  const parsed = [];
  const perFile = [];
  for (const file of files) {
    if (file.size > 5 * 1024 * 1024) return json({ error: `${file.name} is larger than 5 MB` }, 400);
    const buf = Buffer.from(await file.arrayBuffer());
    let rows;
    if (/\.csv$/i.test(file.name)) rows = parseCsv(buf.toString('utf8'));
    else if (/\.xlsx$/i.test(file.name)) rows = await readXlsxFile(buf);
    else return json({ error: `${file.name}: only .xlsx and .csv are supported` }, 400);
    const leads = parseLeadRows(rows, file.name);
    perFile.push({ file: file.name, leads: leads.length });
    parsed.push(...leads);
  }
  const result = await importLeads(parsed, { alreadyContacted });
  return json({ ...result, files: perFile });
});
