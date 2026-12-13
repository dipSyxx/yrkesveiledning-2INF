import { LoaderCircle, LogOut, RefreshCw } from 'lucide-react';
import * as m from 'motion/react-m';
import { getAdvisor } from '../features/advisors/catalog';
import { LoginForm } from '../features/office/LoginForm';
import { RequestList } from '../features/office/RequestList';
import { useAdvisorOffice } from '../features/office/useAdvisorOffice';
import { useEntrances } from '../shared/motion';

export function AdvisorOfficePage() {
  const { entrance } = useEntrances();
  const { state, action, error, login, logout, reload, change } = useAdvisorOffice();
  const busy = action !== null;

  return (
    <section className="page wrap">
      <m.h1 {...entrance}>Rådgiveroversikt</m.h1>
      {state.status === 'loading' && (
        <m.p {...entrance} className="office-loading" role="status">
          <LoaderCircle className="progress-icon" size={18} aria-hidden="true" /> Laster …
        </m.p>
      )}
      {state.status === 'login' && <LoginForm busy={busy} error={error} onLogin={login} />}
      {state.status === 'unavailable' && (
        <m.div {...entrance} className="notice">
          <p role="alert">{error}</p>
          <button className="button secondary" onClick={reload} disabled={busy}>
            {action === 'reload' ? 'Laster …' : 'Prøv igjen'}
            <RefreshCw
              className={action === 'reload' ? 'progress-icon' : undefined}
              size={17}
              aria-hidden="true"
            />
          </button>
        </m.div>
      )}
      {state.status === 'ready' && (
        <>
          <m.div {...entrance} className="office-toolbar">
            <h2>
              {state.inbox.radgiverId === null
                ? 'Alle forespørsler'
                : `Innboks for ${getAdvisor(state.inbox.radgiverId)?.name}`}
            </h2>
            <div>
              <button className="button secondary" onClick={reload} disabled={busy}>
                <RefreshCw
                  className={action === 'reload' ? 'progress-icon' : undefined}
                  size={17}
                  aria-hidden="true"
                />
                {action === 'reload' ? 'Oppdaterer …' : 'Oppdater'}
              </button>
              <button className="button secondary" onClick={logout} disabled={busy}>
                {action === 'logout' ? (
                  <LoaderCircle className="progress-icon" size={17} aria-hidden="true" />
                ) : (
                  <LogOut size={17} aria-hidden="true" />
                )}
                {action === 'logout' ? 'Logger ut …' : 'Logg ut'}
              </button>
            </div>
          </m.div>
          {error && (
            <m.p {...entrance} className="error" role="alert">
              {error}
            </m.p>
          )}
          <RequestList inbox={state.inbox} busy={busy} onChange={change} />
        </>
      )}
    </section>
  );
}
