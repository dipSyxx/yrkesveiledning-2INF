import { LoaderCircle, LogIn, LogOut, RefreshCw } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, ApiError, errorMessage, post } from './api';
import { advisors } from './content';

type RequestRow = {
  id: number;
  navn: string;
  epost: string;
  kategori: string;
  opprettet_tid: string;
  radgiverId: string | null;
  melding: string | null;
};
type Inbox = { radgiverId: string | null; requests: RequestRow[] };
const date = new Intl.DateTimeFormat('nb-NO', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Oslo' });
const advisorNames = new Map(advisors.map(({ id, name }) => [id, name]));

export function AdvisorOffice() {
  const [inbox, setInbox] = useState<Inbox | null>(null);
  const [state, setState] = useState<'loading' | 'login' | 'ready' | 'unavailable'>('loading');
  const [action, setAction] = useState<'login' | 'reload' | 'logout' | null>(null);
  const busy = action !== null;
  const [error, setError] = useState('');
  const mounted = useRef(false);

  async function refresh(signal?: AbortSignal) {
    try {
      const incoming = await api<Inbox>('/innboks', { signal });
      if (!mounted.current || signal?.aborted) return;
      setInbox(incoming);
      setState('ready');
    } catch (error) {
      if (!mounted.current || signal?.aborted) return;
      setInbox(null);
      if (error instanceof ApiError && error.status === 401) {
        setState('login');
      } else {
        setError(errorMessage(error));
        setState('unavailable');
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    mounted.current = true;
    void refresh(controller.signal);
    return () => {
      mounted.current = false;
      controller.abort();
    };
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    setAction('login');
    setError('');
    try {
      await api('/auth/login', post(payload));
      if (mounted.current) await refresh();
    } catch (error) {
      if (mounted.current) setError(errorMessage(error));
    } finally {
      if (mounted.current) setAction(null);
    }
  }

  async function logout() {
    setAction('logout');
    setError('');
    try {
      await api('/auth/logout', post({}));
      setInbox(null);
      setState('login');
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setAction(null);
    }
  }

  async function reload() {
    setAction('reload');
    setError('');
    try {
      await refresh();
    } finally {
      setAction(null);
    }
  }

  return (
    <section className="page wrap">
      <h1>Rådgiveroversikt</h1>
      {state === 'loading' && <p className="office-loading" role="status"><LoaderCircle className="progress-icon" size={18} aria-hidden="true" /> Laster …</p>}
      {state === 'login' && (
        <form className="form-card fields login-card" onSubmit={login} aria-label="Rådgiverinnlogging">
          <p className="intro">Logg inn for å se lagrede forespørsler.</p>
          <label>Brukernavn<input name="brukernavn" autoComplete="username" required /></label>
          <label>Passord<input name="passord" type="password" autoComplete="current-password" required /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="button primary" disabled={busy}>
            {action === 'login' ? 'Logger inn …' : 'Logg inn'}
            {action === 'login' ? <LoaderCircle className="progress-icon" size={18} aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
          </button>
        </form>
      )}
      {state === 'unavailable' && (
        <div className="notice">
          <p role="alert">{error}</p>
          <button className="button secondary" onClick={reload} disabled={busy}>
            {action === 'reload' ? 'Laster …' : 'Prøv igjen'}
            <RefreshCw className={action === 'reload' ? 'progress-icon' : undefined} size={17} aria-hidden="true" />
          </button>
        </div>
      )}
      {state === 'ready' && inbox && (
        <>
          <div className="office-toolbar">
            <h2>{inbox.radgiverId === null ? 'Alle forespørsler' : `Innboks for ${advisorNames.get(inbox.radgiverId)}`}</h2>
            <div>
              <button className="button secondary" onClick={reload} disabled={busy}>
                <RefreshCw className={action === 'reload' ? 'progress-icon' : undefined} size={17} aria-hidden="true" />
                {action === 'reload' ? 'Oppdaterer …' : 'Oppdater'}
              </button>
              <button className="button secondary" onClick={logout} disabled={busy}>
                {action === 'logout' ? <LoaderCircle className="progress-icon" size={17} aria-hidden="true" /> : <LogOut size={17} aria-hidden="true" />}
                {action === 'logout' ? 'Logger ut …' : 'Logg ut'}
              </button>
            </div>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          {inbox.requests.length === 0 ? <p className="notice">Det er ingen forespørsler i denne innboksen ennå.</p> : (
            <ul className="inbox-list" aria-label="Innsendte forespørsler">
              {inbox.requests.map((row) => (
                <li key={row.id} className="inbox-request">
                  <div className="inbox-request-heading">
                    <h3>{row.navn}</h3>
                    <time dateTime={row.opprettet_tid}>{date.format(new Date(row.opprettet_tid))}</time>
                  </div>
                  <p className="inbox-meta">{row.epost} · {row.kategori}</p>
                  {inbox.radgiverId === null && (
                    <p className="inbox-meta">Til {row.radgiverId ? advisorNames.get(row.radgiverId) ?? row.radgiverId : 'generell innboks'}</p>
                  )}
                  {row.melding && <p className="inbox-message">{row.melding}</p>}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
