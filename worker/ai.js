// Writing help for the CV maker. Only signed-in pages reach ai(). Nothing is stored here.
const FREE = ['@cf/openai/gpt-oss-120b', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
const out = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
// Models answer in slightly different shapes.
const words = r => { if (!r) return ''; if (typeof r.response === 'string') return r.response; if (r.response) return JSON.stringify(r.response); const c = r.choices && r.choices[0] && r.choices[0].message; if (c && c.content) return typeof c.content === 'string' ? c.content : JSON.stringify(c.content); if (r.output_text) return r.output_text; return (r.output || []).filter(o => o.type === 'message').flatMap(o => o.content || []).map(c => c.text || '').join('') };
const parse = t => { t = String(t).replace(/<think>[\s\S]*?<\/think>/g, ''); const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) return null; try { return JSON.parse(t.slice(a, b + 1)) } catch { return null } };
async function claude(env, system, user) {
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: 'claude-sonnet-5-5', max_tokens: 8000, system, messages: [{ role: 'user', content: user }] }) });
  if (!r.ok) throw new Error('claude ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return (await r.json()).content.filter(c => c.type === 'text').map(c => c.text).join('');
}
async function free(env, system, user, tried) {
  for (const model of FREE) {
    try {
      const r = await env.AI.run(model, { messages: [{ role: 'system', content: system }, { role: 'user', content: user }], max_tokens: 6000, temperature: 0.4 }), j = parse(words(r));
      if (j) return { j, model }; tried.push(model + ': no JSON in ' + JSON.stringify(r).slice(0, 300));
    } catch (e) { tried.push(model + ': ' + (e && e.message)) }
  }
  return null;
}
async function write(env, system, user) {
  const tried = [];
  if (env.ANTHROPIC_API_KEY) try { const j = parse(await claude(env, system, user)); if (j) return { result: j, by: 'Claude', tried } } catch (e) { tried.push(e.message) }
  if (env.AI) { const f = await free(env, system, user, tried); if (f) return { result: f.j, by: f.model, tried } }
  if (tried.length) console.error('writing help failed', tried.join(' | '));
  return { tried };
}
export async function ai(req, env, url) {
  if (req.method === 'GET') return out(200, { claude: Boolean(env.ANTHROPIC_API_KEY), free: Boolean(env.AI) });
  if (req.method !== 'POST' || req.headers.get('origin') !== url.origin) return out(403, { error: 'Not allowed.' });
  const d = await req.json().catch(() => null);
  if (!d || typeof d.system !== 'string' || typeof d.user !== 'string' || d.system.length + d.user.length > 60000) return out(400, { error: 'That is too much text for one request.' });
  const r = await write(env, d.system, d.user);
  if (r.result) return out(200, { result: r.result, by: r.by });
  return out(503, { error: r.tried.some(t => /neuron|allocation|limit|429/i.test(t)) ? 'limit' : 'busy' });
}
// Temporary check that the models answer. Removed after testing.
export async function test(req, env) {
  const u = new URL(req.url), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(u.searchParams.get('k') || '')))].map(x => x.toString(16).padStart(2, '0')).join('');
  if (h !== 'ec6457ccbcedb3433e756d64db91409297d5024d05f43f93af36f48c1c2acb61') return new Response('Not found.', { status: 404 });
  const t = Date.now(), r = await write(env, u.searchParams.get('s') || 'Answer only with JSON.', u.searchParams.get('u') || 'Return {"ok":true}');
  return out(200, { ...r, ms: Date.now() - t });
}
