// The last automatic helper. OVHcloud (France) needs no key and allows two requests a minute for each internet address,
// so this request goes straight from the browser. The client's name, email and phone are hidden first, as in worker/ai.js.
(function () {
const parse = t => { t = String(t).replace(/<think>[\s\S]*?<\/think>/g, ''); const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) return null; try { return JSON.parse(t.slice(a, b + 1)) } catch { return null } };
function hide(text) {
  const kept = [], swap = (real, token) => { const k = kept.find(x => x[1] === real); if (k) return k[0]; kept.push([token, real]); return token };
  // The name is in the form, or on the first line of a raw CV. It is hidden in capitals too.
  const line = (text.match(/\nThe (?:original )?CV(?:, for checking facts)?:\n\s*([^\n{]{4,60})/) || [])[1] || '', m = text.match(/"name":"((?:[^"\\]|\\.){3,80})"/);
  const names = [m && m[1], /^[\p{L}.'’-]+(?: [\p{L}.'’-]+){1,4}$/u.test(line.trim()) && !/curriculum|vitae|resume|r[eé]sum[eé]/i.test(line) ? line : ''].map(x => String(x || '').trim()).filter(x => /\s/.test(x) && !/^(candidate|full) name$/i.test(x));
  for (const x of names) { const proper = x === x.toUpperCase() ? x.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, c => c.toUpperCase()) : x; if (!kept.some(k => k[0] === 'Alex Candidate')) kept.push(['Alex Candidate', proper]); text = text.replace(new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'gi'), 'Alex Candidate') }
  text = text.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, x => swap(x, 'contact' + (kept.length + 1) + '@hidden.example'));
  text = text.replace(/\+?\(?\d[\d ()-]{7,20}\d/g, x => { const n = x.replace(/\D/g, ''); return n.length < 9 || n.length > 15 || /(?:19|20)\d\d\s*-\s*(?:19|20)\d\d/.test(x) ? x : swap(x, '0000000' + String(100 + kept.length)) });
  return { text, show: t => kept.reduce((a, [token, real]) => a.split(token).join(real), t) };
}
const wait = s => new Promise(r => setTimeout(r, s * 1000));
// After a full failure it rests for three minutes, so that a long job does not keep waiting for it.
let rest = 0;
window.HMSPARE = async function (q, note) {
  if (!q || Date.now() < rest || q.system.length + q.user.length > 60000) return null;
  const h = hide(q.user);
  for (let i = 0; i < 4; i++) {
    const r = await fetch('https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model: i % 2 ? 'Meta-Llama-3_3-70B-Instruct' : 'gpt-oss-120b', messages: [{ role: 'system', content: q.system }, { role: 'user', content: h.text }], max_tokens: 6000, temperature: 0.5, ...(i % 2 ? {} : { reasoning_effort: 'low' }) }) }).catch(() => null);
    if (r && r.ok) { const j = await r.json().catch(() => null), c = j && j.choices && j.choices[0] && j.choices[0].message, o = c && parse(h.show(c.content || '')); if (o) return { result: o, by: 'OVHcloud' } }
    else if (!r || r.status !== 429) { rest = Date.now() + 180000; return null }
    if (i < 3) { if (note) note(); await wait(i % 2 ? 31 : 1) }
  }
  rest = Date.now() + 180000; return null;
};
})();
