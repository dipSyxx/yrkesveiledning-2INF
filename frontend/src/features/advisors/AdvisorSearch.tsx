import { Search, X } from 'lucide-react';
import type { RefObject } from 'react';

type AdvisorSearchProps = {
  id: string;
  query: string;
  onChange: (query: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  inDialog?: boolean;
};

export function AdvisorSearch({
  id,
  query,
  onChange,
  inputRef,
  inDialog = false,
}: AdvisorSearchProps) {
  function clearSearch() {
    onChange('');
    inputRef.current?.focus();
  }

  return (
    <div className={inDialog ? 'field' : 'search-field'}>
      <label htmlFor={id}>Klasse eller navn</label>
      <div className="search-control">
        <Search size={18} aria-hidden="true" />
        <input
          ref={inputRef}
          id={id}
          type={inDialog ? 'text' : 'search'}
          role={inDialog ? 'searchbox' : undefined}
          inputMode="search"
          placeholder="F.eks. 2INF"
          value={query}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (!inDialog && event.key === 'Escape' && query) {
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
  );
}
