// app.mjs: the routes of the system exactly as the case study describes it.
// A student asks for a result with a seat number and a national ID; the exam office imports the results file.
// Nothing here protects against load, outages, bad files or attacks: those come later, as tactics.
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { lookup } from './results/lookup.mjs';
import { runImport } from './import/index.mjs';
import { isDown, setDown } from './fakes/fakeDb.mjs';

const rssMB = () => Math.round(process.memoryUsage().rss / 1048576); // test harness only: memory in MB
const send = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
const readBody = (req) => new Promise((ok) => { let s = ''; req.on('data', (d) => (s += d)); req.on('end', () => ok(s)); });
const dbState = () => (isDown() ? 'down' : 'up'); // test harness only

export function createApp() {
  return http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://localhost');
    const exam = u.searchParams.get('exam') || 'exam1';

    if (u.pathname === '/result' && req.method === 'GET') {
      const seat = Number(u.searchParams.get('seat')), nid = u.searchParams.get('nid');
      try {
        const r = await lookup(exam, seat, nid);
        if (!r) return send(res, 404, { error: 'not found' });
        return send(res, 200, r);
      } catch { return send(res, 503, { error: 'try again' }); } // the database failed
    }
    if (u.pathname === '/admin/import' && req.method === 'POST') {
      const body = await readBody(req);
      const r = await runImport({ examId: exam, source: u.searchParams.get('file') || 'good', text: body || undefined });
      return send(res, 200, r);
    }
    // test harness, not part of the system: health and the fake-database switch
    if (u.pathname === '/admin/health') return send(res, 200, { ok: true, version: 'without-tactics', db: dbState(), results: {}, rssMB: rssMB() });
    if (u.pathname === '/admin/db' && req.method === 'POST') { setDown(u.searchParams.get('down') === '1'); return send(res, 200, { db: dbState() }); }
    send(res, 404, { error: 'no route' });
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3000);
  createApp().listen(port, () => console.log(`exam-results (without tactics) on http://localhost:${port}`));
}
