// The order receipt a client gets straight after sending the form: one A4 page on the HatiMint letterhead, signed, dated and stamped "Received".
// The page is drawn here, so that the signature and the stamp are never given out as files of their own.
import { FONTS, LOGO, LOGO2 } from './ackdata.js';
import { mail } from './asks.js';
const W = 595.28, H = 841.89, MX = 41.5, N = '0.078 0.129 0.239', T = '0.122 0.435 0.471', M = '0.902 0.957 0.937', G = '0.227 0.275 0.345';
const HIGH = { '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, 'Š': 138, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153, 'š': 154, 'œ': 156, 'ž': 158, 'Ÿ': 159 }, NEAR = { 'Ł': 'L', 'ł': 'l', 'Đ': 'D', 'đ': 'd', 'ı': 'i', 'Ħ': 'H', 'ħ': 'h', 'Ŋ': 'N', 'ŋ': 'n', 'ʼ': "'", '′': "'" };
// Letters outside the fonts lose their accent, so that a name is never left with gaps.
const codes = s => [...s].flatMap(c => { const n = c.codePointAt(0); if (n >= 32 && n < 127 || n > 160 && n < 256) return [n]; if (HIGH[c]) return [HIGH[c]]; if (n === 160) return [32]; if (NEAR[c]) return [NEAR[c].charCodeAt(0)]; const b = c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return b && b !== c && b.charCodeAt(0) < 127 ? [...b].map(x => x.charCodeAt(0)) : [63] });
const wide = (s, f, z, sp = 0) => codes(s).reduce((a, c) => a + FONTS[f].w[c - 32] * z / 1000 + sp, 0);
const wrap = (s, f, z, max) => { const o = ['']; for (let w of s.split(/\s+/)) { while (wide(w, f, z) > max) { let i = w.length; while (i > 1 && wide(w.slice(0, i), f, z) > max) i--; if (o[o.length - 1]) o.push(''); o[o.length - 1] = w.slice(0, i); o.push(''); w = w.slice(i) } const q = (o[o.length - 1] + ' ' + w).trim(); if (wide(q, f, z) > max) o.push(w); else o[o.length - 1] = q } return o.filter(Boolean) };
let fonts = null;
const squash = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
async function load(env, origin) {
  if (fonts) return fonts; const o = {};
  for (const k of Object.keys(FONTS)) { const r = await env.ASSETS.fetch(new Request(`${origin}/careers/report/lib/${FONTS[k].file}`)); if (!r.ok) throw new Error('font ' + r.status); const b = new Uint8Array(await r.arrayBuffer()); o[k] = { n: b.length, z: await squash(b) } }
  return fonts = o;
}
const clock = (t, o) => new Date(t).toLocaleString('en-GB', { timeZone: 'Africa/Nairobi', ...o });
// x: name, email, phone, role, needs, style, by, files, ref. For HatiMint Studio: studio, name, business, email, phone, needs, ref. art: the signature and the stamp as JPEG, or null. The stamp alone may be missing.
export async function order(env, origin, x, art, now = Date.now()) {
  const F = await load(env, origin), c = []; let y;
  const put = (s, px, py, f = 'R', z = 10, col = N, sp = 0) => c.push(`BT ${col} rg /${f} ${z} Tf ${sp} Tc 1 0 0 1 ${px.toFixed(2)} ${(H - py).toFixed(2)} Tm <${codes(s).map(n => n.toString(16).padStart(2, '0')).join('')}> Tj ET`);
  const right = (s, py, f, z, col, sp = 0) => put(s, W - MX - wide(s, f, z, sp) + sp, py, f, z, col, sp), rect = (a, b, w, h, col) => c.push(`${col} rg ${a} ${(H - b - h).toFixed(2)} ${w} ${h} re f`), rule = (a, b, w, t, col) => rect(a, b, w, t, col);
  const para = (s, px, max, f = 'R', z = 10.4, gap = 15.6, col = N) => { for (const l of wrap(s, f, z, max)) { put(l, px, y, f, z, col); y += gap } };
  const day = clock(now, { day: 'numeric', month: 'long', year: 'numeric' }), time = clock(now, { hour: '2-digit', minute: '2-digit' }), first = x.name.split(/\s+/)[0];
  rect(0, 0, W, 142, M); rect(0, 142, W, 2.4, T);
  const st = Boolean(x.studio);
  c.push(st ? `q 0.553 0 0 0.553 ${MX - 2} ${(H - 108).toFixed(2)} cm ${LOGO2} Q` : `q 0.418 0 0 0.418 ${MX - 1} ${(H - 113.5).toFixed(2)} cm ${LOGO} Q`); put(st ? 'Make your mark.' : 'Your career, freshly minted.', MX, 126.5, 'R', 9.8, T);
  right('ORDER RECEIPT', 52, 'T', 21, N, 2.2);
  [['Order No.: ', x.ref], ['Date: ', day], ['Time: ', time + ', Nairobi'], ['Status: ', 'Received']].forEach(([k, v], i) => { const py = 74 + i * 15.2, w = wide(v, 'R', 9.3); put(v, W - MX - w, py, 'R', 9.3); put(k, W - MX - w - wide(k, 'B', 9.3), py, 'B', 9.3) });
  y = 182; put(`Dear ${first},`, MX, y, 'B', 11.5); y += 23;
  para(`Thank you for choosing ${st ? 'HatiMint Studio' : 'HatiMint'}. We have received your request, and we are thrilled to work with you.`, MX, W - 2 * MX); y += 7;
  para('Our team will read what you sent, and you will hear from us soon, with a clear price. No work starts until you agree to it.', MX, W - 2 * MX); y += 14;
  put('YOUR REQUEST', MX, y, 'B', 9, T, 1.7); y += 7; rule(MX, y, W - 2 * MX, .8, '0.56 0.725 0.682'); y += 18;
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  [['Name', x.name], ['Business or event', cut(x.business || '', 110)], ['Email', x.email], ['WhatsApp or phone', x.phone], ['Aiming for', cut(x.role || '', 110)], ['You asked for', cut(x.needs.join(', '), 230)], ['CV design', x.style], ['Closing date', x.by], ['Files received', st ? '' : x.files ? `${x.files} ${x.files === 1 ? 'file' : 'files'}` : 'None yet']].filter(r => r[1]).forEach(([k, v]) => { put(k, MX, y, 'R', 10, G); for (const l of wrap(v, 'B', 10, W - 2 * MX - 132)) { put(l, MX + 132, y, 'B', 10); y += 14.4 } y += 4.2; rule(MX, y - 10.5, W - 2 * MX, .4, '0.85 0.89 0.88'); y += 3.4 });
  y += 10; const note = wrap('This confirms that we have received your request. It is not an invoice, and no payment has been taken.', 'R', 9.6, W - 2 * MX - 24), nh = note.length * 14 + 14; rect(MX, y, W - 2 * MX, nh, '0.957 0.973 0.969'); rect(MX, y, 3, nh, T); note.forEach((l, i) => put(l, MX + 14, y + 17.5 + i * 14, 'R', 9.6)); y += nh + 20;
  const S = 136, sx = W - MX - 203, base = Math.max(y + 74, 628); // signature line
  if (art && art.stamp) {
    const cx = sx - S / 2 + 8, cy = base + 2, a = .2, off = 78 / 760 * S, t = clock(now, { day: '2-digit', month: 'short', year: 'numeric' }).replace('Sept', 'Sep').toUpperCase(), z = 5.5, tw = wide(t, 'B', z, .5), C = Math.cos(a), D = Math.sin(a), px = cx + D * off - C * tw / 2, py = H - cy - C * off - D * tw / 2;
    c.push(`q ${S} 0 0 ${S} ${(cx - S / 2).toFixed(2)} ${(H - cy - S / 2).toFixed(2)} cm /Stamp Do Q`, `BT 0.753 0.157 0.176 rg /B ${z} Tf .5 Tc ${C.toFixed(4)} ${D.toFixed(4)} ${(-D).toFixed(4)} ${C.toFixed(4)} ${px.toFixed(2)} ${py.toFixed(2)} Tm <${codes(t).map(n => n.toString(16).padStart(2, '0')).join('')}> Tj ET`);
  }
  if (art) {
    const gh = 182 * art.sig.h / art.sig.w; c.push(`q 182 0 0 ${gh.toFixed(2)} ${sx + 14} ${(H - base + 4).toFixed(2)} cm /Sig Do Q`);
  }
  rule(sx, base, 203, .9, N); put('HatiMint Team', sx, base + 16, 'B', 9.6); put(st ? 'HatiMint Studio' : 'Career and Professional Services', sx, base + 29, 'R', 9.2); put('Signed ' + day, sx, base + 42, 'R', 9.2, G);
  rule(MX, 776, W - 2 * MX, .5, '0.81 0.85 0.84'); put('Questions? Email sema@hatimintstudio.com, or WhatsApp or call +254 702 337 830.', MX, 791, 'R', 8.6); put('HatiMint', MX, 804, 'B', 8.6); put(st ? ' Studio · Websites, branding and print · www.hatimintstudio.com' : ' · Career and Professional Services · www.hatimintstudio.com/careers', MX + wide('HatiMint', 'B', 8.6), 804, 'R', 8.6);
  // The file itself
  const enc = new TextEncoder(), out = [], at = []; let n = 0; const add = b => { b = typeof b === 'string' ? enc.encode(b) : b; out.push(b); n += b.length }, obj = (i, d, s) => { at[i] = n; add(`${i} 0 obj\n${d}\n`); if (s) { add('stream\n'); add(s); add('\nendstream\n') } add('endobj\n') };
  add('%PDF-1.5\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const body = await squash(enc.encode(c.join('\n'))), keys = Object.keys(FONTS), jpg = (i, a) => obj(i, `<</Type/XObject/Subtype/Image/Width ${a.w}/Height ${a.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${a.b.length}>>`, a.b);
  obj(1, '<</Type/Catalog/Pages 2 0 R/Lang(en)>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents 4 0 R/Resources<</Font<<${keys.map((k, i) => `/${k} ${6 + i * 3} 0 R`).join('')}>>${art ? `/XObject<<${art.stamp ? '/Stamp 20 0 R' : ''}/Sig 21 0 R>>` : ''}>>>>`);
  obj(4, `<</Filter/FlateDecode/Length ${body.length}>>`, body); obj(5, `<</Title(HatiMint order receipt ${x.ref})/Author(HatiMint)>>`);
  keys.forEach((k, i) => { const f = FONTS[k], nm = 'HMINTA+' + f.file.replace(/\W|ttf$/g, ''), j = 6 + i * 3; obj(j, `<</Type/Font/Subtype/TrueType/BaseFont/${nm}/Encoding/WinAnsiEncoding/FirstChar 32/LastChar 255/Widths[${f.w.join(' ')}]/FontDescriptor ${j + 1} 0 R>>`); obj(j + 1, `<</Type/FontDescriptor/FontName/${nm}/Flags 32/FontBBox[${f.box.join(' ')}]/ItalicAngle 0/Ascent ${f.asc}/Descent ${f.desc}/CapHeight 700/StemV ${k === 'R' ? 80 : 140}/FontFile2 ${j + 2} 0 R>>`); obj(j + 2, `<</Filter/FlateDecode/Length ${F[k].z.length}/Length1 ${F[k].n}>>`, F[k].z) });
  if (art) { if (art.stamp) jpg(20, art.stamp); jpg(21, art.sig) }
  const start = n, size = 22; let xr = `xref\n0 ${size}\n0000000000 65535 f \n`; for (let i = 1; i < size; i++) xr += at[i] === undefined ? '0000000000 00000 f \n' : String(at[i]).padStart(10, '0') + ' 00000 n \n'; add(`${xr}trailer\n<</Size ${size}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${start}\n%%EOF\n`);
  const all = new Uint8Array(n); let p = 0; for (const b of out) { all.set(b, p); p += b.length } return all;
}
export const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s) };
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// A name that is really a web address or a message is not repeated in an email, so that the form cannot be used to send someone else's words.
const plain = s => !/https?:|www\.|[.]\w{2,}\/|[@<>\d]/i.test(s) && s.length <= 60;
export async function thank(env, x, pdf) {
  if (!plain(x.name)) return;
  const first = x.name.split(/\s+/)[0], l = [`Dear ${first},`, `Thank you for choosing ${x.studio ? 'HatiMint Studio' : 'HatiMint'}. We have received your request, and we are thrilled to work with you.`, 'Our team will read what you sent, and you will hear from us soon, with a clear price. No work starts until you agree to it.', `Your order number is ${x.ref}. Your ${x.studio ? "" : "signed "}order receipt is attached.`, 'If you want to add something, reply to this email and it will reach us at sema@hatimintstudio.com.', 'Warm regards,\nHatiMint Team'];
  await mail(env, x.email, `We have your request, ${first} (${x.ref})`, l.join('\n\n'), `<div style="font:16px/1.6 Arial,sans-serif;color:#14213d;max-width:560px">${l.map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}<p style="color:#4a5a6b;font-size:14px">${x.studio ? 'HatiMint Studio<br>www.hatimintstudio.com' : 'HatiMint Career and Professional Services<br>www.hatimintstudio.com/careers'}</p></div>`, { name: `HatiMint order receipt ${x.ref}.pdf`, b64: b64(pdf) }, x.studio ? 'HatiMint Studio' : undefined);
}
