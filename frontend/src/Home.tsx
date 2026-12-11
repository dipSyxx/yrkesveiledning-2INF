import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Compass, Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { findAdvisors, receptionPage, resources, schoolPage } from './content';

function Advisors() {
  const [query, setQuery] = useState('');
  const matches = findAdvisors(query);
  return (
    <section className="section wrap" id="radgivere" aria-labelledby="advisors-heading">
      <div className="section-top">
        <div>
          <h2 id="advisors-heading">Finn rådgiveren din</h2>
          <p>Søk etter klassen din eller navnet på en rådgiver.</p>
        </div>
        <div className="search-field">
          <label htmlFor="advisor-search">Klasse eller navn</label>
          <input id="advisor-search" type="search" placeholder="F.eks. 2INF" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{matches.length} rådgivere funnet</p>
      <div className="advisors">
        {matches.map((advisor) => (
          <article className="advisor" key={advisor.id}>
            <h3>{advisor.name}</h3>
            <p>{advisor.programs}</p>
            <div className="advisor-links">
              <a href={`tel:+47${advisor.phone.replaceAll(' ', '')}`}><Phone size={16} /> {advisor.phone}</a>
              <a href={`mailto:${advisor.email}`}><Mail size={16} /> E-post<span className="sr-only"> til {advisor.name}</span></a>
            </div>
            <Link className="button secondary advisor-cta" to={`/veiledning?radgiver=${advisor.id}`}>
              Be om veiledning<span className="sr-only"> hos {advisor.name}</span> <ArrowRight size={16} />
            </Link>
          </article>
        ))}
      </div>
      {matches.length === 0 && <p>Ingen rådgivere ble funnet. Prøv en annen klassekode eller kontakt resepsjonen.</p>}
      <a className="text-link source-link" href={schoolPage}>Se klasselisten på skolens nettside <ArrowUpRight size={17} /></a>
    </section>
  );
}

export function Home() {
  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <h1>Hva vil du gjøre <em>videre?</em></h1>
          <p>Få hjelp til å velge utdanning eller yrke, finne riktig rådgiver og planlegge neste steg.</p>
          <div className="hero-links">
            <Link className="button primary" to="/veiledning">Be om veiledning <ArrowRight size={19} /></Link>
            <a className="text-link" href="#radgivere">Finn rådgiveren din <ArrowDown size={17} /></a>
          </div>
        </div>
        <aside className="hero-panel" aria-labelledby="help-heading">
          <Compass size={32} strokeWidth={1.5} />
          <h2 id="help-heading">Dette kan vi hjelpe med</h2>
          <ul>
            <li>Velge utdanning og yrke</li>
            <li>Finne søknadsfrister og opptakskrav</li>
            <li>Utforske jobbmuligheter</li>
          </ul>
          <Link to="/ressurser" className="panel-link">Se nyttige ressurser <ArrowUpRight size={18} /></Link>
        </aside>
      </section>
      <section className="reception">
        <div className="wrap reception-inner">
          <CalendarDays size={25} />
          <div><h2>Vil du bestille en time på skolen?</h2><p>Spør i resepsjonen ved hovedinngangen på en skoledag, kl. 08.00–15.30.</p></div>
          <a className="text-link" href={receptionPage}>Kontakt resepsjonen <ArrowUpRight size={17} /></a>
        </div>
      </section>
      <Advisors />
    </>
  );
}

export function Resources() {
  return (
    <section className="page wrap">
      <h1>Ressurser</h1>
      <p className="intro">Finn informasjon om utdanningsvalg, yrker og søknadsfrister.</p>
      <div className="resource-list">
        {resources.map((resource) => (
          <a className="resource" key={resource.title} href={resource.url}>
            <div><h2>{resource.title}</h2><p>{resource.description}</p></div>
            <ArrowUpRight size={25} />
          </a>
        ))}
      </div>
      <Link className="text-link source-link" to="/veiledning">Be om veiledning <ArrowRight size={18} /></Link>
    </section>
  );
}
