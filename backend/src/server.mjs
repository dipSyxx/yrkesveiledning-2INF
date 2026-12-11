import { randomBytes } from 'node:crypto';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import advisors from '../../shared/advisors.json' with { type: 'json' };
import { advisorAuth, hashPassword } from './auth.mjs';
import { openDatabase } from './database.mjs';

const env = process.env;
const demo = process.argv.includes('--demo');
const port = Number(env.API_PORT || 3001);
const origin = new URL(demo ? 'http://127.0.0.1:5173' : env.APP_ORIGIN);
const advisorIds = new Set(advisors.map(({ id }) => id));
if (!['http:', 'https:'].includes(origin.protocol)) throw new Error('APP_ORIGIN må være en HTTP(S)-adresse.');
if (!demo && (!env.DB_USER || !env.DB_PASSWORD || !env.ADVISOR_USERNAME || !env.ADVISOR_PASSWORD_HASH)) {
  throw new Error('Angi DB_USER, DB_PASSWORD, ADVISOR_USERNAME og ADVISOR_PASSWORD_HASH.');
}

function readAdvisorAccounts() {
  let accounts;
  try {
    accounts = JSON.parse(env.ADVISOR_ACCOUNTS_JSON || '[]');
  } catch {
    throw new Error('ADVISOR_ACCOUNTS_JSON må være gyldig JSON.');
  }

  const usernames = new Set([env.ADVISOR_USERNAME]);
  const assignedIds = new Set();
  if (!Array.isArray(accounts) || accounts.length !== advisorIds.size) {
    throw new Error('ADVISOR_ACCOUNTS_JSON må inneholde én konto per rådgiver.');
  }
  for (const account of accounts) {
    if (!account || typeof account.username !== 'string' || !/^[a-zA-Z0-9._-]{1,64}$/.test(account.username)
      || usernames.has(account.username) || !advisorIds.has(account.radgiverId) || assignedIds.has(account.radgiverId)) {
      throw new Error('ADVISOR_ACCOUNTS_JSON må ha unike brukernavn og én konto per kjent rådgiver.');
    }
    usernames.add(account.username);
    assignedIds.add(account.radgiverId);
  }
  return accounts;
}

const demoAccounts = demo
  ? [{ username: 'radgiver', radgiverId: null }, ...advisors.map(({ id }) => ({
    username: id, radgiverId: id,
  }))].map((account) => ({ ...account, password: randomBytes(12).toString('base64url') }))
  : [];
const accounts = demo
  ? await Promise.all(demoAccounts.map(async ({ username, radgiverId, password }) => ({
    username, radgiverId, passwordHash: await hashPassword(password),
  })))
  : [{ username: env.ADVISOR_USERNAME, passwordHash: env.ADVISOR_PASSWORD_HASH, radgiverId: null }, ...readAdvisorAccounts()];
const auth = advisorAuth({ accounts, secure: origin.protocol === 'https:' });
const db = await openDatabase({ demo, env });
const categories = new Set(['Utdanningsvalg', 'Yrkesvalg', 'Søknad og frister', 'Annet']);
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u;
const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 'loopback');
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  if (req.method === 'POST') {
    const requestOrigin = req.get('origin');
    if (requestOrigin && requestOrigin !== origin.origin) {
      return res.status(403).json({ error: 'Forespørselen ble avvist.' });
    }
    if (!req.is('application/json')) {
      return res.status(415).json({ error: 'Forespørselen må bruke JSON.' });
    }
  }
  next();
});
app.use('/api', express.json({ limit: '8kb' }));

function limiter(limit, message, skipSuccessfulRequests = false) {
  return rateLimit({
    windowMs: 15 * 60_000, limit, standardHeaders: 'draft-8', legacyHeaders: false,
    skipSuccessfulRequests, message: { error: message },
  });
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.post('/api/foresporsler', limiter(30, 'For mange forsøk. Prøv igjen om litt.'), async (req, res) => {
  const { navn: rawName, epost: rawEmail, kategori, radgiverId = null, melding: rawMessage = null } = req.body ?? {};
  const navn = typeof rawName === 'string' ? rawName.trim() : '';
  const epost = typeof rawEmail === 'string' ? rawEmail.trim() : '';
  if (!navn || navn.length > 100 || /[\p{Cc}]/u.test(navn)) {
    return res.status(422).json({ error: 'Skriv inn et navn på opptil 100 tegn.' });
  }
  if (epost.length > 254 || !emailPattern.test(epost)) {
    return res.status(422).json({ error: 'Skriv inn en gyldig e-postadresse.' });
  }
  if (!categories.has(kategori)) {
    return res.status(422).json({ error: 'Velg en kategori fra listen.' });
  }
  if (radgiverId !== null && !advisorIds.has(radgiverId)) {
    return res.status(422).json({ error: 'Velg en rådgiver fra listen eller send en generell forespørsel.' });
  }
  if (rawMessage !== null && (typeof rawMessage !== 'string' || rawMessage.length > 500)) {
    return res.status(422).json({ error: 'Meldingen kan ha opptil 500 tegn.' });
  }
  const melding = rawMessage?.trim() || null;
  await db.create({ navn, epost, kategori, radgiverId, melding });
  res.status(201).json({ ok: true });
});
app.get('/api/foresporsler', auth.requireSession, async (_req, res) => {
  res.json(await db.list(res.locals.radgiverId));
});
app.get('/api/innboks', auth.requireSession, async (_req, res) => {
  const { radgiverId } = res.locals;
  res.json({ radgiverId, requests: await db.list(radgiverId) });
});
app.post('/api/auth/login', limiter(10, 'For mange innloggingsforsøk. Prøv igjen om 15 minutter.', true), auth.login);
app.post('/api/auth/logout', auth.logout);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Fant ikke API-ruten.' }));
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    return res.status(error.status).json({ error: 'Ugyldig forespørsel.' });
  }
  console.error('API-feil:', error.code || error.name);
  res.status(500).json({ error: 'Noe gikk galt. Prøv igjen senere.' });
});

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`API kjører på http://127.0.0.1:${port}`);
  for (const { username, password } of demoAccounts) {
    console.log(`Lokal demo – brukernavn: ${username}, passord: ${password}`);
  }
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(async () => {
    await db.close();
    process.exit(0);
  }));
}
