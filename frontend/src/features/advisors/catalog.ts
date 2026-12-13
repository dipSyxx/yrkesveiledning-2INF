import advisors from '../../../../shared/advisors.json';

export { advisors };

const advisorsById = new Map(advisors.map((advisor) => [advisor.id, advisor]));

export function getAdvisor(id: string) {
  return advisorsById.get(id);
}

export type Advisor = (typeof advisors)[number];

export function findAdvisors(query: string) {
  const normalized = query.trim().toLocaleLowerCase('nb-NO');
  return advisors.filter(({ name, programs, classes }) =>
    [name, programs, classes].some((value) =>
      value.toLocaleLowerCase('nb-NO').includes(normalized),
    ),
  );
}

export function advisorCount(count: number) {
  return count === 1 ? '1 rådgiver' : `${count} rådgivere`;
}
