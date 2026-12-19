// Writing help for the CV maker. Only signed-in pages reach ai(). Nothing is stored here.
const FREE = ['@cf/openai/gpt-oss-120b', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
// Copying facts into a form is simple work, so it uses a lighter model and less of the daily allowance.
const SMALL = '@cf/openai/gpt-oss-20b';
const out = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
// Models answer in slightly different shapes.
const words = r => { if (!r) return ''; if (typeof r.response === 'string') return r.response; if (r.response) return JSON.stringify(r.response); const c = r.choices && r.choices[0] && r.choices[0].message; if (c && c.content) return typeof c.content === 'string' ? c.content : JSON.stringify(c.content); if (r.output_text) return r.output_text; return (r.output || []).filter(o => o.type === 'message').flatMap(o => o.content || []).map(c => c.text || '').join('') };
const parse = t => { t = String(t).replace(/<think>[\s\S]*?<\/think>/g, ''); const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) return null; try { return JSON.parse(t.slice(a, b + 1)) } catch { return null } };
async function claude(env, system, user) {
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: 'claude-sonnet-5-5', max_tokens: 8000, system, messages: [{ role: 'user', content: user }] }) });
  if (!r.ok) throw new Error('claude ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return (await r.json()).content.filter(c => c.type === 'text').map(c => c.text).join('');
}
async function free(env, system, user, tried, small) {
  for (const model of small ? [SMALL, ...FREE] : FREE) {
    try {
      const r = await env.AI.run(model, { messages: [{ role: 'system', content: system }, { role: 'user', content: user }], max_tokens: 6000, temperature: 0.4 }), j = parse(words(r));
      if (j) return { j, model }; tried.push(model + ': no JSON in ' + JSON.stringify(r).slice(0, 300));
    } catch (e) { tried.push(model + ': ' + (e && e.message)) }
  }
  return null;
}
// Backups, tried in this order when the Cloudflare allowance is used up. Each one works as soon as its secret is set.
// Every model has an allowance of its own. Left out on purpose: Gemini's free tier (people may read the text), NVIDIA and Cohere (no business use).
const GROQ = 'https://api.groq.com/openai/v1/chat/completions', SAMBA = 'https://api.sambanova.ai/v1/chat/completions', ROUTER = 'https://openrouter.ai/api/v1/chat/completions', OVH = 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', VERCEL = 'https://ai-gateway.vercel.sh/v1/chat/completions';
// These models can spend the whole answer thinking, so thinking is off.
const CALM = { chat_template_kwargs: { enable_thinking: false } };
export const BACKUPS = [
  { n: 'Vercel, Claude Haiku', key: 'AI_GATEWAY_API_KEY', url: VERCEL, model: 'anthropic/claude-haiku-4.5' },
  { n: 'SambaNova, GPT-OSS 120B', key: 'SAMBANOVA_API_KEY', url: SAMBA, model: 'gpt-oss-120b' },
  { n: 'Groq, GPT-OSS 120B', key: 'GROQ_API_KEY', url: GROQ, model: 'openai/gpt-oss-120b', room: 7800, more: { reasoning_effort: 'low' } },
  { n: 'Groq, Qwen 3.8', key: 'GROQ_API_KEY', url: GROQ, model: 'qwen/qwen3.8-27b', room: 7800, more: { reasoning_effort: 'none' } },
  { n: 'OpenRouter, Qwen 3.8', key: 'OPENROUTER_API_KEY', url: ROUTER, model: 'qwen/qwen3.8-27b:free', more: { reasoning: { enabled: false }, provider: { data_collection: 'deny' } } },
  { n: 'SambaNova, Gemma 4', key: 'SAMBANOVA_API_KEY', url: SAMBA, model: 'gemma-4-31B-it' },
  { n: 'OpenRouter, Apodex', key: 'OPENROUTER_API_KEY', url: ROUTER, model: 'apodex/apodex-1.1-mini:free', more: { provider: { data_collection: 'deny' } } },
  { n: 'Groq, GPT-OSS 20B', key: 'GROQ_API_KEY', url: GROQ, model: 'openai/gpt-oss-20b', room: 7800, more: { reasoning_effort: 'low' } },
  // OVHcloud (France) needs no key for two requests a minute for each model, and says it keeps and trains on nothing.
  { n: 'OVHcloud, Qwen 3.5 397B', url: OVH, model: 'Qwen3.5-397B-A17B', more: CALM },
  { n: 'OVHcloud, DeepSeek V4.1 Flash', url: OVH, model: 'DeepSeek-V4.1-Flash-1017' },
  { n: 'OVHcloud, GPT-OSS 120B', url: OVH, model: 'gpt-oss-120b', more: { reasoning_effort: 'low' } },
  { n: 'OVHcloud, Qwen 3.8', url: OVH, model: 'Qwen3.8-27B', more: CALM },
  { n: 'OVHcloud, Llama 3.3', url: OVH, model: 'Meta-Llama-3_3-70B-Instruct' },
  { n: 'OVHcloud, Mistral Small', url: OVH, model: 'Mistral-Small-3.2-24B-Instruct-2506' },
  { n: 'Cerebras, GPT-OSS 120B', key: 'CEREBRAS_API_KEY', url: 'https://api.cerebras.ai/v1/chat/completions', model: 'gpt-oss-120b' },
  { n: 'Scaleway, GPT-OSS 120B', key: 'SCALEWAY_API_KEY', url: 'https://api.scaleway.ai/v1/chat/completions', model: 'gpt-oss-120b' },
  { n: 'Baseten, GPT-OSS 120B', key: 'BASETEN_API_KEY', url: 'https://inference.baseten.co/v1/chat/completions', model: 'openai/gpt-oss-120b' },
  { n: 'Z.ai, GLM 4.7 Flash', key: 'ZAI_API_KEY', url: 'https://api.z.ai/api/paas/v4/chat/completions', model: 'glm-4.7-flash' },
  { n: 'Vercel, GPT-OSS 120B', key: 'AI_GATEWAY_API_KEY', url: VERCEL, model: 'openai/gpt-oss-120b' },
];
// The client's name, email addresses and phone numbers never reach a backup. They are put back in the answer.
export function hide(text) {
  const kept = [], swap = (real, token) => { const k = kept.find(x => x[1] === real); if (k) return k[0]; kept.push([token, real]); return token };
  // The name is in the form, or on the first line of a raw CV. It is hidden in capitals too.
  const line = (text.match(/\nThe (?:original )?CV(?:, for checking facts)?:\n\s*([^\n{]{4,60})/) || [])[1] || '', m = text.match(/"name":"((?:[^"\\]|\\.){3,80})"/);
  const names = [m && m[1], /^[\p{L}.'’-]+(?: [\p{L}.'’-]+){1,4}$/u.test(line.trim()) && !/curriculum|vitae|resume|r[eé]sum[eé]/i.test(line) ? line : ''].map(x => String(x || '').trim()).filter(x => /\s/.test(x) && !/^(candidate|full) name$/i.test(x));
  for (const x of names) { const proper = x === x.toUpperCase() ? x.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, c => c.toUpperCase()) : x; if (!kept.some(k => k[0] === 'Alex Candidate')) kept.push(['Alex Candidate', proper]); text = text.replace(new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'gi'), 'Alex Candidate') }
  text = text.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, x => swap(x, 'contact' + (kept.length + 1) + '@hidden.example'));
  text = text.replace(/\+?\(?\d[\d ()-]{7,20}\d/g, x => { const n = x.replace(/\D/g, ''); return n.length < 9 || n.length > 15 || /(?:19|20)\d\d\s*-\s*(?:19|20)\d\d/.test(x) ? x : swap(x, '0000000' + String(100 + kept.length)) });
  return { text, show: t => kept.reduce((a, [token, real]) => a.split(token).join(real), t) };
}
export async function backup(env, b, system, user, max) {
  // Groq counts the request and the space for the answer against one small limit for each minute.
  const size = Math.ceil((system.length + user.length) / 3.8), room = b.room ? Math.min(max, b.room - size) : max;
  if (room < Math.min(max, 2000)) throw new Error('request too big for it');
  const r = await fetch(b.url, { method: 'POST', signal: AbortSignal.timeout(100000), headers: { 'content-type': 'application/json', ...(b.key ? { authorization: 'Bearer ' + env[b.key] } : {}) }, body: JSON.stringify({ model: b.model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], max_tokens: room, temperature: 0.5, ...b.more }) });
  if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 160));
  return words(await r.json());
}
async function backups(env, system, user, tried) {
  const list = BACKUPS.filter(b => !b.key || env[b.key]); if (!list.length) return null;
  const h = hide(user);
  for (const b of list) try { const j = parse(h.show(await backup(env, b, system, h.text, 6000))); if (j) return { j, by: b.n }; tried.push(b.n + ': no JSON') } catch (e) { tried.push(b.n + ': ' + (e && e.message)) }
  return null;
}
// One tiny request to each backup, so the person can see which ones work.
async function test(env) {
  return Promise.all(BACKUPS.map(async b => {
    if (b.key && !env[b.key]) return { n: b.n, key: b.key, state: 'off' };
    try { const t = await backup(env, b, 'Answer with one JSON object.', 'Return {"ok":true}', 300); return { n: b.n, key: b.key, state: 'works', empty: !t } } catch (e) { const m = String(e && e.message); return { n: b.n, key: b.key, state: /^(401|403)/.test(m) ? 'key' : /^429/.test(m) ? 'used' : 'down', why: m.slice(0, 120) } }
  }));
}
export async function write(env, system, user, small) {
  const tried = [];
  if (env.ANTHROPIC_API_KEY) try { const j = parse(await claude(env, system, user)); if (j) return { result: j, by: 'Claude', tried } } catch (e) { tried.push(e.message) }
  if (env.AI) { const f = await free(env, system, user, tried, small); if (f) return { result: f.j, by: f.model, tried } }
  const s = await backups(env, system, user, tried); if (s) return { result: s.j, by: s.by, tried };
  if (tried.length) console.error('writing help failed', tried.join(' | '));
  return { tried };
}
export async function ai(req, env, url) {
  if (req.method === 'GET' && url.searchParams.has('test')) return out(200, { backups: await test(env) });
  if (req.method === 'GET') return out(200, { claude: Boolean(env.ANTHROPIC_API_KEY), free: Boolean(env.AI) });
  if (req.method !== 'POST' || req.headers.get('origin') !== url.origin) return out(403, { error: 'Not allowed.' });
  const d = await req.json().catch(() => null);
  if (!d || typeof d.system !== 'string' || typeof d.user !== 'string' || d.system.length + d.user.length > 60000) return out(400, { error: 'That is too much text for one request.' });
  const r = await write(env, d.system, d.user, d.size === 'small');
  if (r.result) return out(200, { result: r.result, by: r.by });
  return out(503, { error: r.tried.some(t => /neuron|allocation|limit|429/i.test(t)) ? 'limit' : 'busy' });
}
