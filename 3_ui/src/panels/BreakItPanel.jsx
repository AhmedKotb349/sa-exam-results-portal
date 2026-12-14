import { useState } from 'react';
import { adminPost, guessTest, loadTest } from '../api.js';
import { useLang } from '../i18n.jsx';

// Break-it panel for the defense: 200 lookups, 6 wrong guesses, the bad import. Quick browser checks only.
export default function BreakItPanel({ adminKey }) {
  const { t } = useLang();
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(fn) { setBusy(true); setOut(t('running')); setOut(await fn()); setBusy(false); }
  const load = () => run(async () => { const r = await loadTest(200); return t('loadResult', r) + '\n' + t('proposedTarget'); });
  const guess = () => run(async () => t('guessResult', { codes: (await guessTest(6)).join(', ') }) + '\n' + t('guessHint'));
  const badImport = () => run(async () => {
    if (!adminKey) return t('needKey');
    const r = await adminPost('import', adminKey, { query: '?file=bad' });
    if (r.code === 0) return t('err0');
    if (r.code === 401) return t('unauthorized');
    return r.code === 200 ? t('importOk', { rows: r.body.rows }) : t('importRejected', { n: r.body.problemCount }); // the baseline accepts the bad file
  });

  return (
    <section className="card">
      <h2>{t('breakTitle')}</h2>
      <div className="row">
        <button type="button" disabled={busy} onClick={load}>{t('run200')}</button>
        <button type="button" disabled={busy} onClick={guess}>{t('guess6')}</button>
        <button type="button" disabled={busy} onClick={badImport}>{t('badImportNow')}</button>
      </div>
      <p role="status" aria-live="polite" className="msg">{out}</p>
      <p className="muted">{t('breakNote')}</p>
    </section>
  );
}
