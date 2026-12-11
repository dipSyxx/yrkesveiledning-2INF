import { Mail, Phone } from 'lucide-react';
import type { Advisor } from './content';

export function AdvisorContacts({ advisor }: { advisor: Advisor }) {
  return (
    <div className="advisor-links">
      <a href={`tel:+47${advisor.phone.replaceAll(' ', '')}`}>
        <Phone size={16} aria-hidden="true" />
        {advisor.phone}
      </a>
      <a href={`mailto:${advisor.email}`}>
        <Mail size={16} aria-hidden="true" />
        E-post<span className="sr-only"> til {advisor.name}</span>
      </a>
    </div>
  );
}
