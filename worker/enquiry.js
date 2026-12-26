// Receives the HatiMint Studio contact form, emails it to the INBOX address, and gives the client a signed order receipt.
// The receipt is offered on the page at once. It is also emailed to the client when Resend is set up (asks.js).
import { order, thank, b64 } from './ack.js';
import { art } from './books.js';
import { pitch } from './pitch.js';
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const line = (d, k, n) => String(typeof d.get(k) === 'string' ? d.get(k) : '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
const NEEDS = ['Websites', 'Brand identity', 'Professional portfolios', 'Print', 'Branded wear', 'Branded gifts', 'Digital marketing', 'Events'];

export async function enquiry(req, env, ctx) {
  if (req.method === 'GET') return json(200, { ready: Boolean(env.INBOX && env.EMAIL) });
  if (req.method !== 'POST') return json(405, { error: 'Not allowed.' });
  if (!env.INBOX || !env.EMAIL) return json(503, { error: 'unavailable' });
  const host = new URL(req.url).host; let from = '';
  try { from = new URL(req.headers.get('origin') || '').host } catch {}
  if (from !== host) return json(403, { error: 'Please send the form from our website.' });
  const size = Number(req.headers.get('content-length') || 0);
  if (!size || size > 40000) return json(413, { error: 'That message is too long. Please shorten it.' });
  if (env.LIMIT && !(await env.LIMIT.limit({ key: req.headers.get('cf-connecting-ip') || 'x' })).success) return json(429, { error: 'Please wait a minute, then press Send again.' });
  let d; try { d = await req.formData() } catch { return json(400, { error: 'The form did not arrive complete. Please press Send again.' }) }
  if (line(d, 'website', 50)) return json(200, { ok: true, ref: 'HMS-00000' }); // filled in only by robots
  const name = line(d, 'name', 80), business = line(d, 'business', 120), email = line(d, 'email', 120), phone = line(d, 'phone', 40), ref = 'HMS-' + (10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000);
  const note = String(typeof d.get('note') === 'string' ? d.get('note') : '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, 4000);
  const asked = d.getAll('need').filter(x => typeof x === 'string').map(x => x.replace(/\s+/g, ' ').trim().toLowerCase()), needs = NEEDS.filter(n => asked.includes(n.toLowerCase()));
  if (!name) return json(400, { error: 'Please add your name.', field: 'name' });
  if (!/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]{2,}$/.test(email)) return json(400, { error: 'Please check your email address.', field: 'email' });
  if (!needs.length && !note) return json(400, { error: 'Please choose what you need, or tell us about it.', field: 'note' });
  let num = phone.replace(/\D/g, '').replace(/^00/, ''); if (/^0[17]\d{8}$/.test(num)) num = '254' + num.slice(1); // Kenyan numbers typed without the country code
  const chat = num.length >= 9 && !num.startsWith('0') ? `https://wa.me/${num}` : '';
  const sales = pitch(business, note);
  const rows = [['Order No.', ref], ['Name', name], ['Business or event', business], ['Email', email], ['WhatsApp or phone', phone], ['Needs', needs.join(', ')]].filter(r => r[1]);
  try {
    await env.EMAIL.send({
      to: env.INBOX, from: { email: 'website@hatimintstudio.com', name: 'HatiMint Studio website' }, replyTo: { email, name },
      subject: (sales ? `Likely sales pitch: ${business || name}` : `Studio request ${ref}: ${business || name}`).slice(0, 200),
      text: rows.map(r => r.join(': ')).join('\n') + `\n\nMessage from the client:\n${note || 'None given'}\n\nPress Reply to answer ${name} directly.${chat ? `\nOr answer on WhatsApp: ${chat}` : ''}`,
      html: `<div style="font:16px/1.5 Arial,sans-serif;color:#14213d;max-width:640px"><h2 style="color:#1f6f78;margin:0 0 14px">${sales ? 'Likely sales pitch' : 'New Studio request'}</h2>${sales ? '<p style="margin:0 0 14px;padding:10px 14px;background:#fff4e0;border-radius:8px">This reads like a cold sales offer (for example SEO or "errors on your website"), not a client order. No order receipt was sent. There is no need to reply.</p>' : ''}<table cellpadding="0" cellspacing="0" style="font-size:16px">${rows.map(r => `<tr><td style="padding:5px 22px 5px 0;vertical-align:top;color:#4a5a6b;white-space:nowrap">${r[0]}</td><td style="padding:5px 0"><b>${esc(r[1])}</b></td></tr>`).join('')}</table><h3 style="margin:24px 0 6px">Message from the client</h3><div style="white-space:pre-wrap;background:#e6f4ef;padding:16px 18px">${esc(note || 'None given')}</div><p style="color:#4a5a6b">Press Reply to answer ${esc(name)} directly.${chat ? `<br><a href="${chat}" style="color:#1f6f78;font-weight:bold">Answer ${esc(name)} on WhatsApp</a>` : ''}</p></div>`,
    });
  } catch (e) { console.error('studio request not sent', e && e.code, e && e.message); return json(502, { error: 'unavailable' }) }
  // The request is safe by now, so a fault here only leaves out the receipt.
  let pdf = '';
  if (!sales) try {
    const x = { studio: true, name, business, email, phone, needs, ref }, u = await order(env, `https://${host}`, x, await art(env, true).catch(() => null));
    pdf = b64(u); ctx.waitUntil(thank(env, x, u).catch(e => console.error('studio receipt not emailed', e && e.message)));
  } catch (e) { console.error('no studio receipt', e && e.message) }
  return json(200, { ok: true, ref, ...(pdf ? { pdf } : {}) });
}
