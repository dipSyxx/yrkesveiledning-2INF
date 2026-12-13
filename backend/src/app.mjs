import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { parseRequest, parseTarget, parseUpdate } from './requests.mjs';

function limiter(limit, message, skipSuccessfulRequests = false) {
  return rateLimit({
    windowMs: 15 * 60_000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests,
    message: { error: message },
  });
}

export function createApp({ auth, db, origin }) {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 'loopback');
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
      const requestOrigin = req.get('origin');
      if (requestOrigin && requestOrigin !== origin) {
        return res.status(403).json({ error: 'Forespørselen ble avvist.' });
      }
      if (!req.is('application/json')) {
        return res.status(415).json({ error: 'Forespørselen må bruke JSON.' });
      }
    }
    next();
  });
  app.use('/api', express.json({ limit: '8kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.post(
    '/api/foresporsler',
    limiter(30, 'For mange forsøk. Prøv igjen om litt.'),
    async (req, res) => {
      const result = parseRequest(req.body);
      if (result.error) return res.status(422).json({ error: result.error });
      await db.create(result.value);
      res.status(201).json({ ok: true });
    },
  );
  app.get('/api/foresporsler', auth.requireSession, async (_req, res) => {
    res.json(await db.list(res.locals.radgiverId));
  });
  app.get('/api/innboks', auth.requireSession, async (_req, res) => {
    const { radgiverId } = res.locals;
    res.json({ radgiverId, requests: await db.list(radgiverId) });
  });
  function requireTarget(req, res, next) {
    const target = parseTarget(req.params.id, req.body?.versjon, res.locals.radgiverId);
    if (!target) return res.status(400).json({ error: 'Ugyldig ID eller versjon.' });
    res.locals.target = target;
    next();
  }

  function writeResult(res, changed) {
    if (changed === 1) return res.sendStatus(204);
    return res.status(409).json({
      error: 'Forespørselen er endret eller ikke lenger tilgjengelig. Lukk og oppdater innboksen.',
    });
  }

  app
    .route('/api/foresporsler/:id')
    .put(auth.requireSession, requireTarget, async (req, res) => {
      const result = parseUpdate(req.body, res.locals.radgiverId);
      if (result.error) return res.status(422).json({ error: result.error });
      writeResult(res, await db.update(res.locals.target, result.value));
    })
    .delete(auth.requireSession, requireTarget, async (_req, res) => {
      writeResult(res, await db.remove(res.locals.target));
    });
  app.post(
    '/api/auth/login',
    limiter(10, 'For mange innloggingsforsøk. Prøv igjen om 15 minutter.', true),
    auth.login,
  );
  app.post('/api/auth/logout', auth.logout);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Fant ikke API-ruten.' }));
  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
      return res.status(error.status).json({ error: 'Ugyldig forespørsel.' });
    }
    console.error('API-feil:', error.code || error.name);
    res.status(500).json({ error: 'Noe gikk galt. Prøv igjen senere.' });
  });

  return app;
}
