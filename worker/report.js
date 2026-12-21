// The report maker and the CV maker are for HatiMint only. Sign-in: once GOOGLE_CLIENT_ID is set, Google is the only way in, and only the INBOX account is let in. Until then, a 6-digit code is sent to INBOX. A cookie then keeps this browser signed in for 30 days.
import { DurableObject } from 'cloudflare:workers';
import { address, email, same } from './google.js';
import { ai } from './ai.js';
import { open as openJob } from './jobs.js';
import { clients } from './clients.js';
import { counts } from './count.js';
import { asks } from './asks.js';
import { books } from './books.js';
import { site } from './site.js';
import { deliver } from './deliver.js';
const MIN = 60e3, DAY = 864e5, PATH = '/careers/report', AREAS = ['/careers/report/studio', PATH, '/careers/cv-maker'];
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const hash = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));

// Keeps hashed codes and sessions. Codes are tied to the browser that asked, last 10 minutes and allow 5 tries.
export class Login extends DurableObject {
  async start(id) {
    const now = Date.now(), s = this.ctx.storage, sent = ((await s.get('sent')) || []).filter(t => now - t < 60 * MIN);
    for (const [k, v] of await s.list()) if (v && v.until && v.until < now) await s.delete(k);
    if (sent.length >= 10) return null;
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
    await s.put({ sent: [...sent, now], ['code:' + id]: { code: await hash(id + code), until: now + 10 * MIN, tries: 0 } });
    return code;
  }
  async finish(id, code, session) {
    const s = this.ctx.storage, k = 'code:' + id, c = await s.get(k);
    if (!c || c.until < Date.now() || c.tries >= 5) return 'old';
    if (c.code !== await hash(id + code)) { await s.put(k, { ...c, tries: c.tries + 1 }); return 'wrong' }
    await s.delete(k); await s.put('in:' + session, { until: Date.now() + 30 * DAY });
    return 'ok';
  }
  async open(session) { await this.ctx.storage.put('in:' + session, { until: Date.now() + 30 * DAY }) }
  async valid(session) { const v = await this.ctx.storage.get('in:' + session); return Boolean(v && v.until > Date.now()) }
  async end(session) { await this.ctx.storage.delete('in:' + session) }
}

