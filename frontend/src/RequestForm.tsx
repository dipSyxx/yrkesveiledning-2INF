import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, LoaderCircle } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, errorMessage, post } from './api';
import { advisors, categories, receptionPage } from './content';

const messageLimit = 500;

export function RequestForm() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [recipient, setRecipient] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const confirmationHeading = useRef<HTMLHeadingElement>(null);
  const advisorId = searchParams.get('radgiver') ?? '';
  const advisor = advisors.find(({ id }) => id === advisorId);
  const unknownAdvisor = advisorId !== '' && !advisor;

  useEffect(() => {
    if (recipient !== null) confirmationHeading.current?.focus();
  }, [recipient]);

  function selectAdvisor(id: string) {
    const next = new URLSearchParams(searchParams);
    if (id) next.set('radgiver', id);
    else next.delete('radgiver');
    setSearchParams(next, { replace: true });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || unknownAdvisor) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      await api('/foresporsler', post({ ...data, radgiverId: advisor?.id ?? null }));
      setRecipient(advisor?.name ?? '');
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page wrap">
      <div>
        <h1>Be om veiledning</h1>
        <p className="intro">Fortell kort hva du ønsker hjelp med.</p>
      </div>
      <div className="form-layout">
        {recipient !== null ? (
          <div className="form-card success" role="status">
            <span className="success-icon" aria-hidden="true">
              <CheckCircle2 size={30} />
            </span>
            <h2 ref={confirmationHeading} tabIndex={-1}>Forespørselen er sendt</h2>
            <p>{recipient ? `Testforespørselen ligger i innboksen til ${recipient}.` : 'Testforespørselen ligger i den generelle innboksen.'}</p>
            <Link className="text-link" to="/">Til forsiden <ArrowRight size={18} /></Link>
          </div>
        ) : (
          <form className="form-card" onSubmit={submit} autoComplete="off" aria-label="Forespørsel om veiledning" aria-busy={busy}>
            <fieldset className="fields" disabled={busy}>
              <p className="demo-note">Skoleprosjekt. Bruk fiktive opplysninger, også i meldingen.</p>
              <div className="field">
                <label htmlFor="request-advisor">Rådgiver</label>
                <select
                  id="request-advisor"
                  value={advisorId}
                  onChange={(event) => selectAdvisor(event.target.value)}
                  aria-invalid={unknownAdvisor || undefined}
                  aria-describedby={unknownAdvisor ? 'unknown-advisor' : undefined}
                >
                  {unknownAdvisor && <option value={advisorId} disabled>Velg en rådgiver</option>}
                  <option value="">Generell forespørsel</option>
                  {advisors.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </div>
              {unknownAdvisor && <p className="error" id="unknown-advisor" role="alert">Rådgiveren i lenken finnes ikke. Velg en rådgiver eller en generell forespørsel.</p>}
              <label>Navn<input name="navn" type="text" maxLength={100} required /></label>
              <label>Skole-e-post<input name="epost" type="email" maxLength={254} required /></label>
              <div className="field">
                <label htmlFor="request-category">Emne</label>
                <select id="request-category" name="kategori" required defaultValue="">
                  <option value="" disabled>Velg en kategori</option>
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="request-message">Melding (valgfritt)</label>
                <textarea
                  id="request-message"
                  name="melding"
                  rows={4}
                  maxLength={messageLimit}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  aria-describedby="message-limit"
                />
                <span className="field-hint" id="message-limit">{message.length} / {messageLimit} tegn</span>
              </div>
              {error && <p className="error" role="alert">{error}</p>}
              <button className="button primary request-submit" disabled={busy || unknownAdvisor}>
                {busy ? 'Sender …' : 'Send forespørsel'}
                {busy ? <LoaderCircle className="progress-icon" size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
              </button>
            </fieldset>
          </form>
        )}
        <aside className="sidebar">
          <CalendarDays size={36} aria-hidden="true" />
          <h2>Bestille en time på skolen?</h2>
          <p>Resepsjonen hjelper deg å avtale et tidspunkt med rådgiveren din.</p>
          <a className="text-link" href={receptionPage}>Kontakt resepsjonen <ArrowUpRight size={17} aria-hidden="true" /></a>
        </aside>
      </div>
    </section>
  );
}
