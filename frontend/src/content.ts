import advisors from '../../shared/advisors.json';

export { advisors };

export type Advisor = (typeof advisors)[number];

export function findAdvisors(query: string) {
  const normalized = query.trim().toLocaleLowerCase('nb-NO');
  return advisors.filter(({ name, programs, classes }) =>
    [name, programs, classes].some((value) => value.toLocaleLowerCase('nb-NO').includes(normalized)),
  );
}

export const schoolPage = 'https://www.hamar-katedral.vgs.no/hovedmeny/for-elever/elevtjenesten-og-ppt/utdannings-og-yrkesradgiver/';
export const receptionPage = 'https://www.hamar-katedral.vgs.no/hovedmeny/skolen-var/resepsjonen/';

export const resources = [
  { title: 'Vilbli.no', description: 'Se utdanningsprogram, fag og veier videre i videregående opplæring.', url: 'https://www.vilbli.no/' },
  { title: 'Utdanning.no', description: 'Utforsk yrker og sammenlign utdanninger for å finne noe som passer deg.', url: 'https://utdanning.no/' },
  { title: 'Samordna opptak', description: 'Sjekk opptakskrav og frister hvis du vurderer å søke høyere utdanning.', url: 'https://www.samordnaopptak.no/info/' },
];

export const categories = ['Utdanningsvalg', 'Yrkesvalg', 'Søknad og frister', 'Annet'];