const head = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
const cookie = (n, v, age) => `${n}=${v}; Path=/careers; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
const area = req => { const to = ((req.headers.get('cookie') || '').match(/(?:^|; )hm_to=([a-z-]+)/) || [])[1]; const a = AREAS.find(a => a.endsWith('/' + to)) || PATH, id = ((req.headers.get('cookie') || '').match(/(?:^|; )hm_job=([0-9a-f]{32})(?:;|$)/) || [])[1]; return a.endsWith('cv-maker') && id ? a + '/?job=' + id : a + '/' };
const go = (cookies = [], to = PATH + '/') => { const h = new Headers({ ...head, location: to }); cookies.forEach(c => h.append('set-cookie', c)); return new Response(null, { status: 303, headers: h }) };
const forget = 'hm_job=; Path=/careers; Max-Age=0; HttpOnly; Secure; SameSite=None';
const read = (req, n) => ((req.headers.get('cookie') || '').match(new RegExp(`(?:^|; )${n}=([0-9a-f]{64})(?:;|$)`)) || [])[1];
const G = '<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.150-3.090-.380-4.550H24v9.020h12.940c-.580 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.480-1.450-.760-2.990-.760-4.590s.270-3.140.760-4.590l-7.980-6.190C.920 16.460 0 20.120 0 24c0 3.880.920 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
const page = (status, waiting, msg = '', cookies = [], google = false) => {
  const h = new Headers({ ...head, 'content-type': 'text/html; charset=utf-8', 'x-frame-options': 'DENY' }); cookies.forEach(c => h.append('set-cookie', c));
  const ask = (t, c) => `<form method="post" action="${PATH}/sign-in"><input type="hidden" name="do" value="send"><button class="${c}">${t}</button></form>`;
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Sign in | HatiMint tools</title><link rel="icon" href="/careers/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&amp;family=Fraunces:opsz,wght@9..144,700&amp;display=swap"><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;background:#E6F4EF;color:#14213D;font:18px/1.5 "DM Sans",sans-serif}main{width:100%;max-width:470px;background:#fff;border-radius:18px;padding:clamp(26px,6vw,46px);display:grid;gap:18px}img{width:200px;height:auto}h1{font:700 32px/1.15 Fraunces,serif;margin:8px 0 0}p{margin:0}form{display:grid;gap:12px}label{font-weight:700}input:not([type=hidden]){width:100%;height:64px;border:2px solid #7fb5a6;border-radius:12px;font:700 30px "DM Sans",sans-serif;letter-spacing:8px;text-align:center;color:inherit}button{min-height:54px;border:0;border-radius:999px;background:#1F6F78;color:#fff;font:700 17px "DM Sans",sans-serif;cursor:pointer}button:hover{background:#14213D}.lk{background:none;color:#1F6F78;text-decoration:underline;min-height:44px}.lk:hover{background:none;color:#14213D}:focus-visible{outline:3px solid #2E9E8F;outline-offset:3px}.gg{display:flex;align-items:center;justify-content:center;gap:14px;min-height:56px;border:2px solid #747775;border-radius:999px;background:#fff;color:#1f1f1f;font-weight:700;text-decoration:none}.gg:hover{background:#f2f6f5}.m{font-weight:700;background:#E6F4EF;border-left:5px solid #1F6F78;padding:12px 16px}</style></head><body><main><img src="/careers/img/logo.svg" width="488" height="130" alt="HatiMint Career and Professional Services"><h1>${waiting ? 'Check your email.' : 'HatiMint tools'}</h1>${msg ? `<p class="m" role="alert">${msg}</p>` : ''}${waiting ? `<p>We have sent a 6-digit code to the HatiMint inbox. It works for 10 minutes.</p><form method="post" action="${PATH}/sign-in"><input type="hidden" name="do" value="check"><label for="c">Your code</label><input id="c" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required autofocus><button>Sign in</button></form>${ask('Send a new code', 'lk')}` : `<p>This page is for HatiMint only. ${google ? 'Choose the HatiMint Google account. No other account can open it.' : 'We will email a sign-in code to the HatiMint inbox.'}</p>${google ? `<a class="gg" href="${PATH}/google">${G}Log in with Google</a>` : ask('Email me a code', '')}`}</main></body></html>`, { status, headers: h });
};

