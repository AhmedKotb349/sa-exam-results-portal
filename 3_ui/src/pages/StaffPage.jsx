import { useState } from 'react';
import { useLang } from '../i18n.jsx';
import StatusPanel from '../panels/StatusPanel.jsx';
import AdminPanel from '../panels/AdminPanel.jsx';
import BreakItPanel from '../panels/BreakItPanel.jsx';

// Staff console: the admin key, two tabs (Admin, Break it) and the live status always visible on the side.
const TABS = ['admin', 'break'];
export default function StaffPage() {
  const { t } = useLang();
  const [tab, setTab] = useState('admin');
  const [adminKey, setAdminKey] = useState(''); // kept in memory only
  return (
    <main className="wide">
      <h1>{t('staffTitle')}</h1>
      <div className="keybar">
        <label htmlFor="adminKey">{t('adminKey')}</label>
        <input id="adminKey" type="password" value={adminKey} onChange={(e) => setAdminKey(e.target.value)} autoComplete="off" />
      </div>
      <div className="layout">
        <div>
          <div role="tablist" className="tabs">
            {TABS.map((id) => (
              <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`}
                className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{t(`tab_${id}`)}</button>
            ))}
          </div>
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === 'admin' ? <AdminPanel adminKey={adminKey} /> : <BreakItPanel adminKey={adminKey} />}
          </div>
        </div>
        <StatusPanel />
      </div>
    </main>
  );
}
