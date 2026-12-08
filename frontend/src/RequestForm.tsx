import { ArrowRight, CalendarDays, CheckCircle2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage, post } from './api';
import { categories, receptionPage } from './content';

export function RequestForm() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      await api('/foresporsler', post(data));
      setSent(true);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page wrap">
      <h1>Be om veiledning</h1>
      <p className="intro">Velg hva du vil snakke om og send en forespørsel.</p>
      <div className="form-layout">
        {sent ? (
          <div className="form-card success" role="status">
            <CheckCircle2 size={30} />
            <h2>Forespørselen er lagret</h2>
            <p>Testforespørselen kan nå ses i rådgiveroversikten.</p>
            <Link className="text-link" to="/">Til forsiden <ArrowRight size={18} /></Link>
          </div>
        ) : (
          <form className="form-card fields" onSubmit={submit} autoComplete="off" aria-label="Forespørsel om veiledning" aria-busy={busy}>
            <p className="demo-note">Dette er en prototype. Bruk fiktivt navn og fiktiv skole-e-post ved testing.</p>
            <label>Navn<input name="navn" type="text" maxLength={100} required /></label>
            <label>Skole-e-post<input name="epost" type="email" maxLength={254} required /></label>
            <label>Emne
              <select name="kategori" required defaultValue="">
                <option value="" disabled>Velg en kategori</option>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="button primary" disabled={busy}>{busy ? 'Sender …' : 'Send forespørsel'} <ArrowRight size={18} /></button>
          </form>
        )}
        <aside className="sidebar"><CalendarDays size={24} /><h2>Bestille en time?</h2><p>Resepsjonen kan hjelpe deg med å avtale et tidspunkt med rådgiveren din.</p><a className="text-link" href={receptionPage}>Kontakt resepsjonen <ArrowRight size={17} /></a></aside>
      </div>
    </section>
  );
}
