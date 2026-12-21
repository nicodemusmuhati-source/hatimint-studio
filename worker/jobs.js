// Keeps one client request, with its files, so that the button in the email can open it in the CV maker.
// Only signed-in pages can read it. Each request has its own store and deletes itself after 30 days.
import { DurableObject } from 'cloudflare:workers';
const CHUNK = 1024 * 1024, KEEP = 30 * 864e5;
export class Jobs extends DurableObject {
  async save(info, files) {
    const s = this.ctx.storage, list = [];
    for (const [i, f] of files.entries()) {
      const b = new Uint8Array(f.content), n = Math.ceil(b.length / CHUNK);
      for (let k = 0; k < n; k++) await s.put(`f${i}:${k}`, b.slice(k * CHUNK, (k + 1) * CHUNK));
      list.push({ name: f.filename, type: f.type, size: b.length, parts: n, role: f.role || '' });
    }
    await s.put('info', { ...info, files: list, at: Date.now() });
    await s.setAlarm(Date.now() + KEEP);
  }
  async info() { return (await this.ctx.storage.get('info')) || null }
  async file(i) {
    const s = this.ctx.storage, f = ((await s.get('info')) || { files: [] }).files[i]; if (!f) return null;
    const b = new Uint8Array(f.size); for (let k = 0; k < f.parts; k++) b.set(await s.get(`f${i}:${k}`), k * CHUNK);
    return { name: f.name, type: f.type, body: b };
  }
  async wipe() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll() }
  async alarm() { await this.wipe() }
}
export const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
export const job = (env, id) => env.JOBS.get(env.JOBS.idFromName(id));
const head = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff' };
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...head, 'content-type': 'application/json' } });
// /careers/cv-maker/job/<id> and /careers/cv-maker/job/<id>/<file number>. Called only after the sign-in check.
export async function open(req, env, url) {
  const m = url.pathname.match(/^\/careers\/cv-maker\/job\/([0-9a-f]{32})(?:\/(\d))?$/); if (!m || !env.JOBS) return json(404, { error: 'gone' });
  const j = job(env, m[1]);
  if (req.method === 'DELETE') { if (req.headers.get('origin') !== url.origin) return json(403, { error: 'Not allowed.' }); await j.wipe(); return json(200, { ok: true }) }
  if (req.method !== 'GET') return json(405, { error: 'Not allowed.' });
  if (!m[2]) { const i = await j.info(); return i ? json(200, i) : json(404, { error: 'gone' }) }
  const f = await j.file(Number(m[2])); if (!f) return json(404, { error: 'gone' });
  return new Response(f.body, { headers: { ...head, 'content-type': f.type, 'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(f.name)}`, 'content-security-policy': "default-src 'none'; sandbox" } });
}
