import { LogIn, LogOut, RefreshCw } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, ApiError, errorMessage, post } from './api';

type RequestRow = { id: number; navn: string; epost: string; kategori: string; opprettet_tid: string };
const date = new Intl.DateTimeFormat('nb-NO', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Oslo' });

export function AdvisorOffice() {
  const [rows, setRows] = useState<RequestRow[] | null>(null);
  const [state, setState] = useState<'loading' | 'login' | 'ready' | 'unavailable'>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const mounted = useRef(false);

  async function refresh(signal?: AbortSignal) {
    try {
      const incoming = await api<RequestRow[]>('/foresporsler', { signal });
      if (!mounted.current || signal?.aborted) return;
      setRows(incoming);
      setState('ready');
    } catch (error) {
      if (!mounted.current || signal?.aborted) return;
      setRows(null);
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
    setBusy(true);
    setError('');
    try {
      await api('/auth/login', post(payload));
      if (mounted.current) await refresh();
    } catch (error) {
      if (mounted.current) setError(errorMessage(error));
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError('');
    try {
      await api('/auth/logout', post({}));
      setRows(null);
      setState('login');
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function reload() {
    setBusy(true);
    setError('');
    try {
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page wrap">
      <h1>Rådgiveroversikt</h1>
      {state === 'loading' && <p role="status">Laster …</p>}
      {state === 'login' && (
        <form className="form-card fields login-card" onSubmit={login} aria-label="Rådgiverinnlogging">
          <p className="intro">Logg inn for å se lagrede forespørsler.</p>
          <label>Brukernavn<input name="brukernavn" autoComplete="username" required /></label>
          <label>Passord<input name="passord" type="password" autoComplete="current-password" required /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="button primary" disabled={busy}>{busy ? 'Logger inn …' : 'Logg inn'} <LogIn size={18} /></button>
        </form>
      )}
      {state === 'unavailable' && (
        <div className="notice">
          <p role="alert">{error}</p>
          <button className="button secondary" onClick={reload} disabled={busy}>Prøv igjen <RefreshCw size={17} /></button>
        </div>
      )}
      {state === 'ready' && rows && (
        <>
          <div className="office-toolbar">
            <h2>Innsendte forespørsler</h2>
            <div>
              <button className="button secondary" onClick={reload} disabled={busy}><RefreshCw size={17} /> Oppdater</button>
              <button className="button secondary" onClick={logout} disabled={busy}><LogOut size={17} /> Logg ut</button>
            </div>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          {rows.length === 0 ? <p className="notice">Ingen forespørsler er sendt inn ennå.</p> : (
            <div className="table-wrap" role="region" aria-label="Innsendte forespørsler" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Navn</th><th scope="col">E-post</th><th scope="col">Emne</th><th scope="col">Sendt</th></tr></thead>
                <tbody>{rows.map((row) => (
                  <tr key={row.id}><td>{row.navn}</td><td>{row.epost}</td><td>{row.kategori}</td><td>{date.format(new Date(row.opprettet_tid))}</td></tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
