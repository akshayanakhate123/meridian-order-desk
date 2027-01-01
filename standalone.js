// Connects the page to /api/read and to normal browser downloads.
{
const GAP = window.DESK_GAP ?? 10000;   // Groq's free limits are per minute, so calls run one at a time.
const sleep = ms => new Promise(r => setTimeout(r, ms)), tell = t => { const s = document.getElementById('status'); if (s) s.textContent = t; };
let line = Promise.resolve(), last = 0;
async function ask(c, tries = 0) {
  const pause = last + GAP - Date.now();
  if (pause > 0) await sleep(pause);
  last = Date.now();
  const r = await fetch('/api/read', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c) });
  const d = await r.json().catch(() => ({ message: 'The server did not answer properly.' }));
  if (r.status === 429) {
    if (tries >= 3 || d.wait > 90) throw { code: 'rate_limited', message: d.message };
    const s = Math.ceil(d.wait) + 1;
    tell(`Groq's free limit is busy. Trying case ${c.id} again in ${s} seconds.`);
    await sleep(s * 1000);
    return ask(c, tries + 1);
  }
  if (!r.ok) throw { code: 'failed', message: d.message };
  return { text: d.text, modelApplied: d.model };
}
window.claude = { use: async name => name === 'sample' ? (prompt, options, c) => { const p = line.then(() => ask(c)); line = p.catch(() => {}); return p; }
  : name === 'downloads' ? { save: async ({ filename, data }) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'text/csv' })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } } : null };
fetch('/api/read').then(r => r.json()).then(d => tell(d.ready ? `Ready. Model: ${d.model}.` : 'GROQ_API_KEY is not set in Vercel. Add it, then deploy again.')).catch(() => tell('The server is not running. Use "Run without the live connection" at the bottom.'));
}
