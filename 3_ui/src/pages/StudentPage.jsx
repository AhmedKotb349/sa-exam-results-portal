import { useState } from 'react';
import { getResult } from '../api.js';
import { useLang } from '../i18n.jsx';

// The public page: seat number and national ID in, result or a clear message out.
export default function StudentPage() {
  const { t } = useLang();
  const [seat, setSeat] = useState('');
  const [nid, setNid] = useState('');
  const [state, setState] = useState({ status: 'idle' });

  async function submit(e) {
    e.preventDefault();
    setState({ status: 'loading' });
    const { code, body } = await getResult(seat.trim(), nid.trim());
    if (code === 200) setState({ status: 'found', result: body });
    else setState({ status: 'error', key: [404, 429, 503, 0].includes(code) ? `err${code}` : 'errOther' });
  }

  return (
    <main className="card narrow sheet">
      <h1>{t('title')}</h1>
      <form onSubmit={submit}>
        <label htmlFor="seat">{t('seatLabel')}</label>
        <input id="seat" value={seat} onChange={(e) => setSeat(e.target.value)} inputMode="numeric" autoComplete="off" required />
        <label htmlFor="nid">{t('nidLabel')}</label>
        <input id="nid" value={nid} onChange={(e) => setNid(e.target.value)} inputMode="numeric" pattern="\d{14}" title={t('nidTitle')} autoComplete="off" required />
        <button type="submit" disabled={state.status === 'loading'}>{state.status === 'loading' ? t('loading') : t('show')}</button>
      </form>
      <div role="status" aria-live="polite">
        {state.status === 'found' && (
          <div className="slip">
            <div className="slip-top"><span>{t('slipSeat')} <b>{state.result.seat ?? seat}</b></span><span className="stamp" aria-hidden="true">✓</span></div>
            <p className="result">{t('resultLine', { name: state.result.name, total: state.result.total })}</p>
            <div className="score" aria-hidden="true"><b>{state.result.total ?? '—'}</b><span>{t('outOf')}</span></div>
            <div className="meter" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, (Number(state.result.total) || 0) / 4))}%` }} /></div>
          </div>
        )}
        {state.status === 'error' && <p className="error">{t(state.key)}</p>}
      </div>
    </main>
  );
}
