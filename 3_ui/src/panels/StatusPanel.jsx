import { useEffect, useState } from 'react';
import { getHealth } from '../api.js';
import { useLang } from '../i18n.jsx';

// Live status: asks /admin/health every 3 seconds. Shows the API, the database switch, rows in memory and the last import.
export default function StatusPanel() {
  const { t } = useLang();
  const [h, setH] = useState(null);
  useEffect(() => {
    let alive = true;
    const tick = async () => { const r = await getHealth(); if (alive) setH(r); };
    tick();
    const id = setInterval(tick, 3000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const up = h && h.code === 200;
  const b = up ? h.body : {};
  return (
    <aside className="card" aria-label={t('statusTitle')}>
      <h2>{t('statusTitle')}</h2>
      {!h && <p>{t('loading')}</p>}
      {h && !up && <p className="error">{t('apiDown')}</p>}
      {up && (
        <dl>
          <dt>API</dt><dd className="ok">{t('apiUp')}</dd>
          <dt>{t('dbLabel')}</dt><dd className={b.db === 'up' ? 'ok' : 'error'}>{t(b.db === 'up' ? 'up' : 'down')}</dd>
          <dt>{t('resultsLabel')}</dt>
          <dd>{Object.entries(b.results || {}).map(([exam, n]) => <div key={exam}>{exam}: {n} {t('rowsUnit')}</div>)}</dd>
          <dt>{t('memoryLabel')}</dt><dd>{b.rssMB != null ? `${b.rssMB} ${t('mbUnit')}` : '—'}</dd>
          <dt>{t('lastImport')}</dt>
          <dd>{b.lastImport ? `#${b.lastImport.batchId} ${b.lastImport.examId}: ${b.lastImport.status} (${b.lastImport.rows} ${t('rowsUnit')})` : t('noImport')}</dd>
        </dl>
      )}
      <p className="muted">{t('refreshed')}</p>
    </aside>
  );
}
