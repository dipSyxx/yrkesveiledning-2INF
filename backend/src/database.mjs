import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import mariadb from 'mariadb';

const insert = 'INSERT INTO timeforesporsel (navn, epost, kategori) VALUES (?, ?, ?)';
const list = 'SELECT id, navn, epost, kategori, opprettet_tid FROM timeforesporsel ORDER BY id DESC';

export async function openDatabase({ demo, env }) {
  if (demo) {
    const { DatabaseSync } = await import('node:sqlite');
    const path = env.DEMO_DB_PATH || '.data/veiledning.sqlite';
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
    const db = new DatabaseSync(path);
    db.exec(`
      CREATE TABLE IF NOT EXISTS timeforesporsel (
        id INTEGER PRIMARY KEY,
        navn TEXT NOT NULL,
        epost TEXT NOT NULL,
        kategori TEXT NOT NULL,
        opprettet_tid TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
      )
    `);
    const create = db.prepare(insert);
    const select = db.prepare(list);
    return {
      create: ({ navn, epost, kategori }) => create.run(navn, epost, kategori),
      list: () => select.all(),
      close: () => db.close(),
    };
  }

  const pool = mariadb.createPool({
    host: env.DB_HOST || '127.0.0.1',
    port: Number(env.DB_PORT || 3306),
    database: env.DB_NAME || 'veiledning',
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    timezone: '+00:00',
    connectionLimit: 5,
  });
  try {
    await pool.query('SELECT id FROM timeforesporsel LIMIT 0');
  } catch (error) {
    await pool.end();
    throw error;
  }
  return {
    create: ({ navn, epost, kategori }) => pool.query(insert, [navn, epost, kategori]),
    list: () => pool.query(list),
    close: () => pool.end(),
  };
}
