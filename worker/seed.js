// Temporary: receives the encrypted parcel once. The site makes its own key pair and destroys the private half after use.
import { store } from './books.js';
const E = { name: 'ECDH', namedCurve: 'P-256' }, hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const say = (t, s) => new Response(t, { status: s || 200, headers: { 'content-type': 'text/plain', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
export async function parcel(env, url) {
  const d = store(env);
  try {
    let j = await d.meta('lock');
    if (!url.searchParams.has('open')) {
      if (!j) { const p = await crypto.subtle.generateKey(E, true, ['deriveBits']); j = JSON.stringify({ pub: hex(await crypto.subtle.exportKey('raw', p.publicKey)), key: await crypto.subtle.exportKey('jwk', p.privateKey) }); await d.set('lock', j) }
      return say(JSON.parse(j).pub);
    }
    if (!j || j === '{}') return say('Nothing to open.', 404);
    const r = await env.ASSETS.fetch(new Request(url.origin + '/careers/cv-maker/lib/parcel.bin')); if (!r.ok) return say('Nothing to open.', 404);
    const b = new Uint8Array(await r.arrayBuffer()), me = await crypto.subtle.importKey('jwk', JSON.parse(j).key, E, false, ['deriveBits']), you = await crypto.subtle.importKey('raw', b.slice(0, 65), E, false, []);
    const k = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', await crypto.subtle.deriveBits({ name: 'ECDH', public: you }, me, 256)), 'AES-GCM', false, ['decrypt']);
    const t = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(65, 77) }, k, b.slice(77))), i = t.indexOf('\n');
    await d.set('papers', t.slice(0, i)); await d.set('ack', t.slice(i + 1)); await d.set('lock', '{}'); return say('Stored.');
  } catch (e) { console.error('parcel', e && e.message); return say('Not found.', 404) }
}
