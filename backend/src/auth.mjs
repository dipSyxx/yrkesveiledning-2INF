import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const lifetime = 4 * 60 * 60 * 1000;
const cookieName = 'veiledning_session';

export async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = await derive(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}

export function advisorAuth({ accounts, secure }) {
  const credentials = new Map(
    accounts.map(({ username, passwordHash, radgiverId }) => {
      if (typeof passwordHash !== 'string' || !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(passwordHash)) {
        throw new Error('Rådgiverkontoen har en ugyldig passordhash.');
      }
      const [salt, hash] = passwordHash.split(':');
      return [username, { salt, expected: Buffer.from(hash, 'hex'), radgiverId }];
    }),
  );
  const sessions = new Map();
  const defaultCredentials = credentials.get(accounts[0].username);
  const cookieOptions = { httpOnly: true, sameSite: 'strict', secure, path: '/api' };
  const digest = (token) => createHash('sha256').update(token).digest('hex');

  function sessionKey(req) {
    const token = req
      .get('cookie')
      ?.match(/(?:^|;\s*)veiledning_session=([a-f0-9]{64})(?:;|$)/)?.[1];
    return token ? digest(token) : undefined;
  }

  return {
    login: async (req, res) => {
      const { brukernavn, passord } = req.body ?? {};
      if (typeof brukernavn !== 'string' || typeof passord !== 'string' || passord.length > 256) {
        return res.status(401).json({ error: 'Feil brukernavn eller passord.' });
      }
      const account = credentials.get(brukernavn);
      const { salt, expected } = account ?? defaultCredentials;
      const hash = await derive(passord, salt, 64);
      if (!timingSafeEqual(hash, expected) || !account) {
        return res.status(401).json({ error: 'Feil brukernavn eller passord.' });
      }

      const now = Date.now();
      for (const [key, session] of sessions) {
        if (session.expiresAt <= now) sessions.delete(key);
      }
      sessions.delete(sessionKey(req));
      const token = randomBytes(32).toString('hex');
      sessions.set(digest(token), { expiresAt: now + lifetime, radgiverId: account.radgiverId });
      res.cookie(cookieName, token, { ...cookieOptions, maxAge: lifetime }).sendStatus(204);
    },
    requireSession: (req, res, next) => {
      const key = sessionKey(req);
      const session = sessions.get(key);
      if (session && session.expiresAt > Date.now()) {
        res.locals.radgiverId = session.radgiverId;
        return next();
      }
      sessions.delete(key);
      res.status(401).json({ error: 'Logg inn for å se forespørslene.' });
    },
    logout: (req, res) => {
      sessions.delete(sessionKey(req));
      res.clearCookie(cookieName, cookieOptions).sendStatus(204);
    },
  };
}
