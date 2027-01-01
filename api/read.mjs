// Asks a model on Groq to read one case. The API key stays on the server and never reaches the browser.
// The server builds the prompt itself, so visitors cannot use this key for other questions.
import '../engine.js';
const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const reply = (status, body, extra) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra } });
const clean = (v, n) => typeof v === 'string' && v.trim().length > 0 && v.length <= n;
const obj = properties => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const text = { type: 'string' }, maybe = t => ({ type: [t, 'null'] }), field = t => obj({ value: maybe(t), source: text, quote: text });
const SCHEMA = obj({
  sku: field('string'), units: field('number'), rate: field('number'),
  messages: { type: 'array', items: obj({ id: text, treatment: { type: 'string', enum: ['used', 'superseded', 'ignored'] }, reason: text }) },
  side_request: obj({ text: maybe('string'), source: maybe('string') })
});

export default {
  async fetch(request) {
    const key = process.env.GROQ_API_KEY;
    if (request.method === 'GET') return reply(200, { ready: !!key, model: MODEL });
    if (request.method !== 'POST') return reply(405, { message: 'Use POST.' });
    if (!key) return reply(503, { message: 'GROQ_API_KEY is not set in Vercel. Add it, then deploy again.' });
    let c;
    try { c = await request.json(); } catch { return reply(400, { message: 'The request is not valid JSON.' }); }
    const ok = c && /^[A-E]$/.test(c.id) && /^C\d{5}$/.test(c.customer) && /^PO-\d{3}$/.test(c.po) && Array.isArray(c.messages) && c.messages.length > 0 && c.messages.length <= 8
      && c.messages.every(m => m && /^[A-E]\d$/.test(m.id) && clean(m.time, 5) && clean(m.text, 1000));
    if (!ok) return reply(400, { message: 'Each case needs 1 to 8 messages, none empty and none over 1,000 characters.' });
    const body = { model: MODEL, max_completion_tokens: 2000, messages: [{ role: 'user', content: globalThis.Desk.buildPrompt(c) }],
      response_format: { type: 'json_schema', json_schema: { name: 'order_reading', strict: true, schema: SCHEMA } } };
    if (MODEL.startsWith('openai/gpt-oss')) { body.reasoning_effort = 'low'; body.include_reasoning = false; }
    let r, d;
    try {
      r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify(body) });
      d = await r.json();
    } catch { return reply(502, { message: 'Could not reach Groq.' }); }
    if (r.status === 429) return reply(429, { message: 'Groq limit reached.', wait: Number(r.headers.get('retry-after')) || 20 });
    if (r.status === 401) return reply(502, { message: 'Groq refused the API key. Check it in Vercel.' });
    if (!r.ok) return reply(502, { message: d?.error?.message || 'Groq returned an error.' });
    const answer = d.choices?.[0]?.message?.content;
    if (!answer) return reply(502, { message: 'The model returned no answer. Reason: ' + (d.choices?.[0]?.finish_reason || 'unknown') });
    return reply(200, { text: answer, model: d.model || MODEL });
  }
};
