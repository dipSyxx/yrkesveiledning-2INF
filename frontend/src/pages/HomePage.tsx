import { ArrowDown, ArrowUpRight, CalendarDays } from 'lucide-react';
import * as m from 'motion/react-m';
import { Link } from 'react-router-dom';
import { AdvisorDirectory } from '../features/advisors/AdvisorDirectory';
import { useEntrances } from '../shared/motion';
import { receptionPage } from '../shared/school';

export function HomePage() {
  const { entrance } = useEntrances();

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <m.div {...entrance} className="hero-copy">
            <h1><span>Råd om</span> utdanning og yrke</h1>
            <p>
              Rådgiveren din kan hjelpe deg med utdanningsvalg, søknadsfrister og veien inn i arbeidslivet.
            </p>
            <Link className="button hero-cta" to="#radgivere">
              Finn rådgiveren din <ArrowDown size={19} aria-hidden="true" />
            </Link>
          </m.div>
          <m.aside {...entrance} custom={0.04} className="reception">
            <h2><CalendarDays size={31} aria-hidden="true" /> Bestill en time på skolen</h2>
            <p>Resepsjonen ved hovedinngangen hjelper deg på skoledager, kl. 08.00–15.30.</p>
            <a className="text-link" href={receptionPage}>
              Kontakt resepsjonen <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </m.aside>
        </div>
      </section>
      <AdvisorDirectory />
    </>
  );
}
