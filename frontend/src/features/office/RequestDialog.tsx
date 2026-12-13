import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import rules from '../../../../shared/requestRules.json';
import { errorMessage } from '../../shared/api';
import { advisors } from '../advisors/catalog';
import { RequestFields } from '../requests/RequestFields';
import type { RequestRow, Change } from './useAdvisorOffice';

export type Selection = { row: RequestRow; mode: 'edit' | 'delete' };

type Props = {
  selection: Selection;
  admin: boolean;
  busy: boolean;
  onClose: () => void;
  onChange: Change;
};

export function RequestDialog({ selection, admin, busy, onClose, onChange }: Props) {
  const { row, mode } = selection;
  const editing = mode === 'edit';
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    try {
      const saved = await onChange(
        row,
        editing ? { type: 'edit', fields: new FormData(event.currentTarget) } : { type: 'delete' },
      );
      if (!saved) return;
      dialog.current?.close();
      onClose();
      toast.success(editing ? 'Endringene er lagret' : 'Forespørselen er slettet');
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  return (
    <dialog
      ref={dialog}
      className="request-dialog"
      aria-labelledby="request-heading"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <form onSubmit={submit} autoComplete="off" aria-busy={busy}>
        <fieldset className="fields" disabled={busy}>
          <div className="request-heading">
            <h2 id="request-heading">
              {editing ? 'Rediger forespørsel' : 'Slette forespørselen?'}
            </h2>
            <button type="button" className="button secondary" aria-label="Lukk" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
          {editing ? (
            <>
              <RequestFields initial={row} />
              {admin && (
                <label>
                  Rådgiver
                  <select name="radgiverId" defaultValue={row.radgiverId ?? ''}>
                    <option value="">Generell innboks</option>
                    {advisors.map(({ id, name }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Status
                <select name="status" defaultValue={row.status}>
                  {rules.statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
            </>
          ) : (
            <p>
              Forespørselen fra <strong>{row.navn}</strong> om «{row.kategori}» slettes permanent.
              Dette kan ikke angres.
            </p>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="request-actions">
            <button type="button" className="button secondary" onClick={onClose}>
              Avbryt
            </button>
            <button type="submit" className={editing ? 'button primary' : 'button danger'}>
              {editing
                ? busy
                  ? 'Lagrer …'
                  : 'Lagre endringer'
                : busy
                  ? 'Sletter …'
                  : 'Slett permanent'}
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}
