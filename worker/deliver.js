// The Send tab of the CV maker: emails the finished or review files, and any invoice or receipt, to the client in one message.
// Called only after the sign-in check. The files are made in the browser; this only checks them and sends them.
import { mail } from './asks.js';
const MAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const t = (x, n) => typeof x === 'string' ? x.replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n) : '';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff' } });
// Resend takes up to 40 MB a message, counted after base64. This leaves room for the words.
const MAX = 36e6;
export async function deliver(req, env, url) {
  if (req.method !== 'POST') return json(405, { error: 'Not allowed.' });
  if (req.headers.get('origin') !== url.origin) return json(403, { error: 'Not allowed.' });
  const b = await req.json().catch(() => null); if (!b) return json(400, { error: 'Nothing was sent.' });
  const to = t(b.to, 160), subject = t(b.subject, 200), text = typeof b.text === 'string' ? b.text.replace(/\r/g, '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, 8000) : '';
  if (!MAIL.test(to)) return json(400, { error: 'Type the client\'s email address.' });
  if (!subject || !text) return json(400, { error: 'The email needs a subject and a message.' });
  const fs = (Array.isArray(b.files) ? b.files : []).slice(0, 15).map(f => ({ name: t(f && f.name, 140).replace(/[\\/:*?"<>|]/g, ' '), b64: typeof (f && f.b64) === 'string' ? f.b64 : '' }));
  if (fs.some(f => !/\.(pdf|docx)$/i.test(f.name) || !/^[A-Za-z0-9+/]+={0,2}$/.test(f.b64))) return json(400, { error: 'One of the files could not be read. Please try again.' });
  if (fs.reduce((a, f) => a + f.b64.length, 0) > MAX) return json(413, { error: 'The files are too large for one email. Send fewer at a time.' });
  const html = `<div style="font:16px/1.6 Arial,sans-serif;color:#14213d;max-width:600px">${text.split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}<p style="color:#4a5a6b;font-size:14px;border-top:1px solid #d5e3de;padding-top:12px">HatiMint Career and Professional Services<br>www.hatimintstudio.com/careers</p></div>`;
  try { await mail(env, to, subject, text, html, fs); return json(200, { sent: true }) }
  catch (e) { const why = String(e && e.message).slice(0, 200); console.error('delivery not emailed', why); return json(502, { error: env.RESEND_API_KEY ? 'The email could not be sent. Please try again in a minute.' : 'Client emails are not switched on: the RESEND_API_KEY secret is missing.', why }) }
}
