import { ArrowRight, Check } from 'lucide-react';
import { AdvisorContacts } from '../advisors/AdvisorContacts';
import type { Advisor } from '../advisors/catalog';

type AdvisorOptionProps = {
  advisor: Advisor;
  selected: boolean;
  onSelect: (id: string) => void;
};

export function AdvisorOption({ advisor, selected, onSelect }: AdvisorOptionProps) {
  return (
    <li className="advisor-option" data-selected={selected || undefined}>
      <img
        className="advisor-avatar"
        src={`/photos/${advisor.id}.jpg`}
        alt=""
        width="52"
        height="52"
        loading="lazy"
      />
      <div className="advisor-option-info">
        <h3>{advisor.name}</h3>
        <p>{advisor.programs}</p>
        <AdvisorContacts advisor={advisor} showEmailAddress />
        <details>
          <summary>
            Klasser<span className="sr-only"> hos {advisor.name}</span>
          </summary>
          <p>{advisor.classes.split(' ').join(', ')}</p>
        </details>
      </div>
      <button
        type="button"
        className="button secondary advisor-option-action"
        aria-current={selected || undefined}
        onClick={() => onSelect(advisor.id)}
      >
        {selected ? 'Valgt' : 'Velg'}
        <span className="sr-only"> {advisor.name}</span>
        {selected ? (
          <Check size={17} aria-hidden="true" />
        ) : (
          <ArrowRight size={17} aria-hidden="true" />
        )}
      </button>
    </li>
  );
}
