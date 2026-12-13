import { ArrowRight, ArrowUpRight } from 'lucide-react';
import * as m from 'motion/react-m';
import { Link } from 'react-router-dom';
import { useEntrances } from '../shared/motion';

const resources = [
  {
    title: 'Vilbli.no',
    description: 'Se utdanningsprogram, fag og veier videre i videregående opplæring.',
    url: 'https://www.vilbli.no/',
  },
  {
    title: 'Utdanning.no',
    description: 'Utforsk yrker og sammenlign utdanninger for å finne noe som passer deg.',
    url: 'https://utdanning.no/',
  },
  {
    title: 'Samordna opptak',
    description: 'Sjekk opptakskrav og frister hvis du vurderer å søke høyere utdanning.',
    url: 'https://www.samordnaopptak.no/info/',
  },
];

export function ResourcesPage() {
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
