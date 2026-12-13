import { ArrowUpRight } from 'lucide-react';
import * as m from 'motion/react-m';
import { useRef, useState } from 'react';
import { useEntrances } from '../../shared/motion';
import { schoolPage } from '../../shared/school';
import { AdvisorCard } from './AdvisorCard';
import { AdvisorSearch } from './AdvisorSearch';
import { advisorCount, findAdvisors } from './catalog';

export function AdvisorDirectory() {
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
    <section
      className="section wrap"
      id="radgivere"
      aria-labelledby="advisors-heading"
      tabIndex={-1}
    >
      <m.div {...inView} className="section-top">
        <div>
          <h2 id="advisors-heading">Finn rådgiveren din</h2>
          <p>Søk etter klassen din eller navnet på en rådgiver.</p>
        </div>
        <AdvisorSearch
          id="advisor-search"
          query={query}
          onChange={setQuery}
          inputRef={searchInput}
        />
      </m.div>
      <p className="search-summary" role="status">
        {advisorCount(matches.length)}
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
            <AdvisorCard advisor={advisor} />
          </m.li>
        ))}
      </ul>
      {matches.length === 0 && (
        <m.div {...entrance} className="search-empty">
          <h3>Ingen treff</h3>
          <p>Prøv en annen klassekode eller søk på navnet til rådgiveren.</p>
          <button className="button secondary" type="button" onClick={clearSearch}>
            Vis alle rådgivere
          </button>
        </m.div>
      )}
      <m.a {...inView} className="text-link source-link" href={schoolPage}>
        Se klasselisten på skolens nettside <ArrowUpRight size={17} />
      </m.a>
    </section>
  );
}
