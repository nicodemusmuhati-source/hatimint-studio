// "Log in with Google": sends the browser to Google and checks the signed ID token that comes back. Needs only the public client ID; there is no client secret.
const CERTS = 'https://www.googleapis.com/oauth2/v3/certs';
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const part = s => JSON.parse(new TextDecoder().decode(bytes(s)));
// Gmail ignores dots and capitals, so the two spellings are the same account.
export const same = (a, b) => { const n = x => { let [u, d] = String(x || '').trim().toLowerCase().split('@'); if (d === 'googlemail.com') d = 'gmail.com'; if (d === 'gmail.com') u = u.split('+')[0].replace(/\./g, ''); return u + '@' + d }; return Boolean(a && b) && n(a) === n(b) };
export const address = (client, back, nonce) => 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: client, redirect_uri: back, response_type: 'id_token', response_mode: 'form_post', scope: 'openid email', nonce, state: nonce, prompt: 'select_account' });
export async function email(jwt, client, nonce) {
  try {
    const [h, p, s] = String(jwt).split('.'), head = part(h), c = part(p), now = Date.now() / 1000;
    if (head.alg !== 'RS256') return null;
    const jwk = (await (await fetch(CERTS, { cf: { cacheTtl: 3600 } })).json()).keys.find(k => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(s), new TextEncoder().encode(h + '.' + p))) return null;
    if (!['https://accounts.google.com', 'accounts.google.com'].includes(c.iss) || c.aud !== client || !(c.exp > now) || c.nonce !== nonce || c.email_verified !== true) return null;
    return c.email;
  } catch { return null }
}
