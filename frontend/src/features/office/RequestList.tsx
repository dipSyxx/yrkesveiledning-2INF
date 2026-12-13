import * as m from 'motion/react-m';
import { useEntrances } from '../../shared/motion';
import { getAdvisor } from '../advisors/catalog';
import type { Inbox } from './useAdvisorOffice';

const date = new Intl.DateTimeFormat('nb-NO', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Oslo',
});

export function RequestList({ inbox }: { inbox: Inbox }) {
  const { entrance, inView } = useEntrances();

  if (inbox.requests.length === 0) {
    return (
      <m.p {...entrance} className="notice">
        Det er ingen forespørsler i denne innboksen ennå.
      </m.p>
    );
  }

  return (
    <ul className="inbox-list" aria-label="Innsendte forespørsler">
      {inbox.requests.map((row, index) => (
        <m.li
          {...inView}
          custom={Math.min(index * 0.025, 0.075)}
          key={row.id}
          className="inbox-request"
        >
          <div className="inbox-request-heading">
            <h3>{row.navn}</h3>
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
        </m.li>
      ))}
    </ul>
  );
}
