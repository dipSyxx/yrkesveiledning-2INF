import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import mariadb from 'mariadb';

const insert =
  'INSERT INTO timeforesporsel (navn, epost, kategori, radgiver_id, melding, versjon) VALUES (?, ?, ?, ?, ?, ?)';
const requestColumns =
  'SELECT id, navn, epost, kategori, opprettet_tid, radgiver_id AS radgiverId, melding, status, versjon FROM timeforesporsel';
const listAll = `${requestColumns} ORDER BY id DESC`;
const listForAdvisor = `${requestColumns} WHERE radgiver_id = ? ORDER BY id DESC`;

// Check the session scope and the revision in the same statement as the write.
function mutations(execute) {
  function change(sql, values, { id, versjon, owner }) {
    const where = ' WHERE id = ? AND versjon = ?';
    const args = [...values, id, versjon];
    return owner === null
      ? execute(sql + where, args)
      : execute(sql + where + ' AND radgiver_id = ?', [...args, owner]);
  }
  return {
    update(target, { navn, epost, kategori, radgiverId, melding, status }) {
      return change(
        'UPDATE timeforesporsel SET navn = ?, epost = ?, kategori = ?, radgiver_id = ?, melding = ?, status = ?, versjon = ?',
        [navn, epost, kategori, radgiverId, melding, status, randomUUID()],
        target,
      );
    },
    remove: (target) => change('DELETE FROM timeforesporsel', [], target),
  };
}

export async function openDatabase({ demo, env }) {
  if (demo) {
    const { DatabaseSync } = await import('node:sqlite');
    const path = env.DEMO_DB_PATH || '.data/veiledning.sqlite';
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
    const db = new DatabaseSync(path);
    try {
      db.exec(`
        BEGIN IMMEDIATE;
        CREATE TABLE IF NOT EXISTS timeforesporsel (
          id INTEGER PRIMARY KEY,
          navn TEXT NOT NULL,
          epost TEXT NOT NULL,
          kategori TEXT NOT NULL,
          opprettet_tid TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
          radgiver_id TEXT,
          melding TEXT
        );
      `);
      const columns = new Set(
        db
          .prepare('PRAGMA table_info(timeforesporsel)')
          .all()
          .map(({ name }) => name),
      );
      if (!columns.has('radgiver_id'))
        db.exec('ALTER TABLE timeforesporsel ADD COLUMN radgiver_id TEXT');
      if (!columns.has('melding')) db.exec('ALTER TABLE timeforesporsel ADD COLUMN melding TEXT');
      if (!columns.has('status'))
        db.exec("ALTER TABLE timeforesporsel ADD COLUMN status TEXT NOT NULL DEFAULT 'Ny'");
      if (!columns.has('versjon'))
        db.exec("ALTER TABLE timeforesporsel ADD COLUMN versjon TEXT NOT NULL DEFAULT '0'");
      db.exec(
        'CREATE INDEX IF NOT EXISTS timeforesporsel_radgiver_idx ON timeforesporsel (radgiver_id, id); COMMIT;',
      );
    } catch (error) {
      db.close();
      throw error;
    }
    const create = db.prepare(insert);
    const allRequests = db.prepare(listAll);
    const advisorRequests = db.prepare(listForAdvisor);
    return {
      create: ({ navn, epost, kategori, radgiverId, melding }) =>
        create.run(navn, epost, kategori, radgiverId, melding, randomUUID()),
      ...mutations((sql, args) => db.prepare(sql).run(...args).changes),
      list: (radgiverId) =>
        radgiverId === null ? allRequests.all() : advisorRequests.all(radgiverId),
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
    await pool.query(`${requestColumns} LIMIT 0`);
  } catch (error) {
    await pool.end();
    throw error;
  }
  return {
    create: ({ navn, epost, kategori, radgiverId, melding }) =>
      pool.query(insert, [navn, epost, kategori, radgiverId, melding, randomUUID()]),
    ...mutations(async (sql, args) => (await pool.query(sql, args)).affectedRows),
    list: (radgiverId) =>
      radgiverId === null ? pool.query(listAll) : pool.query(listForAdvisor, [radgiverId]),
    close: () => pool.end(),
  };
}
