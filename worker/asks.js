// Question forms for clients. HatiMint sends a form from the CV maker, the client fills it in on /careers/answers/, and the CV maker collects the answers.
// A form is found only by its long random number. It is deleted after 30 days.
import { DurableObject } from 'cloudflare:workers';
const KEEP = 30 * 864e5, DAY = 864e5;
export class Asks extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS ask (id TEXT PRIMARY KEY, cv TEXT, name TEXT, email TEXT, at INTEGER, state TEXT, seen INTEGER, back INTEGER, took INTEGER, form TEXT, answers TEXT)');
  }
  one(id) { return this.sql.exec('SELECT * FROM ask WHERE id = ?', id).toArray()[0] || null }
  async add(id, cv, name, email, form) {
    // A new form takes the place of one that the client has not answered yet.
    this.sql.exec("DELETE FROM ask WHERE cv = ? AND state = 'sent'", cv);
    this.sql.exec("INSERT INTO ask (id, cv, name, email, at, state, form) VALUES (?, ?, ?, ?, ?, 'sent', ?)", id, cv, name, email, Date.now(), form);
    if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + DAY);
  }
  list() { return this.sql.exec('SELECT id, cv, name, email, at, state, seen, back FROM ask ORDER BY at DESC').toArray() }
  open(id) { const a = this.one(id); if (!a) return null; if (!a.seen) this.sql.exec('UPDATE ask SET seen = ? WHERE id = ?', Date.now(), id); return { state: a.state, name: a.name, form: a.form } }
  answer(id, answers) { const a = this.one(id); if (!a) return null; if (a.state !== 'sent') return { late: true }; this.sql.exec("UPDATE ask SET state = 'back', back = ?, answers = ? WHERE id = ?", Date.now(), answers, id); return { cv: a.cv, name: a.name } }
  // Only one open CV maker gets the answers. If it was closed before it finished, they can be collected again after three minutes.
  take(id) { const a = this.one(id), now = Date.now(); if (!a || !(a.state === 'back' || a.state === 'taken' && now - a.took > 18e4)) return null; this.sql.exec("UPDATE ask SET state = 'taken', took = ? WHERE id = ?", now, id); return { form: a.form, answers: a.answers } }
  remove(id) { this.sql.exec('DELETE FROM ask WHERE id = ?', id) }
  async alarm() { this.sql.exec('DELETE FROM ask WHERE at < ?', Date.now() - KEEP); if (this.sql.exec('SELECT COUNT(*) AS c FROM ask').one().c) await this.ctx.storage.setAlarm(Date.now() + DAY) }
}
const db = env => env.ASKS.get(env.ASKS.idFromName('main'));
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' } });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const t = (x, n) => typeof x === 'string' ? x.replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n) : '';
const list = (x, n) => Array.isArray(x) ? x.slice(0, n) : [];
const MARK = '--letter';
const MAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
// Resend when its key is set, otherwise Cloudflare. Cloudflare's free plan reaches only HatiMint's own addresses, so a client's address fails there.
// file: one attachment { name, b64 } or a list of them. The type comes from the file name.
const TYPE = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', zip: 'application/zip' };
export async function mail(env, to, subject, text, html, file, who = 'HatiMint Careers') {
  const from = 'website@hatimintstudio.com', reply = 'sema@hatimintstudio.com', fs = [].concat(file || []);
  if (env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ from: `${who} <${from}>`, to: [to], reply_to: reply, subject, text, html, ...(fs.length ? { attachments: fs.map(f => ({ filename: f.name, content: f.b64 })) } : {}) }) });
    if (r.ok) return; throw new Error('resend ' + r.status + ' ' + (await r.text()).slice(0, 200));
  }
  await env.EMAIL.send({ to, from: { email: from, name: who }, replyTo: { email: reply, name: who }, subject, text, html, ...(fs.length ? { attachments: fs.map(f => ({ filename: f.name, type: TYPE[f.name.split('.').pop().toLowerCase()] || 'application/octet-stream', disposition: 'attachment', content: Uint8Array.from(atob(f.b64), c => c.charCodeAt(0)).buffer })) } : {}) });
}
// /careers/cv-maker/asks and /careers/cv-maker/asks/<id>[/take]. Called only after the sign-in check.
export async function asks(req, env, url) {
  const m = url.pathname.match(/^\/careers\/cv-maker\/asks(?:\/([0-9a-f]{32})(\/take)?)?$/); if (!m || !env.ASKS) return json(404, { error: 'gone' });
  if (req.method !== 'GET' && req.headers.get('origin') !== url.origin) return json(403, { error: 'Not allowed.' });
  if (m[1]) {
    if (m[2] && req.method === 'POST') { const a = await db(env).take(m[1]); return a ? json(200, { form: JSON.parse(a.form), answers: JSON.parse(a.answers) }) : json(409, { error: 'taken' }) }
    if (!m[2] && req.method === 'DELETE') { await db(env).remove(m[1]); return json(200, { ok: true }) }
    return json(405, { error: 'Not allowed.' });
  }
  if (req.method === 'GET') return json(200, (await db(env).list()).map(x => x.cv.endsWith(MARK) ? { ...x, cv: x.cv.slice(0, -MARK.length), kind: 'letter' } : x));
  if (req.method !== 'POST') return json(405, { error: 'Not allowed.' });
  // A cover letter form stands beside the CV form of the same client, under its own mark.
  const b = await req.json().catch(() => null), letter = !!b && b.kind === 'letter', cv = t(b && b.cv, 40), name = t(b && b.name, 120), email = t(b && b.email, 160);
  if (!b || !/^[\w-]{1,40}$/.test(cv)) return json(400, { error: 'Not a CV.' });
  if (email && !MAIL.test(email)) return json(400, { error: 'email' });
  const form = { ask: list(b.ask, 30).map(x => t(x, 600)).filter(Boolean), facts: list(b.facts, 80).map(x => ({ t: t(x && x.t, 1500), v: list(x && x.v, 12).map(y => t(y, 1500)), whole: !!(x && x.whole) })).filter(x => x.t && x.v.length), stats: list(b.stats, 12).map(x => ({ t: t(x && x.t, 1500), q: t(x && x.q, 400) })).filter(x => x.t && x.q) };
  if (letter) { const q = list(b.ask, 12).map((x, i) => [t(x, 600), t(list(b.tips, 12)[i], 1500), t(list(b.why, 12)[i], 300)]).filter(x => x[0]); Object.assign(form, { kind: 'letter', ask: q.map(x => x[0]), tips: q.map(x => x[1]), why: q.map(x => x[2]), facts: [], stats: [] }) }
  if (!form.ask.length && !form.facts.length && !form.stats.length) return json(400, { error: 'empty' });
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''), link = `${url.origin}/careers/answers/#${id}`, first = name.split(/\s+/)[0];
  await db(env).add(id, letter ? cv + MARK : cv, name, email, JSON.stringify(form));
  let sent = false, why = '';
  if (email) try {
    const what = [form.ask.length ? `${form.ask.length} short ${form.ask.length === 1 ? 'question' : 'questions'}` : '', form.facts.length ? `${form.facts.length} ${form.facts.length === 1 ? 'line' : 'lines'} of your CV to check` : '', form.stats.length ? `${form.stats.length} optional ${form.stats.length === 1 ? 'question' : 'questions'} about the numbers behind your achievements` : ''].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1');
    const lines = [`Hello${first ? ' ' + first : ''},`, letter ? `We are ready to write your cover letter, and we want it to sound like you and nobody else. There ${form.ask.length === 1 ? 'is' : 'are'} ${what} about your work that only you can answer. There is no account to open.` : `We are working on your CV, and we need your help to finish it. There ${form.ask.length + form.facts.length + form.stats.length === 1 ? 'is' : 'are'} ${what}, all on one page. There is no account to open.`, 'Your answers come straight to us when you press Submit. The link works for 30 days and is only for you, so please do not share it.', letter ? 'If you are not sure how to answer one, open the example under it, or skip it. You can also reply to this email.' : 'If anything is not clear, reply to this email.'];
    const subject = letter ? `${first ? first + ', a' : 'A'} few questions for your cover letter` : `${first ? first + ', a' : 'A'} few questions to finish your CV`;
    await mail(env, email, subject, `${lines[0]}\n\n${lines[1]}\n\nAnswer here:\n${link}\n\n${lines[2]}\n\n${lines[3]}\n\nHatiMint Team`,
      `<div style="font:16px/1.55 Arial,sans-serif;color:#14213d;max-width:560px"><p>${esc(lines[0])}</p><p>${esc(lines[1])}</p><p style="margin:24px 0"><a href="${link}" style="display:inline-block;background:#1f6f78;color:#ffffff;font-weight:bold;font-size:18px;text-decoration:none;padding:15px 30px;border-radius:30px">Answer the questions</a></p><p>${esc(lines[2])}</p><p>${esc(lines[3])}</p><p>HatiMint Team</p></div>`);
    sent = true;
  } catch (e) { why = String(e && e.message).slice(0, 200); console.error('form not emailed', why) }
  return json(200, { id, link, sent, why });
}
// /api/answers/<id>, for the client. GET gives the form and POST brings the answers back.
export async function answers(req, env, url, ctx) {
  const m = url.pathname.match(/^\/api\/answers\/([0-9a-f]{32})$/); if (!m || !env.ASKS) return json(404, { error: 'gone' });
  if (env.TALLY && !(await env.TALLY.limit({ key: 'a:' + (req.headers.get('cf-connecting-ip') || 'x') })).success) return json(429, { error: 'slow' });
  if (req.method === 'GET') { const a = await db(env).open(m[1]); return !a ? json(404, { error: 'gone' }) : a.state !== 'sent' ? json(200, { done: true }) : json(200, { first: a.name.split(/\s+/)[0] || '', ...JSON.parse(a.form) }) }
  if (req.method !== 'POST') return json(405, { error: 'Not allowed.' });
  if (req.headers.get('origin') !== url.origin) return json(403, { error: 'Not allowed.' });
  const raw = await req.text(); if (raw.length > 120000) return json(413, { error: 'long' });
  let b; try { b = JSON.parse(raw) } catch { } if (!b || typeof b !== 'object') return json(400, { error: 'empty' });
  const r = await db(env).answer(m[1], JSON.stringify({ ask: list(b.ask, 30).map(x => t(x, 3000)), facts: list(b.facts, 80).map(f => list(f, 12).map(x => ({ a: ['ok', 'new', 'out'].includes(x && x.a) ? x.a : '', v: t(x && x.v, 1500) }))), stats: list(b.stats, 12).map(x => t(x, 1500)), more: t(b.more, 4000) }));
  if (!r) return json(404, { error: 'gone' }); if (r.late) return json(200, { ok: true });
  return json(200, { ok: true });
}
