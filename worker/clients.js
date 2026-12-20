// The client library of the CV maker: every CV, with earlier versions, until HatiMint deletes it. Called only after the sign-in check.
import { DurableObject } from 'cloudflare:workers';
const KEEP = 20, GAP = 20 * 60e3, MAX = 1.9e6;
export class Clients extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS cv (id TEXT PRIMARY KEY, name TEXT, role TEXT, email TEXT, phone TEXT, job TEXT, made INTEGER, at INTEGER, ver INTEGER, data TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS old (id TEXT, ver INTEGER, at INTEGER, data TEXT, PRIMARY KEY (id, ver))');
  }
  list() { return this.sql.exec("SELECT id, name, role, email, phone, job, made, at, ver, json_extract(data, '$.only') AS only FROM cv ORDER BY at DESC").toArray() }
  get(id) { return this.sql.exec('SELECT ver, at, data FROM cv WHERE id = ?', id).toArray()[0] || null }
  put(id, base, d, data) {
    const now = Date.now(), was = this.get(id), s = k => String(d[k] || '').slice(0, 200), ver = was ? was.ver + 1 : 1;
    if (was && was.data === data) return { ver: was.ver, at: was.at };
    if (was) {
      // Keep the version being replaced, at most one every 20 minutes, and always when another device had changed it.
      const last = this.sql.exec('SELECT MAX(at) AS at FROM old WHERE id = ?', id).toArray()[0].at || 0;
      if (now - last > GAP || base !== was.ver) {
        this.sql.exec('INSERT OR REPLACE INTO old VALUES (?, ?, ?, ?)', id, was.ver, now, was.data);
        this.sql.exec('DELETE FROM old WHERE id = ? AND ver NOT IN (SELECT ver FROM old WHERE id = ? ORDER BY ver DESC LIMIT ?)', id, id, KEEP);
      }
    }
    this.sql.exec('INSERT INTO cv VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name, role = excluded.role, email = excluded.email, phone = excluded.phone, job = excluded.job, at = excluded.at, ver = excluded.ver, data = excluded.data',
      id, s('name'), s('role'), s('email'), s('phone'), s('job'), now, now, ver, data);
    return { ver, at: now };
  }
  // The letters already written, so that no two clients receive the same one.
  letters() { return this.sql.exec("SELECT id, name, json_extract(data, '$.letter.org') AS org, json_extract(data, '$.letter.shape') AS shape, substr(json_extract(data, '$.letter.body'), 1, 6000) AS body FROM cv WHERE length(json_extract(data, '$.letter.body')) > 200 ORDER BY at DESC LIMIT 60").toArray() }
  versions(id) { return this.sql.exec('SELECT ver, at FROM old WHERE id = ? ORDER BY ver DESC', id).toArray() }
  version(id, ver) { return this.sql.exec('SELECT data FROM old WHERE id = ? AND ver = ?', id, ver).toArray()[0] || null }
  remove(id) { this.sql.exec('DELETE FROM old WHERE id = ?', id); this.sql.exec('DELETE FROM cv WHERE id = ?', id) }
}
const reply = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff' } });
// /careers/cv-maker/clients, /clients/<id>, /clients/<id>/versions and /clients/<id>/versions/<number>
export async function clients(req, env, url) {
  if (url.pathname === '/careers/cv-maker/clients/letters' && req.method === 'GET' && env.CLIENTS) return reply(200, await env.CLIENTS.get(env.CLIENTS.idFromName('main')).letters());
  const m = url.pathname.match(/^\/careers\/cv-maker\/clients(?:\/([\w-]{1,40})(\/versions(?:\/(\d{1,9}))?)?)?$/); if (!m || !env.CLIENTS) return reply(404, { error: 'gone' });
  const db = env.CLIENTS.get(env.CLIENTS.idFromName('main')), id = m[1];
  if (req.method !== 'GET' && req.headers.get('origin') !== url.origin) return reply(403, { error: 'Not allowed.' });
  if (!id) return req.method === 'GET' ? reply(200, await db.list()) : reply(405, { error: 'Not allowed.' });
  if (m[3]) { const v = await db.version(id, Number(m[3])); return v ? reply(200, v.data) : reply(404, { error: 'gone' }) }
  if (m[2]) return reply(200, await db.versions(id));
  if (req.method === 'GET') { const c = await db.get(id); return c ? reply(200, `{"ver":${c.ver},"at":${c.at},"data":${c.data}}`) : reply(404, { error: 'gone' }) }
  if (req.method === 'DELETE') { await db.remove(id); return reply(200, { ok: true }) }
  if (req.method !== 'PUT') return reply(405, { error: 'Not allowed.' });
  const t = await req.text(); if (new TextEncoder().encode(t).length > MAX) return reply(413, { error: 'too big' });
  let d; try { d = JSON.parse(t) } catch { } if (!d || typeof d !== 'object' || Array.isArray(d)) return reply(400, { error: 'Not a CV.' });
  return reply(200, await db.put(id, Number(url.searchParams.get('base')) || 0, d, t));
}
