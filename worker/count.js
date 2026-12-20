// Counts the use of the free ATS check: one row for each check, with the day, the score and the match with the advert. No name, CV, address or time of day is ever sent or kept.
import { DurableObject } from 'cloudflare:workers';
const DAILY = 3000, KINDS = ['open', 'check', 'sample', 'unread', 'send'];
const day = t => new Date(t + 3 * 36e5).toISOString().slice(0, 10); // Nairobi
export class Counts extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS n (d TEXT, k TEXT, c INTEGER, PRIMARY KEY (d, k))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS s (id INTEGER PRIMARY KEY, d TEXT, score INTEGER, match INTEGER)');
  }
  add(k, score, match, first) {
    const d = day(Date.now()), one = x => this.sql.exec('INSERT INTO n VALUES (?, ?, 1) ON CONFLICT (d, k) DO UPDATE SET c = c + 1', d, x);
    if (this.sql.exec('SELECT COALESCE(SUM(c), 0) AS c FROM n WHERE d = ?', d).one().c > DAILY) return;
    one(k); if (first) one('person');
    if (k === 'check') this.sql.exec('INSERT INTO s (d, score, match) VALUES (?, ?, ?)', d, score, match);
  }
  all() { return { today: day(Date.now()), days: this.sql.exec('SELECT d, k, c FROM n ORDER BY d DESC').toArray(), checks: this.sql.exec('SELECT d, score, match FROM s ORDER BY id DESC LIMIT 5000').toArray() } }
}
const db = env => env.COUNTS.get(env.COUNTS.idFromName('main'));
const pct = x => Number.isInteger(x) && x >= 0 && x <= 100 ? x : null;
// POST /careers/ats-checker/count. Always answers 204, so that counting can never disturb the visitor.
export async function count(req, env) {
  const done = new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } }), url = new URL(req.url);
  if (req.method !== 'POST' || req.headers.get('origin') !== url.origin || !env.COUNTS) return done;
  if (/(?:^|; )hm_in=/.test(req.headers.get('cookie') || '')) return done; // HatiMint's own visits are not counted
  if (env.TALLY && !(await env.TALLY.limit({ key: req.headers.get('cf-connecting-ip') || 'x' })).success) return done;
  if (Number(req.headers.get('content-length') || 0) > 300) return done;
  const b = await req.json().catch(() => null); if (!b || !KINDS.includes(b.k)) return done;
  const score = pct(b.score); if (b.k === 'check' && score === null) return done;
  try { await db(env).add(b.k, score, pct(b.match), b.first === true && (b.k === 'check' || b.k === 'unread')) } catch (e) { console.error('not counted', e && e.message) }
  return done;
}
// Called only after the sign-in check.
export async function counts(env) { return new Response(JSON.stringify(env.COUNTS ? await db(env).all() : { days: [], checks: [] }), { headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } }) }