export async function report(req, env) {
  const url = new URL(req.url), db = env.LOGIN.get(env.LOGIN.idFromName('main')), sid = read(req, 'hm_in'), key = sid && await hash(sid), client = env.GOOGLE_CLIENT_ID, gg = Boolean(client && env.INBOX), back = url.origin + PATH + '/google';
  const deny = (s, t) => page(s, false, t, [], gg);
  // Opens Google's "Choose an account" page.
  const google = async (extra = []) => { const id = token(), h = new Headers({ ...head, location: address(client, back, await hash(id)) }); [...extra, `hm_g=${id}; Path=${PATH}/google; Max-Age=600; HttpOnly; Secure; SameSite=None`].forEach(c => h.append('set-cookie', c)); return new Response(null, { status: 302, headers: h }) };
  if (url.pathname === PATH + '/google' && gg) {
    if (req.method === 'GET') return google();
    const d = await req.formData().catch(() => new FormData()), id = read(req, 'hm_g'), nonce = id && await hash(id);
    if (!nonce || d.get('state') !== nonce) return deny(400, 'That log-in took too long. Please try again.');
    if (d.get('error')) return deny(401, 'Google log-in was cancelled.');
    const who = await email(d.get('id_token'), client, nonce);
    if (!who) return deny(401, 'Google could not confirm the account. Please try again.');
    if (!same(who, env.INBOX)) return deny(403, 'That Google account cannot open this page. Please choose the HatiMint account.');
    const s = token(); await db.open(await hash(s));
    return go([cookie('hm_in', s, 30 * 86400), forget], area(req));
  }
  if (url.pathname === PATH + '/sign-in' && req.method === 'POST') {
    if (req.headers.get('origin') !== url.origin) return deny(403, 'Please sign in from this page.');
    const d = await req.formData().catch(() => new FormData()), what = d.get('do');
    if (what === 'out') { if (key) await db.end(key); return go([cookie('hm_in', '', 0), `hm_in=; Path=${PATH}; Max-Age=0`], PATH + '/?out=1') }
    if (gg) return deny(403, 'Please log in with Google.'); // no other way in
    if (env.LIMIT && !(await env.LIMIT.limit({ key: `${what === 'send' ? 'send' : 'code'}:${req.headers.get('cf-connecting-ip') || 'x'}` })).success) return page(429, what !== 'send', 'Too many tries. Please wait a minute and try again.');
    if (what === 'send') {
      if (!env.INBOX || !env.EMAIL) return deny(503, 'Email is not set up yet.');
      const id = token(), code = await db.start(id);
      if (!code) return deny(429, 'Too many codes have been sent. Please try again in an hour.');
      try {
        await env.EMAIL.send({ to: env.INBOX, from: { email: 'website@hatimintstudio.com', name: 'HatiMint sign-in' }, subject: `${code} is your HatiMint sign-in code`,
          text: `Your code is ${code}\n\nType it on the HatiMint sign-in page. It works for 10 minutes, in the browser that asked for it.\n\nIf you did not ask for it, ignore this email and do not share the code.`,
          html: `<div style="font:16px/1.5 Arial,sans-serif;color:#14213d;max-width:520px"><p>Your HatiMint sign-in code is</p><p style="font-size:36px;font-weight:bold;letter-spacing:8px;background:#e6f4ef;padding:16px 22px;margin:0">${code}</p><p>It works for 10 minutes, in the browser that asked for it.</p><p style="color:#4a5a6b">If you did not ask for it, ignore this email and do not share the code.</p></div>` });
      } catch (e) { console.error('code not sent', e && e.message); return deny(502, 'The code did not send. Please try again in a moment.') }
      return page(200, true, '', [cookie('hm_ask', id, 600)]);
    }
    const id = read(req, 'hm_ask'), code = String(d.get('code') || '').replace(/\D/g, '');
    if (!id) return deny(400, 'That code has expired. Please ask for a new one.');
    const s = token(), r = await db.finish(id, code, await hash(s));
    if (r === 'ok') return go([cookie('hm_in', s, 30 * 86400), cookie('hm_ask', '', 0), forget], area(req));
    return r === 'wrong' ? page(401, true, 'That code is not right. Please check it and try again.') : deny(401, 'That code has expired. Please ask for a new one.');
  }
  if (!key || !(await db.valid(key))) {
    if (/\.\w+$/.test(url.pathname)) return new Response('Please sign in.', { status: 401, headers: head });
    const keep = [...(/^[0-9a-f]{32}$/.test(url.searchParams.get('job') || '') ? [`hm_job=${url.searchParams.get('job')}; Path=/careers; Max-Age=900; HttpOnly; Secure; SameSite=None`] : []), `hm_to=${(AREAS.find(a => url.pathname.startsWith(a)) || PATH).split('/').pop()}; Path=/careers; Max-Age=900; HttpOnly; Secure; SameSite=None`];
    // A click on a tool goes straight to Google's account chooser. Anything loaded in the background gets a plain 401.
    if (gg && req.method === 'GET' && !url.searchParams.has('out') && req.headers.get('sec-fetch-dest') === 'document') return google(keep);
    return page(401, false, '', keep, gg);
  }
  if (url.pathname.startsWith('/careers/cv-maker/job/')) return openJob(req, env, url);
  if (/^\/careers\/cv-maker\/clients(\/|$)/.test(url.pathname)) return clients(req, env, url);
  if (/^\/careers\/cv-maker\/books(\/|$)/.test(url.pathname)) return books(req, env, url);
  if (/^\/careers\/cv-maker\/asks(\/|$)/.test(url.pathname)) return asks(req, env, url);
  if (url.pathname === PATH + '/use/data') return counts(env);
  if (url.pathname === '/careers/cv-maker/site') return site(req, env, url);
  if (url.pathname === '/careers/cv-maker/deliver') return deliver(req, env, url);
  if (url.pathname === '/careers/cv-maker/ai') return ai(req, env, url);
  const res = await env.ASSETS.fetch(req), r = new Response(res.body, res);
  r.headers.set('cache-control', 'private, no-store'); r.headers.set('x-robots-tag', 'noindex');
  return r;
}
