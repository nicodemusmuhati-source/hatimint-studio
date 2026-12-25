// Invoices and receipts, kept under each client's CV. Called only after the sign-in check.
// Numbers are given here, once each and never reused. A mistake is cancelled, not deleted. Money is held in cents.
// The signature and the stamps are uploaded by HatiMint and kept here, because the code of this website is public.
import { DurableObject } from 'cloudflare:workers';
import { mail } from './asks.js';
const CUR = ['KES', 'USD', 'GBP', 'EUR', 'UGX', 'TZS', 'RWF', 'THB'];
const t = (x, n) => typeof x === 'string' ? x.replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n) : '';
const cents = x => { const n = Math.round(Number(x) * 100); return Number.isSafeInteger(n) && n > 0 && n <= 1e12 ? n : 0 };
const date = x => /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x) ? x : '';
export class Books extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS doc (no TEXT PRIMARY KEY, kind TEXT, cv TEXT, inv TEXT, name TEXT, day TEXT, at INTEGER, cents INTEGER, cur TEXT, state TEXT, data TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)');
  }
  meta(k) { const r = this.sql.exec('SELECT v FROM meta WHERE k = ?', k).toArray()[0]; return r ? r.v : null }
  set(k, v) { this.sql.exec('INSERT INTO meta VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v', k, String(v)) }
  // Invoices 001 and 002 and receipt 001 of 2026 were made by hand, so counting starts after them.
  // HatiMint Studio has books of its own, with numbers that start with HMS.
  next(kind, year, studio) { const k = kind + year, n = Math.max(Number(this.meta(k) ?? 0), !studio && year === '2026' ? (kind === 'INV' ? 2 : 1) : 0) + 1; this.set(k, n); return `HM${studio ? 'S' : ''}-${kind}-${year}-${String(n).padStart(3, '0')}` }
  paid(no) { return this.sql.exec("SELECT COALESCE(SUM(cents), 0) AS c FROM doc WHERE inv = ? AND kind = 'RCT' AND state = 'ok'", no).one().c }
  one(no) { return this.sql.exec('SELECT * FROM doc WHERE no = ?', no).toArray()[0] || null }
  show(r) { return { ...r, data: JSON.parse(r.data), ...(r.kind === 'INV' ? { paid: this.paid(r.no) } : {}) } }
  list(cv) { return { papers: Boolean(this.meta('papers')), ack: Boolean(this.meta('ack')), pay: this.meta('pay') || '', docs: (cv ? this.sql.exec('SELECT * FROM doc WHERE cv = ? ORDER BY at DESC, no DESC', cv) : this.sql.exec('SELECT * FROM doc ORDER BY at DESC, no DESC LIMIT 3000')).toArray().map(r => this.show(r)) } }
  invoice(b) {
    const no = this.next('INV', b.day.slice(0, 4), b.studio); this.set('pay', b.data.pay);
    this.sql.exec("INSERT INTO doc VALUES (?, 'INV', ?, ?, ?, ?, ?, ?, ?, 'ok', ?)", no, b.cv, no, b.data.to.name, b.day, Date.now(), b.cents, b.cur, JSON.stringify(b.data));
    const docs = b.now ? [this.pay(no, b.now, b.day, b.how, b.ref)] : []; return { docs: [this.show(this.one(no)), ...docs] };
  }
  pay(no, c, day, how, ref) {
    const v = this.one(no); if (!v || v.kind !== 'INV' || v.state !== 'ok') return { error: 'That invoice cannot be paid.' };
    const before = this.paid(no), left = v.cents - before; if (c > left) return { error: left > 0 ? 'That is more than the balance on this invoice.' : 'This invoice is already paid in full.' };
    const rc = this.next('RCT', day.slice(0, 4), no.startsWith('HMS-')), d = JSON.parse(v.data);
    this.sql.exec("INSERT INTO doc VALUES (?, 'RCT', ?, ?, ?, ?, ?, ?, ?, 'ok', ?)", rc, v.cv, no, v.name, day, Date.now(), c, v.cur, JSON.stringify({ ...d, total: v.cents, before, how, ref })); return this.show(this.one(rc));
  }
  cancel(no) {
    const v = this.one(no); if (!v || v.state !== 'ok') return { error: 'That document is already cancelled.' };
    if (v.kind === 'INV' && this.paid(no)) return { error: 'This invoice has a receipt. Cancel the receipt first.' };
    this.sql.exec("UPDATE doc SET state = 'void' WHERE no = ?", no); return { ok: true };
  }
}
// How to pay, added whenever an unpaid invoice in Kenya Shillings is emailed. The same words are in payText() in the CV maker.
const kes = c => 'KES ' + (c / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// What the unpaid invoice is for, in one plain sentence. The same words are in costs() in the CV maker.
const costs = (it, c) => { it = String(it || ''); const cv = /\bCV\b|revamp/i.test(it); return /letter/i.test(it) && !cv ? `your cover letter will be written for ${kes(c)}.` : cv ? `your CV will be revamped${/letter/i.test(it) ? ' and your cover letter written' : ''} for ${kes(c)}.` : `the fee for ${it ? it.replace(/^./, x => x.toLowerCase()) : 'your order'} is ${kes(c)}.` };
const pay = c => `How to pay\nKindly pay ${kes(c)} by M-Pesa:\n1. Open M-Pesa and choose Lipa na M-Pesa, then Pay Bill.\n2. Business number: 600100\n3. Account number: 0100013353322\n4. Amount: ${kes(c)}\n\nOnce you have paid, please reply to this email with your proof of payment: a screenshot of the M-Pesa confirmation message, or the receipt from Safaricom or Stanbic Bank. We will then send your official receipt.`;
const json = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff' } });
// The signature and the "Received" stamp for the order receipt (ack.js), as JPEG bytes.
export async function art(env, studio) {
  const get = async n => { const s = env.BOOKS && await env.BOOKS.get(env.BOOKS.idFromName(n)).meta('ack'); if (!s) return null; const a = JSON.parse(s), f = p => ({ w: p.w, h: p.h, b: Uint8Array.from(atob(p.d), c => c.charCodeAt(0)) }); return { sig: f(a.sig), stamp: f(a.stamp) } };
  if (!studio) return get('main');
  // Studio has a stamp of its own. Until it is saved, the receipt carries the shared signature alone, never the Careers stamp.
  const s = await get('studio'); if (s) return s; const m = await get('main'); return m && { sig: m.sig, stamp: null };
}
export async function books(req, env, url) {
  if (!env.BOOKS) return json(404, { error: 'gone' });
  const path = url.pathname.slice('/careers/cv-maker/books'.length).replace(/^\//, ''), studio = /^studio(\/|$)/.test(path), part = studio ? path.slice(7) : path, db = env.BOOKS.get(env.BOOKS.idFromName(studio ? 'studio' : 'main'));
  if (req.method !== 'GET' && req.headers.get('origin') !== url.origin) return json(403, { error: 'Not allowed.' });
  if (part === 'papers') {
    if (req.method === 'GET') { const p = await db.meta('papers'); return p ? json(200, p) : json(404, { error: 'none' }) }
    if (req.method !== 'PUT') return json(405, { error: 'Not allowed.' });
    const x = await req.text(); let p; try { p = JSON.parse(x) } catch { }
    if (!p || p.hm !== 'papers' || x.length > 1.8e6 || !['signature', 'seal', 'paid', 'full', 'received', ...(p.part ? ['part'] : [])].every(k => /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(p[k] || ''))) return json(400, { error: 'That is not the HatiMint signature and stamps file.' });
    await db.set('papers', JSON.stringify({ hm: 'papers', signature: p.signature, seal: p.seal, paid: p.paid, full: p.full, received: p.received, ...(p.part ? { part: p.part } : {}) })); return json(200, { ok: true });
  }
  if (part === 'ack') {
    if (req.method !== 'PUT') return json(405, { error: 'Not allowed.' });
    const p = await req.json().catch(() => null), ok = q => q && /^\/9j\/[A-Za-z0-9+/=]+$/.test(q.d || '') && q.d.length < 3e5 && [q.w, q.h].every(n => Number.isInteger(n) && n > 10 && n < 3000);
    if (!p || !ok(p.sig) || !ok(p.stamp)) return json(400, { error: 'Not saved.' }); const f = q => ({ w: q.w, h: q.h, d: q.d }); await db.set('ack', JSON.stringify({ sig: f(p.sig), stamp: f(p.stamp) })); return json(200, { ok: true });
  }
  if (part) return json(404, { error: 'gone' });
  if (req.method === 'GET') return json(200, await db.list(t(url.searchParams.get('cv') || '', 40)));
  if (req.method !== 'POST') return json(405, { error: 'Not allowed.' });
  const b = await req.json().catch(() => null); if (!b) return json(400, { error: 'Nothing was sent.' });
  if (b.do === 'invoice') {
    const c = cents(b.amount), day = date(b.day), to = b.to || {}, cv = t(b.cv, 40), data = { to: { name: t(to.name, 120), city: t(to.city, 120), phone: t(to.phone, 80), email: t(to.email, 160) }, item: t(b.item, 200), points: (Array.isArray(b.points) ? b.points : []).slice(0, 8).map(x => t(x, 240)).filter(Boolean), pay: t(b.pay, 300), due: t(b.due, 60) || 'On receipt', ...(studio && b.qty > 1 && b.qty <= 1e6 && Number.isInteger(Number(b.qty)) ? { qty: Number(b.qty) } : {}) };
    // A second service on the same invoice (the cover letter is its own service), with its own amount.
    const e = !studio && b.extra && typeof b.extra === 'object' ? { item: t(b.extra.item, 200), points: (Array.isArray(b.extra.points) ? b.extra.points : []).slice(0, 8).map(x => t(x, 240)).filter(Boolean), cents: cents(b.extra.amount) } : null;
    if (e && (!e.item || !e.cents)) return json(400, { error: 'Type the cover letter\'s amount, or untick it.' });
    if (!c) return json(400, { error: 'Type the amount agreed.' }); if (!day) return json(400, { error: 'Choose the date.' }); if (!data.to.name || !data.item || !/^[\w-]{1,40}$/.test(cv)) return json(400, { error: 'The client\'s name and the service are needed.' });
    // Already paid, in full or in part: the receipt is made in the same step.
    const now = b.paid === 'full' ? (e ? c + e.cents : c) : b.paid === 'part' ? cents(b.got) : 0;
    if (b.paid === 'part' && !now) return json(400, { error: 'Type the amount received.' }); 
    if (e) data.lines = [{ item: data.item, points: data.points, cents: c }, e];
    const all = e ? c + e.cents : c;
    if (b.paid === 'part' && now >= all) return json(400, { error: 'The part paid must be less than the total. Choose "Paid in full" instead.' });
    return json(200, await db.invoice({ studio, cv, day, cents: all, cur: CUR.includes(b.cur) ? b.cur : 'KES', data, now, how: t(b.how, 40), ref: t(b.ref, 40) }));
  }
  if (b.do === 'pay') { const c = cents(b.amount), day = date(b.day); if (!c) return json(400, { error: 'Type the amount received.' }); if (!day) return json(400, { error: 'Choose the date.' }); const r = await db.pay(t(b.no, 30), c, day, t(b.how, 40), t(b.ref, 40)); return json(r.error ? 409 : 200, r) }
  if (b.do === 'cancel') { const r = await db.cancel(t(b.no, 30)); return json(r.error ? 409 : 200, r) }
  if (b.do === 'send') {
    const v = await db.one(t(b.no, 30)), to = t(b.to, 160), pdf = typeof b.pdf === 'string' ? b.pdf : ''; if (!v || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(to) || !/^JVBER[A-Za-z0-9+/=]+$/.test(pdf) || pdf.length > 4e6) return json(400, { error: 'It could not be sent.' });
    const first = studio ? v.name : v.name.split(/\s+/)[0], brand = studio ? 'HatiMint Studio' : 'HatiMint', what = v.kind === 'INV' ? 'invoice' : 'receipt', left = v.kind === 'INV' && v.cur === 'KES' ? v.cents - await db.paid(v.no) : 0, l = [`Dear ${first},`, left > 0 ? `Thank you for your request. We have reviewed it, and ${costs(((d0 => d0.lines ? d0.lines.map(x => x.item).join(' and ') : d0.item)(JSON.parse(v.data))), left)} Your invoice ${v.no} is attached.` : v.kind === 'INV' ? `Thank you for choosing ${brand}. Your invoice ${v.no} is attached.` : `Thank you for your payment. Your receipt ${v.no} is attached.`, ...(left > 0 ? [pay(left)] : []), 'If you have a question about it, reply to this email.', 'HatiMint Team'];
    try { await mail(env, to, `Your ${brand} ${what} ${v.no}`, l.join('\n\n'), `<div style="font:16px/1.55 Arial,sans-serif;color:#14213d;max-width:560px">${l.join('\n\n').split(/\n{2,}/).map(x => `<p>${x.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(/\n/g, '<br>')}</p>`).join('')}</div>`, { name: v.no + '.pdf', b64: pdf }, studio ? 'HatiMint Studio' : undefined); return json(200, { sent: true }) }
    catch (e) { console.error('paper not emailed', e && e.message); return json(200, { sent: false }) }
  }
  return json(400, { error: 'Nothing was sent.' });
}
