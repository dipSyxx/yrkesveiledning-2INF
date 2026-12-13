import advisors from '../../shared/advisors.json' with { type: 'json' };
import rules from '../../shared/requestRules.json' with { type: 'json' };

const advisorIds = new Set(advisors.map(({ id }) => id));
const categories = new Set(rules.categories);
const { nameLimit, emailLimit, messageLimit } = rules;
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u;

export function parseRequest(body) {
  const {
    navn: rawName,
    epost: rawEmail,
    kategori,
    radgiverId = null,
    melding: rawMessage = null,
  } = body ?? {};
  const navn = typeof rawName === 'string' ? rawName.trim() : '';
  const epost = typeof rawEmail === 'string' ? rawEmail.trim() : '';
  if (!navn || navn.length > nameLimit || /[\p{Cc}]/u.test(navn)) {
    return { error: `Skriv inn et navn på opptil ${nameLimit} tegn.` };
  }
  if (epost.length > emailLimit || !emailPattern.test(epost)) {
    return { error: 'Skriv inn en gyldig e-postadresse.' };
  }
  if (!categories.has(kategori)) {
    return { error: 'Velg en kategori fra listen.' };
  }
  if (radgiverId !== null && !advisorIds.has(radgiverId)) {
    return { error: 'Velg en rådgiver fra listen eller send en generell forespørsel.' };
  }
  if (rawMessage !== null && (typeof rawMessage !== 'string' || rawMessage.length > messageLimit)) {
    return { error: `Meldingen kan ha opptil ${messageLimit} tegn.` };
  }
  const melding = rawMessage?.trim() || null;
  return { value: { navn, epost, kategori, radgiverId, melding } };
}
