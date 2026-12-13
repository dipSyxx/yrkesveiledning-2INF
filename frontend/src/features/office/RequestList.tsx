import { Pencil, Trash2 } from 'lucide-react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import rules from '../../../../shared/requestRules.json';
import { useEntrances } from '../../shared/motion';
import { advisors, getAdvisor } from '../advisors/catalog';
import { RequestDialog, type Selection } from './RequestDialog';
import type { Change, Inbox } from './useAdvisorOffice';

const date = new Intl.DateTimeFormat('nb-NO', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Oslo',
});

type Props = { inbox: Inbox; busy: boolean; onChange: Change };

export function RequestList({ inbox, busy, onChange }: Props) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [recipient, setRecipient] = useState('all');
  const [oldest, setOldest] = useState(false);
  const admin = inbox.radgiverId === null;
  const term = query.trim().toLocaleLowerCase('nb-NO');
  const rows = inbox.requests.filter(
    (row) =>
      (!status || row.status === status) &&
      (!category || row.kategori === category) &&
      (!admin || recipient === 'all' || (row.radgiverId ?? '') === recipient) &&
      [row.navn, row.epost].some((value) => value.toLocaleLowerCase('nb-NO').includes(term)),
  );
  rows.sort((a, b) => {
    const order = Date.parse(a.opprettet_tid) - Date.parse(b.opprettet_tid) || a.id - b.id;
    return oldest ? order : -order;
  });

  const { entrance, inView } = useEntrances();

  if (inbox.requests.length === 0) {
    return (
      <m.p {...entrance} className="notice">
        Det er ingen forespørsler i denne innboksen ennå.
      </m.p>
    );
  }

  return (
    <>
      <div className="office-filters">
        <label>
          Navn eller e-post
          <input
            type="search"
            value={query}
            placeholder="Søk i innboksen"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Alle statuser</option>
            {rules.statuses.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label>
          Emne
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Alle emner</option>
            {rules.categories.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        {admin && (
          <label>
            Rådgiver
            <select value={recipient} onChange={(e) => setRecipient(e.target.value)}>
              <option value="all">Alle mottakere</option>
              <option value="">Generell innboks</option>
              {advisors.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Sortering
          <select
            value={oldest ? 'oldest' : 'latest'}
            onChange={(e) => setOldest(e.target.value === 'oldest')}
          >
            <option value="latest">Nyeste først</option>
            <option value="oldest">Eldste først</option>
          </select>
        </label>
      </div>
      <div className="office-count">
        <span role="status">
          {rows.length ? `Viser ${rows.length} av ${inbox.requests.length}` : 'Ingen treff'}
        </span>
        {(query || status || category || recipient !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('');
              setStatus('');
              setRecipient('all');
            }}
          >
            Nullstill filtre
          </button>
        )}
      </div>
      <ul className="inbox-list" aria-label="Innsendte forespørsler">
        {rows.map((row, index) => (
          <m.li
            {...inView}
            custom={Math.min(index * 0.025, 0.075)}
            key={row.id}
            className="inbox-request"
          >
            <div className="inbox-request-heading">
              <h3>{row.navn}</h3>
              <span className="status-badge" data-status={row.status}>
                {row.status}
              </span>
              <time dateTime={row.opprettet_tid}>{date.format(new Date(row.opprettet_tid))}</time>
            </div>
            <p className="inbox-meta">
              {row.epost} · {row.kategori}
            </p>
            {inbox.radgiverId === null && (
              <p className="inbox-meta">
                Til{' '}
                {row.radgiverId
                  ? (getAdvisor(row.radgiverId)?.name ?? row.radgiverId)
                  : 'generell innboks'}
              </p>
            )}
            {row.melding && <p className="inbox-message">{row.melding}</p>}
            <div className="request-actions">
              <button
                className="button secondary"
                disabled={busy}
                onClick={() => setSelection({ row, mode: 'edit' })}
              >
                <Pencil size={16} />
                Rediger<span className="sr-only"> forespørsel fra {row.navn}</span>
              </button>
              <button
                className="button remove"
                disabled={busy}
                onClick={() => setSelection({ row, mode: 'delete' })}
              >
                <Trash2 size={16} />
                Slett<span className="sr-only"> forespørsel fra {row.navn}</span>
              </button>
            </div>
          </m.li>
        ))}
      </ul>
      {selection && (
        <RequestDialog
          selection={selection}
          onChange={onChange}
          admin={admin}
          busy={busy}
          onClose={() => setSelection(null)}
        />
      )}
    </>
  );
}
