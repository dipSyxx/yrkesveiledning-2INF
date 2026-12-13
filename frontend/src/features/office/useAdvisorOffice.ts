import { useEffect, useRef, useState } from 'react';
import { api, ApiError, errorMessage, post } from '../../shared/api';

type RequestRow = {
  id: number;
  navn: string;
  epost: string;
  kategori: string;
  opprettet_tid: string;
  radgiverId: string | null;
  melding: string | null;
};
export type Inbox = { radgiverId: string | null; requests: RequestRow[] };

type OfficeState =
  | { status: 'loading' }
  | { status: 'login' }
  | { status: 'unavailable' }
  | { status: 'ready'; inbox: Inbox };

type Action = { type: 'login'; credentials: FormData } | { type: 'reload' | 'logout' };

export function useAdvisorOffice() {
  const [state, setState] = useState<OfficeState>({ status: 'loading' });
  const [action, setAction] = useState<Action['type'] | null>(null);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);

  async function refresh(signal: AbortSignal) {
    try {
      const inbox = await api<Inbox>('/innboks', { signal });
      if (!signal.aborted) setState({ status: 'ready', inbox });
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof ApiError && error.status === 401) {
        setState({ status: 'login' });
      } else {
        setError(errorMessage(error));
        setState({ status: 'unavailable' });
      }
    }
  }

  useEffect(() => {
    const current = new AbortController();
    controller.current = current;
    void refresh(current.signal);
    return () => current.abort();
  }, []);

  async function run(next: Action) {
    const signal = controller.current?.signal;
    if (!signal || signal.aborted || action) return;
    setAction(next.type);
    setError('');
    try {
      if (next.type === 'logout') {
        await api('/auth/logout', post({}));
        if (!signal.aborted) setState({ status: 'login' });
      } else {
        if (next.type === 'login') {
          await api('/auth/login', post(Object.fromEntries(next.credentials)));
        }
        if (!signal.aborted) await refresh(signal);
      }
    } catch (error) {
      if (!signal.aborted) setError(errorMessage(error));
    } finally {
      if (!signal.aborted) setAction(null);
    }
  }

  return {
    state,
    action,
    error,
    login: (credentials: FormData) => run({ type: 'login', credentials }),
    logout: () => run({ type: 'logout' }),
    reload: () => run({ type: 'reload' }),
  };
}
