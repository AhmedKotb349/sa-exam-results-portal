import { useState } from 'react';
import { adminPost } from '../api.js';
import { useLang } from '../i18n.jsx';

// Admin console: import (good sample, bad sample, own CSV), rollback, database switch, clear rate-limit blocks.
export default function AdminPanel({ adminKey }) {
  const { t } = useLang();
  const [exam, setExam] = useState('exam1');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Runs one admin call and turns the answer into a message. Returns the result, or null if it could not run.
  async function call(path, opts) {
    if (!adminKey) { setMsg(t('needKey')); return null; }
    setBusy(true);
    const r = await adminPost(path, adminKey, opts);
    setBusy(false);
    if (r.code === 0) { setMsg(t('err0')); return null; }
    if (r.code === 401) { setMsg(t('unauthorized')); return null; }
    return r;
  }
  const examQuery = `?exam=${encodeURIComponent(exam)}`;

  async function doImport(file, text) {
    const r = await call('import', { query: file ? `${examQuery}&file=${file}` : examQuery, body: text });
    if (!r) return;
    if (r.code === 200) setMsg(t('importOk', { rows: r.body.rows }));
    else setMsg(`${t('importRejected', { n: r.body.problemCount })} ${t('problemsList')} ${(r.body.problems || []).slice(0, 3).join('; ')}`);
  }
  async function onFile(e) {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) await doImport(null, await f.text());
  }
  async function doRollback() {
    const r = await call('rollback', { query: examQuery });
    if (r) setMsg(r.code === 200 ? t('rolledBack') : r.code === 404 ? t('notAvailable') : t('nothingToRoll'));
  }
  async function setDb(down) {
    const r = await call('db', { query: `?down=${down ? 1 : 0}` });
    if (r) setMsg(t('dbIsNow', { state: t(r.body.db === 'up' ? 'up' : 'down') }));
  }
  async function resetLimits() {
    const r = await call('reset-limits');
    if (r) setMsg(r.code === 200 ? t('limitsCleared') : t('notAvailable'));
  }

  return (
    <section className="card">
      <h2>{t('adminTitle')}</h2>
      <label htmlFor="exam">{t('examId')}</label>
      <input id="exam" value={exam} onChange={(e) => setExam(e.target.value.trim() || 'exam1')} />
      <div className="row">
        <button type="button" disabled={busy} onClick={() => doImport('good')}>{t('importGood')}</button>
        <button type="button" disabled={busy} onClick={() => doImport('bad')}>{t('importBad')}</button>
        <label className="button" htmlFor="csv">{t('uploadCsv')}</label>
        <input id="csv" type="file" accept=".csv,text/csv" onChange={onFile} className="hidden" />
        <button type="button" disabled={busy} onClick={doRollback}>{t('rollback')}</button>
      </div>
      <div className="row">
        <button type="button" disabled={busy} onClick={() => setDb(true)}>{t('dbOff')}</button>
        <button type="button" disabled={busy} onClick={() => setDb(false)}>{t('dbOn')}</button>
        <button type="button" disabled={busy} onClick={resetLimits}>{t('resetLimits')}</button>
      </div>
      <p role="status" aria-live="polite" className="msg">{msg}</p>
    </section>
  );
}
