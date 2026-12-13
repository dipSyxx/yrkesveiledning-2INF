import { loadAccounts } from './accounts.mjs';
import { createApp } from './app.mjs';
import { advisorAuth } from './auth.mjs';
import { openDatabase } from './database.mjs';

const env = process.env;
const demo = process.argv.includes('--demo');
const port = Number(env.API_PORT || 3001);
const origin = new URL(demo ? 'http://127.0.0.1:5173' : env.APP_ORIGIN);
if (!['http:', 'https:'].includes(origin.protocol))
  throw new Error('APP_ORIGIN må være en HTTP(S)-adresse.');
if (
  !demo &&
  (!env.DB_USER || !env.DB_PASSWORD || !env.ADVISOR_USERNAME || !env.ADVISOR_PASSWORD_HASH)
) {
  throw new Error('Angi DB_USER, DB_PASSWORD, ADVISOR_USERNAME og ADVISOR_PASSWORD_HASH.');
}

const { accounts, demoAccounts } = await loadAccounts({ demo, env });
const auth = advisorAuth({ accounts, secure: origin.protocol === 'https:' });
const db = await openDatabase({ demo, env });
const app = createApp({ auth, db, origin: origin.origin });

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`API kjører på http://127.0.0.1:${port}`);
  for (const { username, password } of demoAccounts) {
    console.log(`Lokal demo – brukernavn: ${username}, passord: ${password}`);
  }
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () =>
    server.close(async () => {
      await db.close();
      process.exit(0);
    }),
  );
}
