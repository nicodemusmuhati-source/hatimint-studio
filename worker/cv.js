// Receives the "Send your CV" form and emails it, with the attachments, to the address kept in the INBOX secret.
// A private copy is kept for 30 days (jobs.js), so that the button in the email can open the request in the CV maker. INBOX must be a verified destination address in Cloudflare Email Routing.
import { job, newId } from './jobs.js';
import { order, thank, b64 } from './ack.js';
import { art } from './books.js';
import { pitch } from './pitch.js';
const MAX = 10 * 1024 * 1024, FILES = 3;
const TYPES = {
  pdf: ['application/pdf', [0x25, 0x50, 0x44, 0x46]],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', [0x50, 0x4b, 3, 4]],
  doc: ['application/msword', [0xd0, 0xcf, 0x11, 0xe0]],
  jpg: ['image/jpeg', [0xff, 0xd8, 0xff]], jpeg: ['image/jpeg', [0xff, 0xd8, 0xff]],
  png: ['image/png', [0x89, 0x50, 0x4e, 0x47]],
  txt: ['text/plain', []],
};
// What each extra file is, so that the CV maker can put it in the right place.
const ROLES = [['files', 'cv', 'CV', 3], ['jdfile', 'jd', 'Job description', 1], ['orgfile', 'org', 'About the organisation', 1], ['morefile', 'more', 'Other file', 2]];
const text = (d, k, n) => String(typeof d.get(k) === 'string' ? d.get(k) : '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const line = (d, k, n) => String(typeof d.get(k) === 'string' ? d.get(k) : '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);

