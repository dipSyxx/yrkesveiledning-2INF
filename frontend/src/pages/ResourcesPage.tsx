import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import * as m from 'motion/react-m';
import { Link } from 'react-router-dom';
import { useEntrances } from '../shared/motion';

const resources = [
  {
    title: 'Vilbli.no',
    topics: ['Utdanning'],
    description: 'Se utdanningsprogram, fag og veier videre i videregående opplæring.',
    url: 'https://www.vilbli.no/',
  },
  {
    title: 'Utdanning.no',
    topics: ['Utdanning', 'Yrke'],
    description: 'Utforsk yrker og sammenlign utdanninger for å finne noe som passer deg.',
    url: 'https://utdanning.no/',
  },
  {
    title: 'Samordna opptak',
    topics: ['Søknad og frister'],
    description: 'Sjekk opptakskrav og frister hvis du vurderer å søke høyere utdanning.',
    url: 'https://www.samordnaopptak.no/info/',
  },
  {
    title: 'Karriereveiledning.no',
    topics: ['Yrke', 'Utdanning'],
    description: 'Snakk med en karriereveileder om studier, jobb og veien videre.',
    url: 'https://karriereveiledning.no/',
  },
  {
    title: 'Lånekassen',
    topics: ['Søknad og frister'],
    description: 'Finn ut hva du kan få i stipend og lån, og når du må søke.',
    url: 'https://lanekassen.no/',
  },
];
const topics = [...new Set(resources.flatMap((resource) => resource.topics))];

export function ResourcesPage() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');
  const term = query.trim().toLocaleLowerCase('nb-NO');
  const matches = resources.filter(
    (resource) =>
      (!topic || resource.topics.includes(topic)) &&
      [resource.title, resource.description, ...resource.topics].some((value) =>
        value.toLocaleLowerCase('nb-NO').includes(term),
      ),
  );
  const { entrance, inView } = useEntrances();

  return (
    <section className="page wrap page-narrow">
      <m.div {...entrance}>
        <h1>Ressurser</h1>
        <p className="intro">Finn informasjon om utdanningsvalg, yrker og søknadsfrister.</p>
      </m.div>
      <div className="resource-tools" role="search" aria-label="Ressurser">
        <label>
          Søk i ressurser
          <span className="search-control">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="F.eks. stipend eller yrker"
            />
          </span>
        </label>
        <label>
          Tema
          <select value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="">Alle temaer</option>
            {topics.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="resource-summary">
        <p role="status">
          {matches.length === 0
            ? 'Ingen treff. Prøv et annet søk eller tema.'
            : matches.length === 1
              ? '1 ressurs'
              : `${matches.length} ressurser`}
        </p>
        {(query || topic) && (
          <button
            type="button"
            className="reset-resources"
            onClick={() => {
              setQuery('');
              setTopic('');
            }}
          >
            Nullstill
          </button>
        )}
      </div>
      <div className="resource-list">
        {matches.map((resource, index) => (
          <m.a
            {...inView}
            initial={query || topic ? false : inView.initial}
            custom={Math.min(index * 0.025, 0.075)}
            className="resource"
            key={resource.title}
            href={resource.url}
          >
            <div>
              <h2>{resource.title}</h2>
              <p>{resource.description}</p>
            </div>
            <ArrowUpRight size={25} />
          </m.a>
        ))}
      </div>
      <Link className="text-link source-link" to="/veiledning">
        Be om veiledning <ArrowRight size={18} />
      </Link>
    </section>
  );
}
