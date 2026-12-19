// The premium report page is for HatiMint staff. The browser asks for a name (anything) and the password kept in the REPORT_PASSWORD secret.
const text = (status, body, more = {}) => new Response(body, { status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', ...more } });
const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export async function report(req, env) {
  if (!env.REPORT_PASSWORD) return text(503, 'This page is locked until its password is set up.');
  const m = /^Basic (.+)$/i.exec(req.headers.get('authorization') || '');
  let given = null;
  if (m) try { given = new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))).split(':').slice(1).join(':') } catch {}
  let ok = false;
  if (given !== null) { const [a, b] = await Promise.all([hash(given), hash(env.REPORT_PASSWORD)]); ok = a.reduce((n, x, i) => n | (x ^ b[i]), 0) === 0 }
  if (!ok) {
    if (given && env.LIMIT && !(await env.LIMIT.limit({ key: 'report:' + (req.headers.get('cf-connecting-ip') || 'x') })).success) return text(429, 'Too many tries. Please wait a minute, then reload the page.');
    return text(401, 'Please enter the HatiMint password.', { 'www-authenticate': 'Basic realm="HatiMint reports", charset="UTF-8"' });
  }
  const page = await env.ASSETS.fetch(req), r = new Response(page.body, page);
  r.headers.set('cache-control', 'private, no-store'); r.headers.set('x-robots-tag', 'noindex');
  return r;
}
