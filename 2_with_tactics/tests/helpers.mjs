// helpers.mjs: shared by the scenario tests. Starts the app on a free port with the night-before file loaded.
export const admin = { 'x-admin-key': 'demo-admin' };
export async function start({ failRate = '0' } = {}) {
  process.env.DB_FAIL_RATE = failRate; // set before the app modules load; '0.1' is the fake database's normal behaviour
  const { createApp } = await import('../src/app.mjs');
  const { runImport } = await import('../src/import/index.mjs');
  await runImport({ examId: 'exam1', source: 'good' });
  const server = createApp();
  await new Promise((r) => server.listen(0, r));
  return { server, base: `http://localhost:${server.address().port}` };
}
export const csv = (rows) => 'seat,nid,name,total\n' + rows.join('\n');
