// app.mjs: the routes. Only wiring: rate limit -> lookup, import pipeline, health, break-it switches.
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { lookup } from './results/lookup.mjs';
import { rollback, size, exams } from './results/store.mjs';
import { allow, recordWrong, resetAll } from './security/rateLimit.mjs';
import { looksLikeId } from './security/checkId.mjs';
import { runImport } from './import/index.mjs';
import { subscribe } from './events/bus.mjs';
import { ping, setDown } from './adapters/dbAdapter.mjs';

const ADMIN_KEY = process.env.ADMIN_KEY || 'demo-admin'; // demo only: send it as header x-admin-key
const state = { lastImport: null };
subscribe('import-finished', (e) => { state.lastImport = e; console.log('[audit] import-finished', JSON.stringify(e)); });

const rssMB = () => Math.round(process.memoryUsage().rss / 1048576); // test harness only: memory in MB
const send = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
const readBody = (req) => new Promise((ok) => { let s = ''; req.on('data', (d) => (s += d)); req.on('end', () => ok(s)); });

export function createApp() {
  return http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://localhost');
    const client = req.headers['x-client-id'] || req.socket.remoteAddress;
    const exam = u.searchParams.get('exam') || 'exam1';

    if (u.pathname === '/result' && req.method === 'GET') {
      if (!allow(client)) return send(res, 429, { error: 'too many wrong tries, try later' });
      const seat = Number(u.searchParams.get('seat')), nid = u.searchParams.get('nid');
      const r = looksLikeId(nid) && Number.isInteger(seat) ? lookup(exam, seat, nid) : null;
      if (!r) { recordWrong(client); return send(res, 404, { error: 'not found' }); } // same answer for wrong seat and wrong ID
      return send(res, 200, r);
    }
    if (u.pathname === '/admin/health') {
      return send(res, 200, { ok: true, version: 'with-tactics', db: ping(), results: Object.fromEntries(exams().map((e) => [e, size(e)])), lastImport: state.lastImport, rssMB: rssMB() });
    }
    if (u.pathname.startsWith('/admin/')) {
      if (req.headers['x-admin-key'] !== ADMIN_KEY) return send(res, 401, { error: 'admin key needed' });
      if (u.pathname === '/admin/import' && req.method === 'POST') {
        const body = await readBody(req);
        const r = await runImport({ examId: exam, source: u.searchParams.get('file') || 'good', text: body || undefined });
        return send(res, r.ok ? 200 : 422, r);
      }
      if (u.pathname === '/admin/rollback' && req.method === 'POST') {
        const ok = rollback(exam);
        return send(res, ok ? 200 : 409, { rolledBack: ok, exam });
      }
      if (u.pathname === '/admin/db' && req.method === 'POST') { setDown(u.searchParams.get('down') === '1'); return send(res, 200, { db: ping() }); }
      if (u.pathname === '/admin/reset-limits' && req.method === 'POST') { resetAll(); return send(res, 200, { reset: true }); }
    }
    send(res, 404, { error: 'no route' });
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runImport({ examId: 'exam1', source: 'good' }); // load the night-before file at start
  const port = Number(process.env.PORT || 3000);
  createApp().listen(port, () => console.log(`exam-results v1 on http://localhost:${port}`));
}
