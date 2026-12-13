import { ArrowRight, ChevronsUpDown, Inbox, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AdvisorSearch } from '../advisors/AdvisorSearch';
import { advisorCount, findAdvisors, type Advisor } from '../advisors/catalog';
import { AdvisorOption } from './AdvisorOption';

type AdvisorPickerProps = {
  advisor: Advisor | undefined;
  invalidReasonId?: string;
  onSelect: (advisorId: string) => void;
};

export function AdvisorPicker({ advisor, invalidReasonId, onSelect }: AdvisorPickerProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const pressedBackdrop = useRef(false);
  const [query, setQuery] = useState('');
  const matches = findAdvisors(query);
  const generalSelected = !advisor && !invalidReasonId;
  const value = advisor?.name ?? (invalidReasonId ? 'Velg en rådgiver' : 'Generell forespørsel');

  function updateQuery(next: string) {
    setQuery(next);
    if (results.current) results.current.scrollTop = 0;
  }

  function select(advisorId: string) {
    dialog.current?.close();
    onSelect(advisorId);
  }

  return (
    <div className="field">
      <label id={`${id}-label`} htmlFor={`${id}-trigger`}>
        Rådgiver
      </label>
      <button
        type="button"
        className="advisor-picker-trigger"
        ref={trigger}
        id={`${id}-trigger`}
        aria-haspopup="dialog"
        aria-controls={`${id}-dialog`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-invalid={Boolean(invalidReasonId) || undefined}
        aria-describedby={invalidReasonId}
        onClick={() => {
          dialog.current?.showModal();
          updateQuery('');
        }}
      >
        {advisor ? (
          <img
            className="advisor-avatar"
            src={`/photos/${advisor.id}.jpg`}
            alt=""
            width="34"
            height="34"
          />
        ) : (
          <span className="advisor-avatar advisor-avatar-icon">
            <Inbox size={19} aria-hidden="true" />
          </span>
        )}
        <span id={`${id}-value`}>{value}</span>
        <ChevronsUpDown size={17} aria-hidden="true" />
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          id={`${id}-dialog`}
          className="advisor-dialog"
          aria-labelledby={`${id}-title`}
          onClose={() => trigger.current?.focus({ preventScroll: true })}
          onPointerDown={(event) => {
            pressedBackdrop.current = event.target === event.currentTarget;
          }}
          onClick={(event) => {
            if (pressedBackdrop.current && event.target === event.currentTarget)
              event.currentTarget.close();
          }}
        >
          <div className="advisor-dialog-heading">
            <div className="advisor-dialog-title">
              <h2 id={`${id}-title`}>Velg rådgiver</h2>
              <button
                className="advisor-dialog-close"
                type="button"
                aria-label="Lukk"
                onClick={() => dialog.current?.close()}
              >
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <AdvisorSearch
              id={`${id}-search`}
              query={query}
              onChange={updateQuery}
              inputRef={search}
              inDialog
            />
            <p className="advisor-dialog-count" role="status">
              {advisorCount(matches.length)}
            </p>
          </div>
          <div className="advisor-dialog-results" ref={results}>
            {matches.length === 0 ? (
              <p className="advisor-dialog-empty">
                Ingen treff. Prøv en annen klasse eller et annet navn.
              </p>
            ) : (
              <ul className="advisor-options">
                {matches.map((item) => (
                  <AdvisorOption
                    key={item.id}
                    advisor={item}
                    selected={advisor?.id === item.id}
                    onSelect={select}
                  />
                ))}
              </ul>
            )}
          </div>
          <div className="advisor-dialog-footer">
            <div className="advisor-general" data-selected={generalSelected || undefined}>
              <div>
                <strong>Generell forespørsel</strong>
                <small>Send til skolens felles innboks.</small>
              </div>
              <button
                type="button"
                className="button primary"
                aria-current={generalSelected || undefined}
                onClick={() => select('')}
              >
                Velg<span className="sr-only"> generell forespørsel</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </dialog>,
        document.body,
      )}
    </div>
  );
}
