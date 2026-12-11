import { ArrowRight, Check, ChevronsUpDown, Inbox, Search, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AdvisorContacts } from './AdvisorContacts';
import { findAdvisors, type Advisor } from './content';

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
      <label id={`${id}-label`} htmlFor={`${id}-trigger`}>Rådgiver</label>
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
          <img className="advisor-avatar" src={`/photos/${advisor.id}.jpg`} alt="" width="34" height="34" />
        ) : (
          <span className="advisor-avatar advisor-avatar-icon"><Inbox size={19} aria-hidden="true" /></span>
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
          onPointerDown={(event) => { pressedBackdrop.current = event.target === event.currentTarget; }}
          onClick={(event) => {
            if (pressedBackdrop.current && event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="advisor-dialog-heading">
            <div className="advisor-dialog-title">
              <h2 id={`${id}-title`}>Velg rådgiver</h2>
              <button className="advisor-dialog-close" type="button" aria-label="Lukk" onClick={() => dialog.current?.close()}>
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <div className="field">
              <label htmlFor={`${id}-search`}>Klasse eller navn</label>
              <div className="search-control">
                <Search size={18} aria-hidden="true" />
                <input
                  id={`${id}-search`}
                  ref={search}
                  role="searchbox"
                  inputMode="search"
                  placeholder="F.eks. 2INF"
                  value={query}
                  onChange={(event) => updateQuery(event.target.value)}
                />
                {query && (
                  <button className="clear-search" type="button" aria-label="Tøm søk" onClick={() => {
                    updateQuery('');
                    search.current?.focus();
                  }}>
                    <X size={17} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
            <p className="advisor-dialog-count" role="status">
              {matches.length === 1 ? '1 rådgiver' : `${matches.length} rådgivere`}
            </p>
          </div>
          <div className="advisor-dialog-results" ref={results}>
            {matches.length === 0 ? (
              <p className="advisor-dialog-empty">Ingen treff. Prøv en annen klasse eller et annet navn.</p>
            ) : (
              <ul className="advisor-options">
                {matches.map((item) => {
                  const selected = advisor?.id === item.id;
                  return (
                    <li key={item.id} className="advisor-option" data-selected={selected || undefined}>
                      <img className="advisor-avatar" src={`/photos/${item.id}.jpg`} alt="" width="52" height="52" loading="lazy" />
                      <div className="advisor-option-info">
                        <h3>{item.name}</h3>
                        <p>{item.programs}</p>
                        <AdvisorContacts advisor={item} showEmailAddress />
                        <details>
                          <summary>Klasser<span className="sr-only"> hos {item.name}</span></summary>
                          <p>{item.classes.split(' ').join(', ')}</p>
                        </details>
                      </div>
                      <button
                        type="button"
                        className="button secondary advisor-option-action"
                        aria-current={selected || undefined}
                        onClick={() => select(item.id)}
                      >
                        {selected ? 'Valgt' : 'Velg'}<span className="sr-only"> {item.name}</span>
                        {selected ? <Check size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="advisor-dialog-footer">
            <div className="advisor-general" data-selected={generalSelected || undefined}>
              <div>
                <strong>Generell forespørsel</strong>
                <small>Send til skolens felles innboks.</small>
              </div>
              <button type="button" className="button primary" aria-current={generalSelected || undefined} onClick={() => select('')}>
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
