import { ArrowUpRight, CalendarDays } from 'lucide-react';
import * as m from 'motion/react-m';
import { RequestForm } from '../features/requests/RequestForm';
import { useEntrances } from '../shared/motion';
import { receptionPage } from '../shared/school';

export function RequestPage() {
  const { entrance, inView } = useEntrances();

  return (
    <section className="page wrap">
      <m.div {...entrance}>
        <h1>Be om veiledning</h1>
        <p className="intro">Fortell kort hva du ønsker hjelp med.</p>
      </m.div>
      <div className="form-layout">
        <RequestForm />
        <m.aside {...inView} className="sidebar">
          <CalendarDays size={36} aria-hidden="true" />
          <h2>Bestille en time på skolen?</h2>
          <p>Resepsjonen hjelper deg å avtale et tidspunkt med rådgiveren din.</p>
          <a className="text-link" href={receptionPage}>
            Kontakt resepsjonen <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </m.aside>
      </div>
    </section>
  );
}
