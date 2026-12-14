// api.js: the only place that talks to the server. Every function returns { code, body } and never throws.
// code 0 means the server could not be reached.
const STUDENTS = 5000; // the fake data has seats 1001 to 6000
const json = async (res) => { try { return await res.json(); } catch { return {}; } };
const enc = encodeURIComponent;

export async function getResult(seat, nid, clientId) {
  try {
    const res = await fetch(`/result?seat=${enc(seat)}&nid=${enc(nid)}`, { headers: clientId ? { 'x-client-id': clientId } : {} });
    return { code: res.status, body: await json(res) };
  } catch { return { code: 0, body: {} }; }
}
export async function getHealth() {
  try { const res = await fetch('/admin/health'); return { code: res.status, body: await json(res) }; }
  catch { return { code: 0, body: {} }; }
}
export async function adminPost(path, adminKey, { query = '', body } = {}) {
  try {
    const res = await fetch(`/admin/${path}${query}`, { method: 'POST', headers: { 'x-admin-key': adminKey }, body });
    return { code: res.status, body: await json(res) };
  } catch { return { code: 0, body: {} }; }
}
// Break-it helpers (they run in the browser, so they are quick checks, not the official measurement).
export async function loadTest(n = 200) {
  const runs = await Promise.all(Array.from({ length: n }, async () => {
    const i = Math.floor(Math.random() * STUDENTS), t = performance.now();
    const r = await getResult(1001 + i, String(29900000000000 + i));
    return { ms: performance.now() - t, ok: r.code === 200 };
  }));
  const ms = runs.map((r) => r.ms).sort((a, b) => a - b);
  return { n, avg: Math.round(ms.reduce((a, b) => a + b, 0) / n), p95: Math.round(ms[Math.floor(n * 0.95)]), failed: runs.filter((r) => !r.ok).length };
}
export async function guessTest(tries = 6) {
  const codes = [];
  for (let i = 0; i < tries; i++) codes.push((await getResult(1001, '29900000000099', 'ui-attacker')).code); // own client id: the student page is not blocked
  return codes;
}
