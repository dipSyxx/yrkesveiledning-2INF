import { LoaderCircle, LogIn } from 'lucide-react';
import * as m from 'motion/react-m';
import type { FormEvent } from 'react';
import { useEntrances } from '../../shared/motion';

type LoginFormProps = {
  busy: boolean;
  error: string;
  onLogin: (credentials: FormData) => void;
};

export function LoginForm({ busy, error, onLogin }: LoginFormProps) {
  const { entrance } = useEntrances();

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy) onLogin(new FormData(event.currentTarget));
  }

  return (
    <m.form
      {...entrance}
      className="form-card fields login-card"
      onSubmit={login}
      aria-label="Rådgiverinnlogging"
    >
      <p className="intro">Logg inn for å se lagrede forespørsler.</p>
      <label>
        Brukernavn
        <input name="brukernavn" autoComplete="username" required />
      </label>
      <label>
        Passord
        <input name="passord" type="password" autoComplete="current-password" required />
      </label>
      {error && (
        <m.p {...entrance} className="error" role="alert">
          {error}
        </m.p>
      )}
      <button className="button primary" disabled={busy}>
        {busy ? 'Logger inn …' : 'Logg inn'}
        {busy ? (
          <LoaderCircle className="progress-icon" size={18} aria-hidden="true" />
        ) : (
          <LogIn size={18} aria-hidden="true" />
        )}
      </button>
    </m.form>
  );
}
