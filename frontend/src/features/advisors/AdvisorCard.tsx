import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdvisorContacts } from './AdvisorContacts';
import type { Advisor } from './catalog';

export function AdvisorCard({ advisor }: { advisor: Advisor }) {
  return (
    <>
      <img
        className="advisor-photo"
        src={`/photos/${advisor.id}.jpg`}
        alt=""
        width="300"
        height="420"
        loading="lazy"
        decoding="async"
      />
      <div className="advisor-info">
        <h3>{advisor.name}</h3>
        <p>{advisor.programs}</p>
      </div>
      <AdvisorContacts advisor={advisor} />
      <Link className="button secondary advisor-cta" to={`/veiledning?radgiver=${advisor.id}`}>
        Be om veiledning<span className="sr-only"> hos {advisor.name}</span>{' '}
        <ArrowRight size={16} />
      </Link>
    </>
  );
}
