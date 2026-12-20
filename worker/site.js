// Opens one public page of an employer's website for the cover letter writer. Called only after the sign-in check.
// It passes the page on as plain text, and the browser picks out the words, so nothing from the page ever runs.
const MAX = 2.5e6, out = (status, error) => new Response(JSON.stringify({ error }), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
// Public web addresses only: a name with a dot, on the usual port, and never a bare number or an internal name.
export function ok(x) {
  let u; try { u = new URL(x) } catch { return null }
  const h = u.hostname.toLowerCase().replace(/\.$/, '');
  if (!/^https?:$/.test(u.protocol) || u.port || u.username || u.password || !/^(?=.{4,253}$)([a-z0-9-]+\.)+[a-z][a-z0-9-]*$/.test(h) || /\.(local|localhost|internal|intranet|lan|home|corp|test|onion|arpa)$/.test(h) || /(^|\.)hatimintstudio\.com$/.test(h)) return null;
  return u;
}
export async function site(req, env, url) {
  if (req.method !== 'GET' || (req.headers.get('sec-fetch-site') || 'same-origin') !== 'same-origin' || req.headers.get('sec-fetch-dest') === 'document') return out(403, 'address');
  let u = ok(url.searchParams.get('u') || ''), r; if (!u) return out(400, 'address');
  const stop = AbortSignal.timeout(15000);
  try {
    for (let i = 0; ; i++) {
      r = await fetch(u.href, { redirect: 'manual', signal: stop, headers: { 'user-agent': 'Mozilla/5.0 (compatible; HatiMintCareers/1.0; +https://www.hatimintstudio.com/careers/)', accept: 'text/html,application/xhtml+xml,application/pdf;q=0.9,text/plain;q=0.8', 'accept-language': 'en-GB,en;q=0.9' } });
      const to = r.headers.get('location'); if (r.status < 300 || r.status > 399 || !to) break;
      let n; try { n = new URL(to, u).href } catch { n = '' } await r.body?.cancel(); u = ok(n); if (!u || i > 4) return out(502, 'gone');
    }
  } catch (e) { return out(502, e && e.name === 'TimeoutError' ? 'slow' : 'gone') }
  const type = (r.headers.get('content-type') || 'text/html').toLowerCase(), no = async (s, e) => { await r.body?.cancel(); return out(s, e) };
  if ([401, 403, 406, 429, 451, 503].includes(r.status)) return no(502, 'blocked'); if (!r.ok) return no(502, 'gone');
  if (!/html|text\/plain|application\/pdf/.test(type)) return no(415, 'type'); if (Number(r.headers.get('content-length')) > (/pdf/.test(type) ? 8e6 : MAX)) return no(413, 'big');
  let n = 0; const cap = new TransformStream({ transform(c, k) { n += c.byteLength; if (n > (/pdf/.test(type) ? 8e6 : MAX)) k.terminate(); else k.enqueue(c) } });
  return new Response(r.body ? r.body.pipeThrough(cap) : '', { headers: { 'content-type': 'application/octet-stream', 'content-disposition': 'attachment', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox", 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'x-page': encodeURI(decodeURI(u.href)), 'x-type': type.slice(0, 100) } });
}
