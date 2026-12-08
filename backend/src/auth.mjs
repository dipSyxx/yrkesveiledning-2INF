import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const lifetime = 4 * 60 * 60 * 1000;
const cookieName = 'veiledning_session';

export async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = await derive(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}

export function advisorAuth({ username, passwordHash, secure }) {
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(passwordHash)) {
    throw new Error('ADVISOR_PASSWORD_HASH har ugyldig format.');
  }
  const sessions = new Map();
  const [salt, expected] = passwordHash.split(':');
  const cookieOptions = { httpOnly: true, sameSite: 'strict', secure, path: '/api' };
  const digest = (token) => createHash('sha256').update(token).digest('hex');

  function sessionKey(req) {
    const token = req.get('cookie')?.match(/(?:^|;\s*)veiledning_session=([a-f0-9]{64})(?:;|$)/)?.[1];
    return token ? digest(token) : undefined;
  }

  return {
    login: async (req, res) => {
      const { brukernavn, passord } = req.body ?? {};
      if (typeof brukernavn !== 'string' || typeof passord !== 'string' || passord.length > 256) {
        return res.status(401).json({ error: 'Feil brukernavn eller passord.' });
      }
      const hash = await derive(passord, salt, 64);
      if (!timingSafeEqual(hash, Buffer.from(expected, 'hex')) || brukernavn !== username) {
        return res.status(401).json({ error: 'Feil brukernavn eller passord.' });
      }

      const now = Date.now();
      for (const [key, expiresAt] of sessions) {
        if (expiresAt <= now) sessions.delete(key);
      }
      sessions.delete(sessionKey(req));
      const token = randomBytes(32).toString('hex');
      sessions.set(digest(token), now + lifetime);
      res.cookie(cookieName, token, { ...cookieOptions, maxAge: lifetime }).sendStatus(204);
    },
    requireSession: (req, res, next) => {
      const key = sessionKey(req);
      if (key && sessions.get(key) > Date.now()) return next();
      sessions.delete(key);
      res.status(401).json({ error: 'Logg inn for å se forespørslene.' });
    },
    logout: (req, res) => {
      sessions.delete(sessionKey(req));
      res.clearCookie(cookieName, cookieOptions).sendStatus(204);
    },
  };
}