export async function handle(req, env, ctx) {
  if (req.method === 'GET') return json(200, { ready: Boolean(env.INBOX && env.EMAIL) });
  if (req.method !== 'POST') return json(405, { error: 'Not allowed.' });
  if (!env.INBOX || !env.EMAIL) return json(503, { error: 'unavailable' });
  const host = new URL(req.url).host; let from = '';
  try { from = new URL(req.headers.get('origin') || '').host } catch {}
  if (from !== host) return json(403, { error: 'Please send the form from our website.' });
  const size = Number(req.headers.get('content-length') || 0);
  if (!size || size > MAX + 65536) return json(413, { error: 'Your files are larger than 10 MB together. Please send smaller copies.' });
  if (env.LIMIT && !(await env.LIMIT.limit({ key: req.headers.get('cf-connecting-ip') || 'x' })).success) return json(429, { error: 'Please wait a minute, then press Send again.' });
  let d; try { d = await req.formData() } catch { return json(400, { error: 'The form did not arrive complete. Please press Send again.' }) }
  if (line(d, 'website', 50)) return json(200, { ok: true, ref: 'HM-00000' }); // filled in only by robots
  const name = line(d, 'name', 80), email = line(d, 'email', 120), phone = line(d, 'phone', 40), role = line(d, 'role', 120), style = line(d, 'style', 60), by = line(d, 'by', 40), advert = line(d, 'advert', 400);
  let note = String(typeof d.get('note') === 'string' ? d.get('note') : '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, 4000);
  // A need is a short label such as "CV revamp". A longer one is the client's own message (from the free ATS check), so it joins the note whole.
  const all = d.getAll('need').filter(x => typeof x === 'string').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const said = all.filter(x => x.length > 60).map(x => x.slice(0, 600)), needs = all.filter(x => x.length <= 60).slice(0, 10);
  if (said.length) { note = [...said, note].filter(Boolean).join('\n\n').slice(0, 4000); if (!needs.length && said.some(x => /\bCV\b/.test(x))) needs.push('CV revamp') }
  // Only a client applying now sends the job, the organisation, the website, other files and the cover letter choice.
  const applying = line(d, 'applying', 5), now = applying === 'yes', jd = now ? text(d, 'jd', 20000) : '', org = now ? text(d, 'org', 20000) : '', site = now ? line(d, 'site', 300) : '', extra = now ? text(d, 'extra', 4000) : '', letter = now ? line(d, 'letter', 5) : '';
  if (letter === 'yes' && !needs.some(x => /cover letter/i.test(x))) { if (!needs.length) needs.push('CV revamp'); needs.push('Cover letter') }
  const chat = line(d, 'via', 20) === 'whatsapp', ref = 'HM-' + (10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000);
  if (!name) return json(400, { error: 'Please add your name.', field: 'name' });
  if (chat && phone.replace(/\D/g, '').length < 9) return json(400, { error: 'Please check your WhatsApp number.', field: 'phone' });
  if (!(chat && !email) && !/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]{2,}$/.test(email)) return json(400, { error: 'Please check your email address.', field: 'email' });
  const files = []; for (const [k, role, label, most] of ROLES) { const l = (k === 'files' || now ? d.getAll(k) : []).filter(f => typeof f === 'object' && f.size); if (l.length > most) return json(400, { error: k === 'files' ? 'Please attach up to three files.' : 'Please attach fewer files.', field: k }); l.forEach(f => { f.role = role; f.label = label; files.push(f) }) }
  if (files.reduce((n, f) => n + f.size, 0) > MAX) return json(413, { error: 'Your files are larger than 10 MB together. Please send smaller copies.', field: 'files' });
  if (!chat && !files.length && !note && !needs.length && !jd) return json(400, { error: 'Please attach your CV or tell us what you need.', field: 'files' });
  const attachments = [];
  for (const f of files) {
    const t = TYPES[(f.name.split('.').pop() || '').toLowerCase()], buf = await f.arrayBuffer(), head = new Uint8Array(buf.slice(0, 4));
    if (!t || !t[1].every((b, i) => head[i] === b)) return json(400, { error: `We could not open ${f.name.slice(0, 60)}. Please attach a PDF, Word, text, JPG or PNG file.`, field: 'files' });
    attachments.push({ content: buf, filename: (f.role === 'cv' ? '' : f.label + ' - ') + f.name.replace(/[^\p{L}\p{N} ._()-]+/gu, '_').slice(-100), type: t[0], disposition: 'attachment', role: f.role });
  }
  let num = phone.replace(/\D/g, '').replace(/^00/, ''); if (/^0[17]\d{8}$/.test(num)) num = '254' + num.slice(1); // Kenyan numbers typed without the country code
  const chatLink = chat && !num.startsWith('0') ? `https://wa.me/${num}` : '', how = chat ? (chatLink ? `Answer ${name} on WhatsApp: ${chatLink}` : `Answer ${name} on WhatsApp: ${phone}`) : `Press Reply to answer ${name} directly.`;
  const rows = [['Reference', ref], ['Name', name], ['Email', email], [chat ? 'WhatsApp' : 'Phone or WhatsApp', phone], ['Aiming for', role], ['Applying for a job now', applying === 'yes' ? 'Yes' : applying === 'no' ? 'No' : ''], ['Cover letter wanted', letter === 'yes' ? 'Yes' : letter === 'no' ? 'No' : ''], ['Organisation website', site], ['Needs', needs.join(', ')], ['CV design', style], ['Closing date', by], ['Job advert', advert], ['Files', attachments.map(a => a.filename).join(', ') || 'None attached']].filter(r => r[1]);
  const parts = [['The job description', jd], ['About the organisation', org], ['Anything else from the client', extra]].filter(p => p[1]);
  // Without the copy the email still goes out, only without the button.
  // A cold sales offer (SEO, "errors on your website") is passed on marked, with no copy in the CV maker and no receipt.
  const sales = !files.length && pitch(role, note);
  let id = env.JOBS && !sales ? newId() : '';
  if (id) try { await job(env, id).save({ name, email, phone, role, style, by, advert, note, needs, ref, num, applying, jd, org, site, extra, letter }, attachments) } catch (e) { console.error('copy not kept', e && e.message); id = '' }
  const start = id ? `https://${host}/careers/cv-maker/?job=${id}` : '';
  try {
    await env.EMAIL.send({
      to: env.INBOX, from: { email: 'website@hatimintstudio.com', name: 'HatiMint Careers website' }, ...(email ? { replyTo: { email, name } } : {}),
      subject: (sales ? `Likely sales pitch: ${name}` : `${chat ? `WhatsApp request ${ref}` : 'CV request'}: ${name}${role ? `, ${role}` : ''}`).slice(0, 200),
      text: rows.map(r => r.join(': ')).join('\n') + `\n\nInstructions from the client:\n${note || 'None given'}\n\n${parts.map(p => `${p[0]}:\n${p[1]}\n\n`).join('')}${start ? `Start this CV, with the details and files already filled in:\n${start}\nThe link works for 30 days and opens only for HatiMint.\n\n` : ''}${how}${chat && email ? '\nOr press Reply to answer by email.' : ''}`,
      html: `<div style="font:16px/1.5 Arial,sans-serif;color:#14213d;max-width:640px"><h2 style="color:#1f6f78;margin:0 0 14px">${sales ? 'Likely sales pitch' : chat ? 'New WhatsApp request' : 'New CV request'}</h2>${sales ? '<p style="margin:0 0 14px;padding:10px 14px;background:#fff4e0;border-radius:8px">This reads like a cold sales offer (for example SEO or "errors on your website"), not a client order. No order receipt was sent and nothing was added to the CV maker. There is no need to reply.</p>' : ''}${start ? `<p style="margin:0 0 8px"><a href="${start}" style="display:inline-block;background:#1f6f78;color:#ffffff;font-weight:bold;font-size:18px;text-decoration:none;padding:15px 30px;border-radius:30px">Start this CV</a></p><p style="margin:0 0 20px;color:#4a5a6b;font-size:14px">Opens the CV maker with the details and files already filled in. The link works for 30 days and opens only for HatiMint.</p>` : ''}<table cellpadding="0" cellspacing="0" style="font-size:16px">${rows.map(r => `<tr><td style="padding:5px 22px 5px 0;vertical-align:top;color:#4a5a6b;white-space:nowrap">${r[0]}</td><td style="padding:5px 0"><b>${esc(r[1])}</b></td></tr>`).join('')}</table><h3 style="margin:24px 0 6px">Instructions from the client</h3><div style="white-space:pre-wrap;background:#e6f4ef;padding:16px 18px">${esc(note || 'None given')}</div>${parts.map(p => `<h3 style="margin:24px 0 6px">${p[0]}</h3><div style="white-space:pre-wrap;background:#f4f6f8;padding:16px 18px">${esc(p[1])}</div>`).join('')}<p style="color:#4a5a6b">${chatLink ? `<a href="${chatLink}" style="color:#1f6f78;font-weight:bold">Answer ${esc(name)} on WhatsApp</a>` : esc(how)}${chat && email ? `<br>Or press Reply to answer by email.` : ''}</p></div>`,
      attachments: attachments.map(({ role, ...a }) => a),
    });
  } catch (e) { console.error('send failed', e && e.code, e && e.message); if (id) await job(env, id).wipe().catch(() => {}); return json(502, { error: 'unavailable' }) }
  // The signed order receipt, for the page and for the client's email. The request is safe by now, so a fault here only leaves it out.
  let pdf = '';
  if (!sales) try {
    const x = { name, email, phone, role, needs, style, by: /^\d{4}-\d\d-\d\d$/.test(by) ? new Date(by + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : by, files: attachments.length, ref }, u = await order(env, `https://${host}`, x, await art(env).catch(() => null));
    pdf = b64(u); if (email) ctx.waitUntil(thank(env, x, u).catch(e => console.error('order receipt not emailed', e && e.message)));
  } catch (e) { console.error('no order receipt', e && e.message) }
  return json(200, { ok: true, ref, ...(pdf ? { pdf } : {}) });
}
