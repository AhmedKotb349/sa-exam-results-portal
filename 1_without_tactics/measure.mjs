// measure.mjs: scenario P1 only. Sends 200 lookups at once and prints the timings.
// (Adapted from the starter. The Postman Collection Runner sends requests one after another,
// so it cannot do the "200 at once" run.)  Run:  node measure.mjs [http://localhost:3000]
const N = 200, base = process.argv[2] || 'http://localhost:3000';
const STUDENTS = Number(process.env.STUDENTS || 5000);
const pick = () => { const i = Math.floor(Math.random() * STUDENTS); return `${base}/result?seat=${1001 + i}&nid=${29900000000000 + i}`; };
const results = await Promise.all(Array.from({ length: N }, async () => {
  const t = Date.now();
  try { const res = await fetch(pick()); return { ms: Date.now() - t, ok: res.ok }; }
  catch { return { ms: Date.now() - t, ok: false }; }
}));
const ms = results.map((r) => r.ms).sort((a, b) => a - b);
console.log('average:', Math.round(ms.reduce((a, b) => a + b) / N), 'ms');
console.log('95% under:', ms[Math.floor(N * 0.95)], 'ms');
console.log('failed:', results.filter((r) => !r.ok).length, 'of', N);
console.log('proposed target: 95% under 300 ms, 0 failed (replace after TA interview)');
