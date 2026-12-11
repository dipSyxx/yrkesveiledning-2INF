import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Search, X } from 'lucide-react';
import * as m from 'motion/react-m';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdvisorContacts } from './AdvisorContacts';
import { findAdvisors, receptionPage, resources, schoolPage } from './content';
import { useEntrances } from './motion';

function Advisors() {
  const [query, setQuery] = useState('');
  const { entrance, inView } = useEntrances();
  const searchInput = useRef<HTMLInputElement>(null);
  const filtering = Boolean(query.trim());
  const matches = findAdvisors(query);

  function clearSearch() {
    setQuery('');
    searchInput.current?.focus();
  }

  return (
    <section className="section wrap" id="radgivere" aria-labelledby="advisors-heading" tabIndex={-1}>
      <m.div {...inView} className="section-top">
        <div>
          <h2 id="advisors-heading">Finn rådgiveren din</h2>
          <p>Søk etter klassen din eller navnet på en rådgiver.</p>
        </div>
        <div className="search-field">
          <label htmlFor="advisor-search">Klasse eller navn</label>
          <div className="search-control">
            <Search size={18} aria-hidden="true" />
            <input
              ref={searchInput}
              id="advisor-search"
              type="search"
              placeholder="F.eks. 2INF"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && query) {
                  event.preventDefault();
                  clearSearch();
                }
              }}
            />
            {query && (
              <button className="clear-search" type="button" onClick={clearSearch} aria-label="Tøm søk">
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </m.div>
      <p className="search-summary" role="status">
        {matches.length === 1 ? '1 rådgiver' : `${matches.length} rådgivere`}
      </p>
      <ul className="advisors">
        {matches.map((advisor, index) => (
          <m.li
            {...inView}
            initial={filtering ? false : inView.initial}
            custom={index * 0.025}
            className="advisor"
            key={advisor.id}
          >
            <img className="advisor-photo" src={`/photos/${advisor.id}.jpg`} alt="" width="300" height="420" loading="lazy" decoding="async" />
            <div className="advisor-info">
              <h3>{advisor.name}</h3>
              <p>{advisor.programs}</p>
            </div>
            <AdvisorContacts advisor={advisor} />
            <Link className="button secondary advisor-cta" to={`/veiledning?radgiver=${advisor.id}`}>
              Be om veiledning<span className="sr-only"> hos {advisor.name}</span> <ArrowRight size={16} />
            </Link>
          </m.li>
        ))}
      </ul>
      {matches.length === 0 && (
        <m.div {...entrance} className="search-empty">
          <h3>Ingen treff</h3>
          <p>Prøv en annen klassekode eller søk på navnet til rådgiveren.</p>
          <button className="button secondary" type="button" onClick={clearSearch}>Vis alle rådgivere</button>
        </m.div>
      )}
      <m.a {...inView} className="text-link source-link" href={schoolPage}>
        Se klasselisten på skolens nettside <ArrowUpRight size={17} />
      </m.a>
    </section>
  );
}

export function Home() {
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
      <Advisors />
    </>
  );
}

export function Resources() {
  const { entrance, inView } = useEntrances();

  return (
    <section className="page wrap page-narrow">
      <m.div {...entrance}>
        <h1>Ressurser</h1>
        <p className="intro">Finn informasjon om utdanningsvalg, yrker og søknadsfrister.</p>
      </m.div>
      <div className="resource-list">
        {resources.map((resource, index) => (
          <m.a
            {...inView}
            custom={Math.min(index * 0.025, 0.075)}
            className="resource"
            key={resource.title}
            href={resource.url}
          >
            <div><h2>{resource.title}</h2><p>{resource.description}</p></div>
            <ArrowUpRight size={25} />
          </m.a>
        ))}
      </div>
      <Link className="text-link source-link" to="/veiledning">Be om veiledning <ArrowRight size={18} /></Link>
    </section>
  );
}
