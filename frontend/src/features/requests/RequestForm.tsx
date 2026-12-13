import { ArrowRight, LoaderCircle } from 'lucide-react';
import * as m from 'motion/react-m';
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import rules from '../../../../shared/requestRules.json';
import { api, errorMessage, post } from '../../shared/api';
import { useEntrances } from '../../shared/motion';
import { getAdvisor } from '../advisors/catalog';
import { AdvisorPicker } from './AdvisorPicker';
import { RequestConfirmation } from './RequestConfirmation';

const { categories, nameLimit, emailLimit, messageLimit } = rules;
const toastId = 'guidance-request';

export function RequestForm() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { entrance } = useEntrances();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ recipient: string | null } | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const advisorId = searchParams.get('radgiver') ?? '';
  const advisor = getAdvisor(advisorId);
  const unknownAdvisor = advisorId !== '' && !advisor;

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
      setSent({ recipient: advisor?.name ?? null });
      toast.success('Forespørselen er sendt', {
        id: toastId,
        position: 'bottom-right',
        description: null,
        duration: 3500,
      });
    } catch (error) {
      const reason = errorMessage(error);
      setError(reason);
      toast.error('Kunne ikke sende forespørselen', {
        id: toastId,
        position: 'top-right',
        description: reason,
        duration: 6000,
      });
    } finally {
      setBusy(false);
    }
  }

  if (sent) return <RequestConfirmation recipient={sent.recipient} />;

  return (
    <m.form
      {...entrance}
      custom={0.035}
      className="form-card"
      onSubmit={submit}
      autoComplete="off"
      aria-label="Forespørsel om veiledning"
      aria-busy={busy}
    >
      <fieldset className="fields" disabled={busy}>
        <p className="demo-note">Skoleprosjekt. Bruk fiktive opplysninger, også i meldingen.</p>
        <AdvisorPicker
          advisor={advisor}
          invalidReasonId={unknownAdvisor ? 'unknown-advisor' : undefined}
          onSelect={selectAdvisor}
        />
        {unknownAdvisor && (
          <p className="error" id="unknown-advisor" role="alert">
            Rådgiveren i lenken finnes ikke. Velg en rådgiver eller en generell forespørsel.
          </p>
        )}
        <label>
          Navn
          <input name="navn" type="text" maxLength={nameLimit} required />
        </label>
        <label>
          Skole-e-post
          <input name="epost" type="email" maxLength={emailLimit} required />
        </label>
        <div className="field">
          <label htmlFor="request-category">Emne</label>
          <select id="request-category" name="kategori" required defaultValue="">
            <option value="" disabled>
              Velg en kategori
            </option>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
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
          <span className="field-hint" id="message-limit">
            {message.length} / {messageLimit} tegn
          </span>
        </div>
        {error && (
          <m.p {...entrance} className="error">
            {error}
          </m.p>
        )}
        <button className="button primary request-submit" disabled={busy || unknownAdvisor}>
          {busy ? 'Sender …' : 'Send forespørsel'}
          {busy ? (
            <LoaderCircle className="progress-icon" size={18} aria-hidden="true" />
          ) : (
            <ArrowRight size={18} aria-hidden="true" />
          )}
        </button>
      </fieldset>
    </m.form>
  );
}
